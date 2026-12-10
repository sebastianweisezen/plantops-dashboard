import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../app.routes';
import { PageTitleStrategy } from './page-title.strategy';

describe('PageTitleStrategy', () => {
  let harness: RouterTestingHarness;
  let title: Title;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        // The extra route must come before the '**' wildcard of the real routes.
        provideRouter([{ path: 'untitled', children: [] }, ...routes], withComponentInputBinding()),
        { provide: TitleStrategy, useClass: PageTitleStrategy },
        // The dashboard route loads data; HttpClient is faked so no request leaves the test.
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    harness = await RouterTestingHarness.create();
    title = TestBed.inject(Title);
  });

  it.each([
    ['/dashboard', 'Dashboard · PlantOps'],
    ['/components', 'Components · PlantOps'],
    ['/components/ABC-123', 'Component detail · PlantOps'],
    ['/nowhere', 'Page not found · PlantOps'],
  ])('sets the document title for %s', async (url, expected) => {
    await harness.navigateByUrl(url);
    expect(title.getTitle()).toBe(expected);
  });

  it('falls back to the plain app name for routes without a title', async () => {
    await harness.navigateByUrl('/untitled');
    expect(title.getTitle()).toBe('PlantOps');
  });
});
