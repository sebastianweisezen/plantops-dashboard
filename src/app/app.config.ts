import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, TitleStrategy, withComponentInputBinding } from '@angular/router';
import { providePrimeNG } from 'primeng/config';

import { routes } from './app.routes';
import { PageTitleStrategy } from './core/page-title.strategy';
import { PlantOpsPreset } from './core/plantops-preset';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding: route params (e.g. :id) are bound to signal inputs of the routed component.
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useClass: PageTitleStrategy },
    providePrimeNG({
      theme: {
        preset: PlantOpsPreset,
        // Light UI only for now; disables automatic dark mode from the OS setting.
        options: { darkModeSelector: false },
      },
    }),
  ],
};
