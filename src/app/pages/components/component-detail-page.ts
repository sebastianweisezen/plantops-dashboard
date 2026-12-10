import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';

import { APP_TODAY } from '../../core/app-today.token';
import { DataService } from '../../core/data/data.service';
import { APP_NAME } from '../../core/page-title.strategy';
import { buildComponentDetail, findComponent } from '../../core/domain/component-detail';
import {
  AUTHOR_LIMITS,
  errorMessage,
  NOTE_TEXT_LIMITS,
  notesForComponent,
  textError,
  TextLimits,
} from '../../core/domain/note-rules';
import { countLabel } from '../../core/domain/text';
import { NotesService } from '../../core/notes/notes.service';
import { DataCard } from '../../shared/data-card/data-card';
import { EmptyState } from '../../shared/empty-state/empty-state';
import { ErrorState } from '../../shared/error-state/error-state';
import { LoadingSkeleton } from '../../shared/loading-skeleton/loading-skeleton';
import { PageHeader } from '../../shared/page-header/page-header';
import { StatusBadge } from '../../shared/status-badge/status-badge';

/** A validator built on the pure `textError` rule: it checks the trimmed text, so spaces alone count as empty. */
function trimmedText(limits: TextLimits) {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const error = textError(control.value, limits);
    return error ? { [error]: true } : null;
  };
}

/**
 * Component detail: lifecycle information, affected assets (derived from the assets), replacement candidates and an
 * in-memory notes form. The route parameter `:id` arrives as a signal input; everything shown is computed from it.
 */
@Component({
  selector: 'app-component-detail-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Button,
    InputText,
    Textarea,
    DataCard,
    EmptyState,
    ErrorState,
    LoadingSkeleton,
    PageHeader,
    StatusBadge,
  ],
  templateUrl: './component-detail-page.html',
  styleUrl: './component-detail-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentDetailPage {
  /** Route parameter `:id`, bound through withComponentInputBinding(). */
  readonly id = input.required<string>();

  protected readonly data = inject(DataService);
  protected readonly notesService = inject(NotesService);
  private readonly today = inject(APP_TODAY);
  private readonly titleService = inject(Title);

  protected readonly authorLimits = AUTHOR_LIMITS;
  protected readonly noteLimits = NOTE_TEXT_LIMITS;
  protected readonly countLabel = countLabel;

  protected readonly component = computed(() => findComponent(this.data.components(), this.id()));
  protected readonly detail = computed(() => {
    const component = this.component();
    return component
      ? buildComponentDetail(
          component,
          this.data.components(),
          this.data.assets(),
          this.data.replacementCandidates(),
          this.today,
        )
      : null;
  });
  protected readonly notes = computed(() =>
    notesForComponent(this.notesService.notes(), this.id()),
  );

  protected readonly form = inject(NonNullableFormBuilder).group({
    author: ['', [trimmedText(AUTHOR_LIMITS)]],
    text: ['', [trimmedText(NOTE_TEXT_LIMITS)]],
  });
  /** True after the first submit attempt: from then on errors are shown even for untouched fields. */
  protected readonly submitted = signal(false);
  /** Text for the live region after a note was added. */
  protected readonly confirmation = signal('');

  private readonly authorField = viewChild<ElementRef<HTMLInputElement>>('authorField');
  private readonly textField = viewChild<ElementRef<HTMLTextAreaElement>>('textField');

  constructor() {
    this.data.load();
    // Once the data is there the title can be specific: the component name, or "Component not found" for an unknown id.
    effect(() => {
      if (this.data.status() === 'loaded') {
        this.titleService.setTitle(
          `${this.component()?.name ?? 'Component not found'} · ${APP_NAME}`,
        );
      }
    });
  }

  /** The message for a field, or null while it is valid or not yet "dirty enough" to nag the user. */
  protected fieldError(field: 'author' | 'text'): string | null {
    const control = this.form.controls[field];
    if (!(control.touched || this.submitted())) {
      return null;
    }
    const limits = field === 'author' ? AUTHOR_LIMITS : NOTE_TEXT_LIMITS;
    const error = textError(control.value, limits);
    return error ? errorMessage(field === 'author' ? 'Author' : 'Note', error, limits) : null;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.confirmation.set('');
    if (this.form.invalid) {
      // Move focus to the first field with an error so keyboard and screen-reader users land on the problem.
      const first = this.form.controls.author.invalid ? this.authorField() : this.textField();
      first?.nativeElement.focus();
      return;
    }
    this.notesService.add(this.id(), this.form.getRawValue());
    this.form.reset();
    this.submitted.set(false);
    this.confirmation.set('Note added.');
    this.authorField()?.nativeElement.focus();
  }
}
