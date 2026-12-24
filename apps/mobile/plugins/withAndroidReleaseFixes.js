const fs = require('node:fs');
const path = require('node:path');
const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
  withGradleProperties,
} = require('expo/config-plugins');

const PROGUARD_MARKER = '# >>> resqlink-release-keep-rules';
const PROGUARD_RULES = `${PROGUARD_MARKER}
-keep class * extends androidx.room.RoomDatabase {
    <init>();
}
-keep class androidx.work.** { *; }
-keep class androidx.startup.** { *; }
# <<< resqlink-release-keep-rules`;

/**
 * Fix release APK startup crashes from R8 stripping Room/WorkManager reflection classes,
 * and allow cleartext HTTP in development preview builds for local FastAPI host URLs.
 */
module.exports = function withAndroidReleaseFixes(config) {
  config = withGradleProperties(config, (modConfig) => {
    const props = modConfig.modResults;
    const key = 'android.enableMinifyInReleaseBuilds';
    const existing = props.find((item) => item.type === 'property' && item.key === key);
    if (existing) {
      existing.value = 'false';
    } else {
      props.push({ type: 'property', key, value: 'false' });
    }
    return modConfig;
  });

  config = withAndroidManifest(config, (modConfig) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(modConfig.modResults);
    app.$['android:usesCleartextTraffic'] = 'true';
    return modConfig;
  });

  config = withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const proguardPath = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'proguard-rules.pro'
      );
      if (fs.existsSync(proguardPath)) {
        let content = fs.readFileSync(proguardPath, 'utf8');
        const regex = new RegExp(`${PROGUARD_MARKER}[\\s\\S]*?# <<< resqlink-release-keep-rules\\r?\\n?`, 'g');
        content = content.replace(regex, '').trimEnd();
        fs.writeFileSync(proguardPath, `${content}\n\n${PROGUARD_RULES}\n`, 'utf8');
      }
      return modConfig;
    },
  ]);

  return config;
};
