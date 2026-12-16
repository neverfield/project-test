import type { RequestListener } from 'node:http';

export declare const DEFAULT_CONTEXT: string;
export declare const DEFAULT_DIST_DIR: string;

export interface CreateAppOptions {
  distDir?: string;
  context?: string;
}

export declare function normalizeContextPath(rawContext?: string): string;
export declare function createApp(options?: CreateAppOptions): RequestListener;
