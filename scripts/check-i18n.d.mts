export declare const LOCALES: readonly string[];
export declare const NAMESPACES: readonly {
  readonly name: string;
  readonly subdir: string;
}[];

export interface I18nValidationResult {
  ok: boolean;
  checkedFiles: number;
  errors: string[];
  warnings: string[];
}

export declare function validateI18nDirectory(
  baseDir: string
): I18nValidationResult;
