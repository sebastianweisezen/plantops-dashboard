import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

/** Must match the breakpoint in app-shell.scss: below it the sidebar is an off-canvas menu. */
const NARROW_VIEWPORT_QUERY = '(max-width: 899px)';

interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
}

/** Sidebar + topbar + routed content. Below 900px the sidebar becomes an off-canvas menu. */
@Component({
  selector: 'app-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'onEscape()' },
})
export class AppShell {
  private readonly injector = inject(Injector);

  protected readonly navItems: readonly NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: 'pi pi-th-large' },
    { path: '/components', label: 'Components', icon: 'pi pi-microchip' },
  ];

  protected readonly menuOpen = signal(false);

  private readonly sidebar = viewChild.required<ElementRef<HTMLElement>>('sidebar');
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // The menu only exists on narrow viewports: close it when the viewport becomes wide, so it cannot stay "open" invisibly.
    const query = inject(DOCUMENT).defaultView?.matchMedia?.(NARROW_VIEWPORT_QUERY);
    if (query) {
      const onChange = (event: MediaQueryListEvent): void => {
        if (!event.matches) {
          this.closeMenu();
        }
      };
      query.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
    }
  }

  protected toggleMenu(): void {
    const opening = !this.menuOpen();
    this.menuOpen.set(opening);
    if (opening) {
      // Move focus into the menu once it is visible.
      afterNextRender(() => this.sidebar().nativeElement.querySelector('a')?.focus(), {
        injector: this.injector,
      });
    }
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected onEscape(): void {
    if (this.menuOpen()) {
      this.closeMenu();
      this.menuButton().nativeElement.focus();
    }
  }

  /** Skip link: a plain "#id" href would navigate relative to <base href>, so focus the element directly. */
  protected focusMain(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
