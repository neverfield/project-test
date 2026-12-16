import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LOCALES = [
  'en',
  'de',
  'sk',
  'fr',
  'es',
  'pt-br',
  'zh-cn',
  'he',
  'ar'
];

export const NAMESPACES = [
  { name: 'main', subdir: '' },
  { name: 'examples', subdir: 'examples' }
];

function findDuplicateTopLevelKeys(rawText) {
  const seen = new Set();
  const duplicates = [];
  const keyPattern = /^\s*"((?:[^"\\]|\\.)*)"\s*:/gm;
  let match;
  while ((match = keyPattern.exec(rawText)) !== null) {
    const key = match[1];
    if (seen.has(key)) {
      duplicates.push(key);
    } else {
      seen.add(key);
    }
  }
  return duplicates;
}

function readLocaleFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return { error: `Missing file: ${filePath}` };
  }

  const rawText = fs.readFileSync(filePath, 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { error: `Invalid JSON in ${filePath}: ${message}` };
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      error: `Expected flat JSON object in ${filePath}`
    };
  }

  const nonStringKeys = Object.entries(parsed)
    .filter(([, value]) => typeof value !== 'string')
    .map(([key]) => key);
  if (nonStringKeys.length > 0) {
    return {
      error: `Non-string translation values in ${filePath}: ${nonStringKeys.join(', ')}`
    };
  }

  const duplicates = findDuplicateTopLevelKeys(rawText);
  if (duplicates.length > 0) {
    return {
      error: `Duplicate keys in ${filePath}: ${duplicates.join(', ')}`
    };
  }

  return { data: parsed };
}

export function validateI18nDirectory(baseDir) {
  const errors = [];
  const warnings = [];
  let checkedFiles = 0;

  for (const namespace of NAMESPACES) {
    const nsDir = namespace.subdir
      ? path.join(baseDir, namespace.subdir)
      : baseDir;
    const referencePath = path.join(nsDir, 'en.json');
    const reference = readLocaleFile(referencePath);
    if (reference.error) {
      errors.push(`[${namespace.name}/en] ${reference.error}`);
      continue;
    }

    checkedFiles += 1;
    const referenceKeys = new Set(Object.keys(reference.data));

    for (const locale of LOCALES) {
      if (locale === 'en') {
        continue;
      }

      const filePath = path.join(nsDir, `${locale}.json`);
      const loaded = readLocaleFile(filePath);
      if (loaded.error) {
        errors.push(`[${namespace.name}/${locale}] ${loaded.error}`);
        continue;
      }

      checkedFiles += 1;
      const localeKeys = new Set(Object.keys(loaded.data));

      const extraKeys = [...localeKeys].filter((k) => !referenceKeys.has(k));
      if (extraKeys.length > 0) {
        errors.push(
          `[${namespace.name}/${locale}] Extra keys not in en.json (${String(extraKeys.length)}): ${extraKeys.join(', ')}`
        );
      }

      const missingKeys = [...referenceKeys].filter((k) => !localeKeys.has(k));
      if (missingKeys.length > 0) {
        errors.push(
          `[${namespace.name}/${locale}] Missing keys (${String(missingKeys.length)}): ${missingKeys.join(', ')}`
        );
      }
    }
  }

  return {
    ok: errors.length === 0,
    checkedFiles,
    errors,
    warnings
  };
}

function isDirectExecution() {
  const entryPath = process.argv[1];
  if (!entryPath) {
    return false;
  }
  return path.resolve(entryPath) === fileURLToPath(import.meta.url);
}

if (isDirectExecution()) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const defaultI18nDir = path.resolve(scriptDir, '../public/assets/i18n');
  const result = validateI18nDirectory(defaultI18nDir);

  for (const warning of result.warnings) {
    console.warn(`WARN: ${warning}`);
  }

  if (!result.ok) {
    for (const error of result.errors) {
      console.error(`ERROR: ${error}`);
    }
    process.exit(1);
  }

  console.log(
    `i18n parity check passed (${String(result.checkedFiles)} locale files across ${String(NAMESPACES.length)} namespaces).`
  );
}
