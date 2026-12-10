import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { providePrimeNG } from 'primeng/config';

import { routes } from './app.routes';
import { PageTitleStrategy } from './core/page-title.strategy';
import { PlantOpsPreset } from './core/plantops-preset';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding: route params (e.g. :id) are bound to signal inputs of the routed component.
    provideRouter(
      routes,
      withComponentInputBinding(),
      // Restores the scroll position on back/forward and scrolls to the top on new navigations.
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    // HttpClient for the data service (static JSON under mock-api/).
    provideHttpClient(),
    providePrimeNG({
      theme: {
        preset: PlantOpsPreset,
        // Light UI only for now; disables automatic dark mode from the OS setting.
        options: { darkModeSelector: false },
      },
    }),
  ],
};
