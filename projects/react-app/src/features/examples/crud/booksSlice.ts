import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { EntityState, PayloadAction } from '@reduxjs/toolkit';

export const BOOKS_KEY = 'EXAMPLES.BOOKS';

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
}

export type BooksState = EntityState<Book, string>;

export function sortBooksByTitle(a: Book, b: Book): number {
  return a.title.localeCompare(b.title);
}

export const booksAdapter = createEntityAdapter<Book>({
  sortComparer: sortBooksByTitle
});

export function createInitialBooksState(): BooksState {
  return {
    ids: ['123'],
    entities: {
      '123': {
        id: '123',
        title: 'Reactive Programming with Angular and ngrx',
        author: 'Oren Farhi',
        description:
          'Learn to Harness the Power of Reactive Programming with RxJS and ngrx Extensions'
      }
    }
  };
}

export const initialBooksState: BooksState = createInitialBooksState();

const booksSlice = createSlice({
  name: 'books',
  initialState: initialBooksState,
  reducers: {
    upsertBook(state, action: PayloadAction<{ book: Book }>) {
      booksAdapter.upsertOne(state, action.payload.book);
    },
    deleteBook(state, action: PayloadAction<{ id: string }>) {
      booksAdapter.removeOne(state, action.payload.id);
    }
  }
});

export const { upsertBook, deleteBook } = booksSlice.actions;

export const booksReducer = booksSlice.reducer;

export const selectBooksState = (state: {
  examples: { books: BooksState };
}): BooksState => state.examples.books;

const adapterSelectors = booksAdapter.getSelectors(selectBooksState);

export const selectAllBooks = adapterSelectors.selectAll;
export const selectBookEntities = adapterSelectors.selectEntities;
export const selectBookById = (
  state: { examples: { books: BooksState } },
  id: string | undefined
): Book | undefined => (id ? selectBookEntities(state)[id] : undefined);
