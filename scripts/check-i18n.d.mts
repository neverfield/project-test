export declare const LOCALES: readonly string[];
export declare const NAMESPACES: readonly {
  readonly name: string;
  readonly subdir: string;
}[];
export declare const LEGACY_EXAMPLES_FALLBACK_KEYS: ReadonlySet<string>;

export interface I18nValidationOptions {
  strict?: boolean;
}

export interface I18nValidationResult {
  ok: boolean;
  checkedFiles: number;
  errors: string[];
  warnings: string[];
}

export declare function validateI18nDirectory(
  baseDir: string,
  options?: I18nValidationOptions
): I18nValidationResult;
