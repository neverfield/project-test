import { describe, expect, it } from 'vitest';
import {
  booksDeleteOne,
  booksInitialState,
  booksReducer,
  booksUpsertOne,
  selectAllBooks,
  selectBookById,
  selectBooksEntities,
  type Book,
  type BooksState
} from './booksSlice';

describe('booksSlice', () => {
  const sampleBook: Book = {
    id: '2',
    title: 'A Guide to React 19',
    author: 'Jane Doe',
    description: 'Deep dive into React 19 patterns'
  };

  it('returns the default initial state with the seeded book', () => {
    const state = booksReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(booksInitialState);
    expect(selectAllBooks({ examples: { books: state } })).toHaveLength(1);
    expect(selectBookById({ examples: { books: state } }, '123')?.title).toBe(
      'Reactive Programming with Angular and ngrx'
    );
  });

  it('adds a book and maintains alphabetical sort order by title', () => {
    const state = booksReducer(
      booksInitialState,
      booksUpsertOne({ book: sampleBook })
    );

    const allBooks = selectAllBooks({ examples: { books: state } });
    expect(allBooks.map((book) => book.id)).toEqual(['2', '123']);
  });

  it('updates an existing book on upsert', () => {
    const updated: Book = {
      id: '123',
      title: 'Updated Reactive Programming',
      author: 'Oren Farhi',
      description: 'Updated description'
    };

    const state = booksReducer(
      booksInitialState,
      booksUpsertOne({ book: updated })
    );

    expect(state.ids).toEqual(['123']);
    expect(selectBookById({ examples: { books: state } }, '123')).toEqual(
      updated
    );
  });

  it('removes a book by id', () => {
    const state = booksReducer(
      booksInitialState,
      booksDeleteOne({ id: '123' })
    );

    expect(state.ids).toEqual([]);
    expect(selectBooksEntities({ examples: { books: state } })).toEqual({});
    expect(
      selectBookById({ examples: { books: state } }, '123')
    ).toBeUndefined();
  });

  it('returns undefined when selecting book without an id', () => {
    const rootState: { examples: { books: BooksState } } = {
      examples: { books: booksInitialState }
    };
    expect(selectBookById(rootState, undefined)).toBeUndefined();
    expect(selectBookById(rootState, 'nonexistent')).toBeUndefined();
  });
});
