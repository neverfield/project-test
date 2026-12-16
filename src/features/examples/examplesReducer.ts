import { combineReducers } from '@reduxjs/toolkit';
import {
  booksInitialState,
  booksReducer,
  type BooksState
} from './crud/booksSlice';
import {
  formInitialState,
  formReducer,
  type FormState
} from './form/formSlice';
import {
  stockMarketInitialState,
  stockMarketReducer,
  type StockMarketState
} from './stock-market/stockMarketSlice';
import {
  todosInitialState,
  todosReducer,
  type TodosState
} from './todos/todosSlice';

export const examplesReducer = combineReducers({
  todos: todosReducer,
  stocks: stockMarketReducer,
  books: booksReducer,
  form: formReducer
});

export interface ExamplesState {
  todos: TodosState;
  stocks: StockMarketState;
  books: BooksState;
  form: FormState;
}

export const examplesInitialState: ExamplesState = {
  todos: todosInitialState,
  stocks: stockMarketInitialState,
  books: booksInitialState,
  form: formInitialState
};
