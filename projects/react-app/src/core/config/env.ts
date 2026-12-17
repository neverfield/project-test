export interface AppEnvironment {
  appName: string;
  envName: string;
  production: boolean;
  version: string;
  logo: string;
}

const baseUrl = import.meta.env.BASE_URL || '/';

export const env: AppEnvironment = {
  appName: 'Angular Ngrx Material Starter',
  envName: import.meta.env.PROD ? 'PROD' : 'DEV',
  production: import.meta.env.PROD,
  version: '12.4.0',
  logo: `${baseUrl}assets/logo.png`
};
