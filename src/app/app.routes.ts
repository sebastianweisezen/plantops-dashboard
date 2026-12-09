import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'components',
    title: 'Components',
    loadComponent: () => import('./pages/components/components-page').then((m) => m.ComponentsPage),
  },
  {
    path: 'components/:id',
    title: 'Component detail',
    loadComponent: () =>
      import('./pages/components/component-detail-page').then((m) => m.ComponentDetailPage),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
