import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';

import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), providePrimeNG()],
    }).compileComponents();
  });

  it('renders the app shell and no leftover PrimeNG smoke test', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-shell')).not.toBeNull();
    expect(root.querySelector('p-table')).toBeNull();
    expect(root.querySelector('p-button')).toBeNull();
  });
});
