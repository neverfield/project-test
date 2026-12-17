import { describe, expect, it } from 'vitest';

import { createAppStore } from '../../../core/store/store';
import {
  TODOS_KEY,
  addTodo,
  filterTodos,
  initialTodosState,
  removeDoneTodos,
  selectFilteredTodos,
  selectRemoveDoneTodosDisabled,
  todosReducer,
  toggleTodo
} from './todosSlice';
import type { TodosState } from './todosSlice';

describe('todosSlice', () => {
  it('returns the default initial state', () => {
    const state = todosReducer(undefined, { type: 'unknown' });
    expect(state).toBe(initialTodosState);
    expect(state.items).toHaveLength(3);
    expect(state.filter).toBe('ALL');
  });

  it('prepends a new todo on addTodo', () => {
    const initial: TodosState = { items: [], filter: 'ALL' };
    const state = todosReducer(initial, addTodo('Mercuccio'));

    expect(state.items).toHaveLength(1);
    expect(state.items[0].name).toBe('Mercuccio');
    expect(state.items[0].done).toBe(false);
    expect(state.items[0].id).toBeTruthy();
  });

  it('toggles the selected todo', () => {
    const initial: TodosState = {
      items: [{ id: '1', name: 'Tibald', done: false }],
      filter: 'ALL'
    };
    const state = todosReducer(initial, toggleTodo({ id: '1' }));
    expect(state.items[0].done).toBe(true);
  });

  it('removes done todos', () => {
    const initial: TodosState = {
      items: [
        { id: '1', name: 'Romeo', done: false },
        { id: '2', name: 'Juliet', done: true }
      ],
      filter: 'ALL'
    };
    const state = todosReducer(initial, removeDoneTodos());
    expect(state.items).toHaveLength(1);
    expect(state.items[0].name).toBe('Romeo');
    expect(state.items[0].done).toBe(false);
  });

  it('updates filter without mutating items and filters via selector', () => {
    const initial: TodosState = {
      items: [
        { id: '1', name: 'Friar Laurence', done: false },
        { id: '2', name: 'Friar John', done: false },
        { id: '3', name: 'Baltasar', done: true }
      ],
      filter: 'ALL'
    };
    const doneState = todosReducer(initial, filterTodos({ filter: 'DONE' }));
    expect(doneState.items).toHaveLength(3);
    expect(doneState.filter).toBe('DONE');
    expect(selectFilteredTodos({ examples: { todos: doneState } })).toEqual([
      { id: '3', name: 'Baltasar', done: true }
    ]);

    const activeState = todosReducer(
      doneState,
      filterTodos({ filter: 'ACTIVE' })
    );
    expect(
      selectFilteredTodos({ examples: { todos: activeState } })
    ).toHaveLength(2);
    expect(
      selectRemoveDoneTodosDisabled({ examples: { todos: activeState } })
    ).toBe(false);
  });

  it('persists and hydrates ANMS-EXAMPLES.TODOS via localStorage', () => {
    const store = createAppStore();
    store.dispatch(addTodo('Persist this todo'));
    store.dispatch(filterTodos({ filter: 'ACTIVE' }));

    const raw = window.localStorage.getItem(`ANMS-${TODOS_KEY}`);
    expect(raw).not.toBeNull();
    const persisted = JSON.parse(raw ?? '{}') as TodosState;
    expect(persisted.items[0].name).toBe('Persist this todo');
    expect(persisted.filter).toBe('ACTIVE');

    const hydratedStore = createAppStore();
    expect(hydratedStore.getState().examples.todos.items[0].name).toBe(
      'Persist this todo'
    );
    expect(hydratedStore.getState().examples.todos.filter).toBe('ACTIVE');
  });
});
