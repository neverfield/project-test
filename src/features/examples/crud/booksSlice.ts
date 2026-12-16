import {
  createEntityAdapter,
  createSelector,
  createSlice,
  type EntityState,
  type PayloadAction
} from '@reduxjs/toolkit';

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
}

export type BooksState = EntityState<Book, string>;

export const BOOKS_STORAGE_KEY = 'EXAMPLES.BOOKS';

export function sortByTitle(a: Book, b: Book): number {
  return a.title.localeCompare(b.title);
}

export const booksAdapter = createEntityAdapter<Book>({
  sortComparer: sortByTitle
});

let fallbackCounter = 0;

export function generateBookId(): string {
  if (typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `book-${String(Date.now())}-${String(fallbackCounter)}`;
}

export const booksInitialState: BooksState = booksAdapter.getInitialState({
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
});

const booksSlice = createSlice({
  name: 'books',
  initialState: booksInitialState,
  reducers: {
    booksUpsertOne(state, action: PayloadAction<{ book: Book }>) {
      booksAdapter.upsertOne(state, action.payload.book);
    },
    booksDeleteOne(state, action: PayloadAction<{ id: string }>) {
      booksAdapter.removeOne(state, action.payload.id);
    }
  }
});

export const { booksUpsertOne, booksDeleteOne } = booksSlice.actions;
export const booksReducer = booksSlice.reducer;

export interface BooksSliceRootState {
  examples: {
    books: BooksState;
  };
}

export const selectBooksState = (state: BooksSliceRootState): BooksState =>
  state.examples.books;

const adapterSelectors = booksAdapter.getSelectors(selectBooksState);

export const selectAllBooks = adapterSelectors.selectAll;
export const selectBooksEntities = adapterSelectors.selectEntities;

export const selectBookById = createSelector(
  [selectBooksEntities, (_state: BooksSliceRootState, id?: string) => id],
  (entities, id): Book | undefined => (id ? entities[id] : undefined)
);
