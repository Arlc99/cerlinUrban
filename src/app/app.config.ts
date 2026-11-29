import { provideHttpClient } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { SITE_CONFIG } from './core/config/site.config';
import {
  HttpProductsRepository,
  LocalProductsRepository,
  ProductsRepository,
} from './core/services/products.repository';

registerLocaleData(localeEsCo);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'es-CO' },
    {
      provide: ProductsRepository,
      useClass: SITE_CONFIG.dataSource === 'api' ? HttpProductsRepository : LocalProductsRepository,
    },
  ],
};
