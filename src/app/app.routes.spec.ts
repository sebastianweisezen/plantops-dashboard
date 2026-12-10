import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from './app.routes';
import { ComponentDetailPage } from './pages/components/component-detail-page';
import { ComponentsPage } from './pages/components/components-page';
import { DashboardPage } from './pages/dashboard/dashboard-page';
import { NotFoundPage } from './pages/not-found/not-found-page';

describe('routes', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        // The dashboard loads data; HttpClient is faked so no request leaves the test.
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('redirects / to /dashboard', async () => {
    await harness.navigateByUrl('/', DashboardPage);
    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it('renders the dashboard and the component list', async () => {
    await harness.navigateByUrl('/dashboard', DashboardPage);
    await harness.navigateByUrl('/components', ComponentsPage);
    expect(TestBed.inject(Router).url).toBe('/components');
  });

  it('binds the :id route parameter to the detail page, also for unknown ids', async () => {
    const page = await harness.navigateByUrl('/components/ABC-123', ComponentDetailPage);
    expect(page.id()).toBe('ABC-123');
    // The page waits for the data; what it shows for an unknown id is covered in the page's own spec.
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Loading component');
  });

  it('shows the not-found page for unknown URLs, including deep unknown paths', async () => {
    await harness.navigateByUrl('/does-not-exist', NotFoundPage);
    await harness.navigateByUrl('/components/a/b/c', NotFoundPage);
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Page not found');
  });
});
