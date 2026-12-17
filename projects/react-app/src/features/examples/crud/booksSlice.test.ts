import { describe, expect, it } from 'vitest';

import { createAppStore } from '../../../core/store/store';
import {
  BOOKS_KEY,
  booksReducer,
  createInitialBooksState,
  deleteBook,
  selectAllBooks,
  selectBookById,
  upsertBook
} from './booksSlice';
import type { BooksState } from './booksSlice';

describe('booksSlice', () => {
  it('seeds the initial Angular book and sorts upserted books by title', () => {
    const initial = booksReducer(undefined, { type: 'unknown' });
    expect(initial.ids).toEqual(['123']);
    expect(initial.entities['123']?.title).toBe(
      'Reactive Programming with Angular and ngrx'
    );

    const next = booksReducer(
      initial,
      upsertBook({
        book: {
          id: '456',
          title: 'Clean Architecture',
          author: 'Robert C. Martin',
          description: 'Software design'
        }
      })
    );
    expect(next.ids).toEqual(['456', '123']);
    expect(
      selectAllBooks({ examples: { books: next } }).map((b) => b.title)
    ).toEqual([
      'Clean Architecture',
      'Reactive Programming with Angular and ngrx'
    ]);
    expect(selectBookById({ examples: { books: next } }, '456')?.author).toBe(
      'Robert C. Martin'
    );

    const afterDelete = booksReducer(next, deleteBook({ id: '456' }));
    expect(afterDelete.ids).toEqual(['123']);
    expect(
      selectBookById({ examples: { books: afterDelete } }, '456')
    ).toBeUndefined();
  });

  it('persists and hydrates ANMS-EXAMPLES.BOOKS via localStorage', () => {
    const store = createAppStore();
    store.dispatch(
      upsertBook({
        book: {
          id: 'abc',
          title: 'Designing Data-Intensive Applications',
          author: 'Martin Kleppmann',
          description: 'Reliable systems'
        }
      })
    );

    const raw = window.localStorage.getItem(`ANMS-${BOOKS_KEY}`);
    expect(raw).not.toBeNull();
    const persisted = JSON.parse(raw ?? '{}') as BooksState;
    expect(persisted.ids).toEqual(['abc', '123']);
    expect(persisted.entities.abc?.title).toBe(
      'Designing Data-Intensive Applications'
    );

    const hydratedStore = createAppStore();
    expect(hydratedStore.getState().examples.books.ids).toEqual(['abc', '123']);
    expect(createInitialBooksState().ids).toEqual(['123']);
  });
});
