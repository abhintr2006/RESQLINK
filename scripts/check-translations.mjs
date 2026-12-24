import fs from 'node:fs';
import path from 'node:path';

const LANGUAGES_PATH = 'packages/shared/src/i18n/languages.ts';
const TRANSLATIONS_PATH = 'packages/shared/src/i18n/translations.ts';
const LOCALES_DIR = 'packages/shared/src/i18n/locales';

const expected = [
  'en', 'hi', 'bn', 'mr', 'te', 'ta', 'gu', 'ur',
  'kn', 'or', 'ml', 'pa', 'as', 'mai', 'sa', 'kok',
  'ne', 'sd', 'doi', 'mni', 'brx', 'sat', 'ks',
];

const languageSource = fs.readFileSync(LANGUAGES_PATH, 'utf8');
const translationSource = fs.readFileSync(TRANSLATIONS_PATH, 'utf8');

const missingMetadata = expected.filter((code) => !new RegExp(`code: '${code}'`).test(languageSource));
if (missingMetadata.length) {
  throw new Error(`Missing language metadata in ${LANGUAGES_PATH}: ${missingMetadata.join(', ')}`);
}
if (!translationSource.includes('COMPLETE_TRANSLATIONS')) {
  throw new Error('COMPLETE_TRANSLATIONS matrix export is missing from translations.ts');
}

// Parse inline translation entries from translations.ts:
// Matches each `'section.key': { ... },` block without falling back to English.
const inlineEntries = new Map();
const blockRegex = /^\s*'([^']+)':\s*\{([\s\S]*?)^\s*\},/gm;
const langFieldRegex = /^\s*([a-z]{2,3}):\s*(?:'((?:\\'|[^'])*)'|"((?:\\"|[^"])*)")/gm;

let blockMatch;
while ((blockMatch = blockRegex.exec(translationSource)) !== null) {
  const key = blockMatch[1];
  const body = blockMatch[2];
  const langs = {};
  let fieldMatch;
  langFieldRegex.lastIndex = 0;
  while ((fieldMatch = langFieldRegex.exec(body)) !== null) {
    const langCode = fieldMatch[1];
    const value = (fieldMatch[2] ?? fieldMatch[3] ?? '').trim();
    if (value.length > 0) {
      langs[langCode] = value;
    }
  }
  inlineEntries.set(key, langs);
}

const sourceKeys = Array.from(inlineEntries.keys());
if (sourceKeys.length < 1) {
  throw new Error('No translation keys parsed from translations.ts');
}

// Load external JSON locale packs for the 22 scheduled Indian languages.
const localePacks = {};
for (const code of expected) {
  if (code === 'en') continue;
  const packPath = path.join(LOCALES_DIR, `${code}.json`);
  if (!fs.existsSync(packPath)) {
    throw new Error(`Missing locale pack file: ${packPath}`);
  }
  const parsed = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  localePacks[code] = parsed;
}

const failures = [];
const summaryLines = [];

for (const code of expected) {
  const missingKeys = [];
  for (const key of sourceKeys) {
    const inlineVal = inlineEntries.get(key)?.[code];
    const packVal = code === 'en' ? undefined : localePacks[code]?.[key];
    const resolved = typeof inlineVal === 'string' && inlineVal.trim().length > 0
      ? inlineVal
      : typeof packVal === 'string' && packVal.trim().length > 0
        ? packVal
        : '';
    if (!resolved) {
      missingKeys.push(key);
    }
  }

  const covered = sourceKeys.length - missingKeys.length;
  const pct = missingKeys.length === 0 ? '100' : ((covered / sourceKeys.length) * 100).toFixed(1);
  summaryLines.push(`  ${code.padEnd(4)} ${String(covered).padStart(3)}/${sourceKeys.length} (${pct}%)`);

  if (missingKeys.length > 0) {
    failures.push(`${code}: missing ${missingKeys.length} key(s) -> ${missingKeys.slice(0, 8).join(', ')}${missingKeys.length > 8 ? ' ...' : ''}`);
  }
}

console.log(`RESQLINK i18n coverage (${expected.length} languages, ${sourceKeys.length} keys):`);
console.log(summaryLines.join('\n'));

if (failures.length > 0) {
  throw new Error(`Incomplete translations detected:\n${failures.join('\n')}`);
}

console.log(`i18n check passed: ${expected.length} languages, ${sourceKeys.length} keys at 100% coverage.`);
