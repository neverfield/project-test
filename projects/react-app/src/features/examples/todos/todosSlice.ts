import { createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export const TODOS_KEY = 'EXAMPLES.TODOS';

export interface Todo {
  id: string;
  name: string;
  done: boolean;
}

export type TodosFilter = 'ALL' | 'DONE' | 'ACTIVE';

export interface TodosState {
  items: Todo[];
  filter: TodosFilter;
}

let fallbackCounter = 0;

function generateTodoId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `todo-${Date.now()}-${fallbackCounter}`;
}

export function createInitialTodosState(): TodosState {
  return {
    items: [
      { id: generateTodoId(), name: 'Open Todo list example', done: true },
      { id: generateTodoId(), name: 'Check the other examples', done: false },
      {
        id: generateTodoId(),
        name: 'Use Angular ngRx Material Starter in your project',
        done: false
      }
    ],
    filter: 'ALL'
  };
}

export const initialTodosState: TodosState = createInitialTodosState();

const todosSlice = createSlice({
  name: 'todos',
  initialState: initialTodosState,
  reducers: {
    addTodo: {
      reducer(state, action: PayloadAction<{ id: string; name: string }>) {
        state.items = [
          {
            id: action.payload.id,
            name: action.payload.name,
            done: false
          },
          ...state.items
        ];
      },
      prepare(name: string) {
        return {
          payload: {
            id: generateTodoId(),
            name
          }
        };
      }
    },
    toggleTodo(state, action: PayloadAction<{ id: string }>) {
      state.items = state.items.map((item) =>
        item.id === action.payload.id ? { ...item, done: !item.done } : item
      );
    },
    removeDoneTodos(state) {
      state.items = state.items.filter((item) => !item.done);
    },
    filterTodos(state, action: PayloadAction<{ filter: TodosFilter }>) {
      state.filter = action.payload.filter;
    }
  }
});

export const { addTodo, toggleTodo, removeDoneTodos, filterTodos } =
  todosSlice.actions;

export const todosReducer = todosSlice.reducer;

export const selectTodosState = (state: {
  examples: { todos: TodosState };
}): TodosState => state.examples.todos;

export const selectTodosItems = createSelector(
  [selectTodosState],
  (todos) => todos.items
);

export const selectTodosFilter = createSelector(
  [selectTodosState],
  (todos) => todos.filter
);

export const selectFilteredTodos = createSelector(
  [selectTodosItems, selectTodosFilter],
  (items, filter): Todo[] => {
    switch (filter) {
      case 'ALL':
        return items;
      case 'DONE':
        return items.filter((item) => item.done);
      case 'ACTIVE':
        return items.filter((item) => !item.done);
      default: {
        const exhaustiveCheck: never = filter;
        throw new Error(`Unhandled todos filter: ${String(exhaustiveCheck)}`);
      }
    }
  }
);

export const selectRemoveDoneTodosDisabled = createSelector(
  [selectTodosItems],
  (items) => !items.some((item) => item.done)
);
