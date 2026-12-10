import { ComponentNote, IsoDate } from '../models/plantops.models';

export interface TextLimits {
  min: number;
  max: number;
}

export const AUTHOR_LIMITS: TextLimits = { min: 2, max: 40 };
export const NOTE_TEXT_LIMITS: TextLimits = { min: 3, max: 300 };

export type TextError = 'required' | 'minlength' | 'maxlength';

/** Validates the trimmed value, so spaces alone are "required" and do not count towards the length. */
export function textError(value: string | null | undefined, limits: TextLimits): TextError | null {
  const length = (value ?? '').trim().length;
  if (length === 0) {
    return 'required';
  }
  if (length < limits.min) {
    return 'minlength';
  }
  return length > limits.max ? 'maxlength' : null;
}

/** English message for a field, e.g. "Author must be at least 2 characters.". */
export function errorMessage(label: string, error: TextError, limits: TextLimits): string {
  switch (error) {
    case 'required':
      return `${label} is required.`;
    case 'minlength':
      return `${label} must be at least ${limits.min} characters.`;
    case 'maxlength':
      return `${label} must be at most ${limits.max} characters.`;
  }
}

/** Notes of one component, newest first (notes are stored in the order they were added). */
export function notesForComponent(
  notes: readonly ComponentNote[],
  componentId: string,
): ComponentNote[] {
  return notes.filter((note) => note.componentId === componentId).reverse();
}

export interface NoteDraft {
  author: string;
  text: string;
}

/** Builds the stored note from the form values (trimmed). The id and date are passed in so the function stays pure. */
export function createNote(
  draft: NoteDraft,
  componentId: string,
  id: string,
  createdOn: IsoDate,
): ComponentNote {
  return {
    id,
    componentId,
    author: draft.author.trim(),
    text: draft.text.trim(),
    createdOn,
  };
}
