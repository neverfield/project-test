import {
  createSelector,
  createSlice,
  type PayloadAction
} from '@reduxjs/toolkit';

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

export const TODOS_STORAGE_KEY = 'EXAMPLES.TODOS';

const VALID_FILTERS: readonly TodosFilter[] = ['ALL', 'DONE', 'ACTIVE'];

export function isTodosFilter(value: unknown): value is TodosFilter {
  return (
    typeof value === 'string' && VALID_FILTERS.includes(value as TodosFilter)
  );
}

let fallbackCounter = 0;

export function generateTodoId(): string {
  if (typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `todo-${String(Date.now())}-${String(fallbackCounter)}`;
}

export const todosInitialState: TodosState = {
  items: [
    { id: '1', name: 'Open Todo list example', done: true },
    { id: '2', name: 'Check the other examples', done: false },
    {
      id: '3',
      name: 'Use React Material Starter in your project',
      done: false
    }
  ],
  filter: 'ALL'
};

const todosSlice = createSlice({
  name: 'todos',
  initialState: todosInitialState,
  reducers: {
    todosAdd: {
      reducer(state, action: PayloadAction<{ id: string; name: string }>) {
        state.items.unshift({
          id: action.payload.id,
          name: action.payload.name,
          done: false
        });
      },
      prepare(name: string, id?: string) {
        return {
          payload: {
            id: id ?? generateTodoId(),
            name
          }
        };
      }
    },
    todosToggle(state, action: PayloadAction<{ id: string }>) {
      const item = state.items.find((todo) => todo.id === action.payload.id);
      if (item) {
        item.done = !item.done;
      }
    },
    todosRemoveDone(state) {
      state.items = state.items.filter((item) => !item.done);
    },
    todosFilter(state, action: PayloadAction<{ filter: TodosFilter }>) {
      state.filter = action.payload.filter;
    }
  }
});

export const { todosAdd, todosToggle, todosRemoveDone, todosFilter } =
  todosSlice.actions;
export const todosReducer = todosSlice.reducer;

export interface TodosSliceRootState {
  examples: {
    todos: TodosState;
  };
}

export const selectTodosState = (state: TodosSliceRootState): TodosState =>
  state.examples.todos;

export const selectTodosItems = createSelector(
  selectTodosState,
  (todosState) => todosState.items
);

export const selectTodosFilter = createSelector(
  selectTodosState,
  (todosState) => todosState.filter
);

export const selectTodos = createSelector(
  selectTodosItems,
  selectTodosFilter,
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
  selectTodosItems,
  (items) => !items.some((item) => item.done)
);
