import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mobileRoot = path.resolve(__dirname, '..');

function getJdkMajorVersion(javaHomeDir) {
  const releaseFile = path.join(javaHomeDir, 'release');
  if (!existsSync(releaseFile)) return null;
  try {
    const content = readFileSync(releaseFile, 'utf8');
    const match = content.match(/JAVA_VERSION="([^"]+)"/);
    if (!match) return null;
    const raw = match[1];
    const parts = raw.split('.');
    const major = parts[0] === '1' ? Number(parts[1]) : Number(parts[0]);
    return Number.isFinite(major) ? major : null;
  } catch {
    return null;
  }
}

function isCompatibleJdk(javaHomeDir) {
  if (!javaHomeDir) return false;
  const javaBin = path.join(javaHomeDir, 'bin', process.platform === 'win32' ? 'java.exe' : 'java');
  if (!existsSync(javaBin)) return false;
  const major = getJdkMajorVersion(javaHomeDir);
  return major !== null && major >= 17 && major <= 24;
}

function resolveScopedJavaHome() {
  const explicit = process.env.RESQLINK_JAVA_HOME?.trim();
  if (explicit && isCompatibleJdk(explicit)) return explicit;

  const existing = process.env.JAVA_HOME?.trim();
  if (existing && isCompatibleJdk(existing)) return existing;

  if (process.platform === 'win32') {
    const programFiles = process.env.ProgramFiles || 'C:\\Program Files';
    const candidateDirs = [
      path.join(programFiles, 'Android', 'Android Studio', 'jbr'),
    ];
    const vendorRoots = [
      path.join(programFiles, 'Android', 'openjdk'),
      path.join(programFiles, 'Eclipse Adoptium'),
      path.join(programFiles, 'Microsoft'),
      path.join(programFiles, 'Java'),
    ];
    for (const root of vendorRoots) {
      if (!existsSync(root)) continue;
      for (const entry of readdirSync(root, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          candidateDirs.push(path.join(root, entry.name));
        }
      }
    }

    const compatible = candidateDirs
      .filter((dir) => isCompatibleJdk(dir))
      .sort((a, b) => (getJdkMajorVersion(b) ?? 0) - (getJdkMajorVersion(a) ?? 0));

    if (compatible.length > 0) return compatible[0];
  }

  if (process.platform === 'darwin') {
    const macCandidates = ['/Applications/Android Studio.app/Contents/jbr/Contents/Home'];
    for (const ver of ['21', '17']) {
      const res = spawnSync('/usr/libexec/java_home', ['-v', ver], { encoding: 'utf8' });
      if (res.status === 0 && res.stdout?.trim()) {
        macCandidates.unshift(res.stdout.trim());
      }
    }
    const found = macCandidates.find((dir) => isCompatibleJdk(dir));
    if (found) return found;
  }

  return existing || null;
}

function resolveScopedAndroidHome() {
  const existing = (process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT)?.trim();
  if (existing && existsSync(existing)) return existing;

  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA;
    const candidates = [
      localAppData ? path.join(localAppData, 'Android', 'Sdk') : null,
      'C:\\Program Files (x86)\\Android\\android-sdk',
    ].filter(Boolean);
    for (const candidate of candidates) {
      if (existsSync(candidate)) return candidate;
    }
  }

  if (process.platform === 'darwin') {
    const home = process.env.HOME;
    const macSdk = home ? path.join(home, 'Library', 'Android', 'sdk') : null;
    if (macSdk && existsSync(macSdk)) return macSdk;
  }

  return existing || null;
}

function buildScopedEnv() {
  const env = { ...process.env };
  const pathKey = Object.keys(env).find((k) => k.toLowerCase() === 'path') || 'PATH';
  const extraPath = [];

  const javaHome = resolveScopedJavaHome();
  if (javaHome) {
    env.JAVA_HOME = javaHome;
    extraPath.push(path.join(javaHome, 'bin'));
    console.log(`[resqlink] Using scoped JAVA_HOME=${javaHome} (global env untouched)`);
  } else {
    console.warn('[resqlink] Warning: No JDK 17-24 found; falling back to system java.');
  }

  const androidHome = resolveScopedAndroidHome();
  if (androidHome) {
    env.ANDROID_HOME = androidHome;
    env.ANDROID_SDK_ROOT = androidHome;
    extraPath.push(path.join(androidHome, 'emulator'));
    extraPath.push(path.join(androidHome, 'platform-tools'));
  }

  if (extraPath.length > 0) {
    env[pathKey] = `${extraPath.join(path.delimiter)}${path.delimiter}${env[pathKey] || ''}`;
  }
  return env;
}

function runCommand(command, args, cwd, env) {
  const result = spawnSync(command, args, {
    cwd,
    env,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) {
    throw result.error;
  }
  return result.status ?? 1;
}

const [mode = 'run', ...rawExtraArgs] = process.argv.slice(2);
const extraArgs = rawExtraArgs.filter((arg, idx) => !(idx === 0 && arg === '--'));
const env = buildScopedEnv();
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

if (mode === 'prebuild') {
  const code = runCommand(npxCmd, ['expo', 'prebuild', '--platform', 'android', ...extraArgs], mobileRoot, env);
  process.exit(code);
}

if (mode === 'apk') {
  const androidDir = path.join(mobileRoot, 'android');
  if (!existsSync(androidDir)) {
    const prebuildCode = runCommand(npxCmd, ['expo', 'prebuild', '--platform', 'android'], mobileRoot, env);
    if (prebuildCode !== 0) process.exit(prebuildCode);
  }
  const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  const defaultArgs = [
    'assembleRelease',
    '-PreactNativeArchitectures=arm64-v8a,armeabi-v7a',
    '--no-daemon',
    '--max-workers=2',
  ];
  const code = runCommand(gradlew, [...defaultArgs, ...extraArgs], androidDir, env);
  process.exit(code);
}

if (mode === 'run') {
  const code = runCommand(npxCmd, ['expo', 'run:android', ...extraArgs], mobileRoot, env);
  process.exit(code);
}

console.error(`Unknown mode "${mode}". Use: run | prebuild | apk`);
process.exit(1);
