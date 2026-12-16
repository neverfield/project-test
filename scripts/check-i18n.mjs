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

const LEGACY_EXAMPLES_FALLBACK_LOCALES = new Set([
  'de',
  'sk',
  'fr',
  'es',
  'pt-br',
  'zh-cn'
]);

/**
 * Pre-existing missing keys in 6 legacy Angular examples translation files
 * (elements & simple-state-management), which fall back to English until
 * those example surfaces are modernized in Milestone 5 (D-03).
 */
export const LEGACY_EXAMPLES_FALLBACK_KEYS = new Set([
  'anms.examples.menu.elements',
  'anms.examples.menu.simple-state-management',
  'anms.examples.elements.title',
  'anms.examples.elements.counter',
  'anms.examples.elements.text1',
  'anms.examples.elements.text2',
  'anms.examples.elements.text3',
  'anms.examples.elements.text4',
  'anms.examples.elements.text5',
  'anms.examples.elements.text6',
  'anms.examples.elements.text7',
  'anms.examples.elements.text8',
  'anms.examples.elements.text9',
  'anms.examples.elements.text10',
  'anms.examples.elements.text11',
  'anms.examples.elements.text12',
  'anms.examples.simple-state-management.title',
  'anms.examples.simple-state-management.text1',
  'anms.examples.simple-state-management.text2',
  'anms.examples.simple-state-management.text3',
  'anms.examples.simple-state-management.text4',
  'anms.examples.simple-state-management.text5',
  'anms.examples.simple-state-management.text6',
  'anms.examples.simple-state-management.text7',
  'anms.examples.simple-state-management.form.add.title',
  'anms.examples.simple-state-management.form.add.submit',
  'anms.examples.simple-state-management.form.edit.title',
  'anms.examples.simple-state-management.form.edit.submit',
  'anms.examples.simple-state-management.form.reset',
  'anms.examples.simple-state-management.username',
  'anms.examples.simple-state-management.name',
  'anms.examples.simple-state-management.surname',
  'anms.examples.simple-state-management.validator.required',
  'anms.examples.simple-state-management.validator.minlength'
]);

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

export function validateI18nDirectory(baseDir, options = {}) {
  const { strict = false } = options;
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
      const allowLegacyFallback =
        !strict &&
        namespace.name === 'examples' &&
        LEGACY_EXAMPLES_FALLBACK_LOCALES.has(locale);

      const unexpectedMissing = allowLegacyFallback
        ? missingKeys.filter((k) => !LEGACY_EXAMPLES_FALLBACK_KEYS.has(k))
        : missingKeys;

      if (unexpectedMissing.length > 0) {
        errors.push(
          `[${namespace.name}/${locale}] Missing keys (${String(unexpectedMissing.length)}): ${unexpectedMissing.join(', ')}`
        );
      }

      const legacyMissingCount = missingKeys.length - unexpectedMissing.length;
      if (legacyMissingCount > 0) {
        warnings.push(
          `[${namespace.name}/${locale}] ${String(legacyMissingCount)} known legacy fallback keys (pending Milestone 5)`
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
  const strict = process.argv.includes('--strict');
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const defaultI18nDir = path.resolve(scriptDir, '../public/assets/i18n');
  const result = validateI18nDirectory(defaultI18nDir, { strict });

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
