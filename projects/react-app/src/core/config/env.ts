export interface AppVersions {
  app: string;
  angular: string;
  ngrx: string;
  material: string;
  bootstrap: string;
  rxjs: string;
  ngxtranslate: string;
  fontAwesome: string;
  angularCli: string;
  typescript: string;
  cypress?: string;
  eslint: string;
}

export interface AppEnvironment {
  appName: string;
  envName: string;
  production: boolean;
  version: string;
  logo: string;
  introBg: string;
  releaseButler: string;
  versions: AppVersions;
}

const baseUrl = import.meta.env.BASE_URL || '/';

export const env: AppEnvironment = {
  appName: 'Angular Ngrx Material Starter',
  envName: import.meta.env.PROD ? 'PROD' : 'DEV',
  production: import.meta.env.PROD,
  version: '12.4.0',
  logo: `${baseUrl}assets/logo.png`,
  introBg: `${baseUrl}assets/intro.jpg`,
  releaseButler: `${baseUrl}assets/release-butler.png`,
  versions: {
    app: '12.4.0',
    angular: '~12.2.6',
    ngrx: '~12.0.0',
    material: '~12.2.6',
    bootstrap: '^5.0.1',
    rxjs: '~6.6.3',
    ngxtranslate: '^13.0.0',
    fontAwesome: '^5.15.1',
    angularCli: '~12.2.6',
    typescript: '~4.2.4',
    eslint: '^7.13.0'
  }
};
