import {
  AUTHOR_LIMITS,
  createNote,
  errorMessage,
  NOTE_TEXT_LIMITS,
  notesForComponent,
  textError,
} from './note-rules';

describe('textError (author: 2-40)', () => {
  it.each([
    ['', 'required'],
    ['   ', 'required'],
    [null, 'required'],
    [undefined, 'required'],
    ['a', 'minlength'],
    [' a ', 'minlength'],
    ['ab', null],
    ['  ab  ', null],
    ['x'.repeat(40), null],
    ['x'.repeat(41), 'maxlength'],
  ])('value %j gives %j', (value, expected) => {
    expect(textError(value, AUTHOR_LIMITS)).toBe(expected);
  });
});

describe('textError (note text: 3-300)', () => {
  it.each([
    ['', 'required'],
    ['ab', 'minlength'],
    ['abc', null],
    ['x'.repeat(300), null],
    ['x'.repeat(301), 'maxlength'],
    [`${'x'.repeat(300)}   `, null],
  ])('value of length %# gives %j', (value, expected) => {
    expect(textError(value, NOTE_TEXT_LIMITS)).toBe(expected);
  });
});

describe('errorMessage', () => {
  it('names the field and the limit', () => {
    expect(errorMessage('Author', 'required', AUTHOR_LIMITS)).toBe('Author is required.');
    expect(errorMessage('Author', 'minlength', AUTHOR_LIMITS)).toBe(
      'Author must be at least 2 characters.',
    );
    expect(errorMessage('Note', 'maxlength', NOTE_TEXT_LIMITS)).toBe(
      'Note must be at most 300 characters.',
    );
  });
});

describe('createNote', () => {
  it('trims author and text and sets component, id and date', () => {
    expect(
      createNote({ author: '  Sam ', text: ' Check stock.  ' }, 'CMP-1', 'NOTE-1', '2026-12-08'),
    ).toEqual({
      id: 'NOTE-1',
      componentId: 'CMP-1',
      author: 'Sam',
      text: 'Check stock.',
      createdOn: '2026-12-08',
    });
  });
});

describe('notesForComponent', () => {
  const note = (id: string, componentId: string) =>
    createNote({ author: 'Sam', text: 'text' }, componentId, id, '2026-12-08');

  it('returns only the notes of the component, newest first', () => {
    const notes = [note('1', 'a'), note('2', 'b'), note('3', 'a')];
    expect(notesForComponent(notes, 'a').map((n) => n.id)).toEqual(['3', '1']);
    expect(notesForComponent(notes, 'none')).toEqual([]);
  });

  it('does not modify its input', () => {
    const notes = [note('1', 'a'), note('2', 'a')];
    notesForComponent(notes, 'a');
    expect(notes.map((n) => n.id)).toEqual(['1', '2']);
  });
});
