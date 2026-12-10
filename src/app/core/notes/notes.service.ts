import { inject, Injectable, signal } from '@angular/core';

import { APP_TODAY } from '../app-today.token';
import { createNote, NoteDraft } from '../domain/note-rules';
import { ComponentNote } from '../models/plantops.models';

/**
 * Notes live in memory only: they survive navigation inside the app but are lost on reload. There is no backend.
 * (WPF comparison: a singleton view-model that is never persisted.)
 */
@Injectable({ providedIn: 'root' })
export class NotesService {
  private readonly today = inject(APP_TODAY);
  private readonly notesSignal = signal<readonly ComponentNote[]>([]);
  private nextId = 1;

  readonly notes = this.notesSignal.asReadonly();

  add(componentId: string, draft: NoteDraft): ComponentNote {
    const note = createNote(draft, componentId, `NOTE-${this.nextId++}`, this.today);
    this.notesSignal.update((notes) => [...notes, note]);
    return note;
  }
}
