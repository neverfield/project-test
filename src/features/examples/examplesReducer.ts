import { combineReducers } from '@reduxjs/toolkit';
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
  stocks: stockMarketReducer
});

export interface ExamplesState {
  todos: TodosState;
  stocks: StockMarketState;
}

export const examplesInitialState: ExamplesState = {
  todos: todosInitialState,
  stocks: stockMarketInitialState
};
