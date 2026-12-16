import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createAppStore } from '../../../core/store/store';
import {
  selectRemoveDoneTodosDisabled,
  selectTodos,
  selectTodosFilter,
  selectTodosItems,
  todosAdd,
  todosFilter,
  todosInitialState,
  todosReducer,
  todosRemoveDone,
  todosToggle,
  type TodosState
} from './todosSlice';

describe('todosSlice', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('returns the default initial state', () => {
    const state = todosReducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(todosInitialState);
    expect(state.items).toHaveLength(3);
    expect(state.filter).toBe('ALL');
  });

  it('prepends a newly added todo with done set to false', () => {
    const initial: TodosState = {
      items: [],
      filter: 'ALL'
    };
    const state = todosReducer(initial, todosAdd('Mercuccio', 'custom-id'));
    expect(state.items).toEqual([
      { id: 'custom-id', name: 'Mercuccio', done: false }
    ]);
  });

  it('toggles a selected todo done state', () => {
    const initial: TodosState = {
      items: [{ id: '1', name: 'Tibald', done: false }],
      filter: 'ALL'
    };
    const toggled = todosReducer(initial, todosToggle({ id: '1' }));
    expect(toggled.items[0]?.done).toBe(true);

    const toggledBack = todosReducer(toggled, todosToggle({ id: '1' }));
    expect(toggledBack.items[0]?.done).toBe(false);
  });

  it('removes done todos and keeps active todos', () => {
    const initial: TodosState = {
      items: [
        { id: '1', name: 'Romeo', done: false },
        { id: '2', name: 'Juliet', done: true }
      ],
      filter: 'ALL'
    };
    const state = todosReducer(initial, todosRemoveDone());
    expect(state.items).toEqual([{ id: '1', name: 'Romeo', done: false }]);
  });

  it('updates filter without mutating items', () => {
    const initial: TodosState = {
      items: [
        { id: '1', name: 'Friar Laurence', done: false },
        { id: '2', name: 'Friar John', done: false },
        { id: '3', name: 'Baltasar', done: true }
      ],
      filter: 'ALL'
    };
    const state = todosReducer(initial, todosFilter({ filter: 'DONE' }));
    expect(state.items).toHaveLength(3);
    expect(state.filter).toBe('DONE');
  });

  it('selects filtered items and remove-done disabled state', () => {
    const baseState: TodosState = {
      items: [
        { id: '1', name: 'One', done: true },
        { id: '2', name: 'Two', done: false }
      ],
      filter: 'ALL'
    };

    expect(
      selectTodos({ examples: { todos: baseState } }).map((t) => t.id)
    ).toEqual(['1', '2']);
    expect(
      selectTodos({
        examples: { todos: { ...baseState, filter: 'DONE' } }
      }).map((t) => t.id)
    ).toEqual(['1']);
    expect(
      selectTodos({
        examples: { todos: { ...baseState, filter: 'ACTIVE' } }
      }).map((t) => t.id)
    ).toEqual(['2']);

    expect(
      selectRemoveDoneTodosDisabled({ examples: { todos: baseState } })
    ).toBe(false);
    expect(
      selectRemoveDoneTodosDisabled({
        examples: {
          todos: {
            items: [{ id: '2', name: 'Two', done: false }],
            filter: 'ALL'
          }
        }
      })
    ).toBe(true);
    expect(selectTodosItems({ examples: { todos: baseState } })).toHaveLength(
      2
    );
    expect(selectTodosFilter({ examples: { todos: baseState } })).toBe('ALL');
  });

  it('persists ANMS-EXAMPLES.TODOS on mutations and rehydrates on next store boot', () => {
    const store1 = createAppStore();
    store1.dispatch(todosAdd('Write Vitest specs', 'todo-test-1'));
    store1.dispatch(todosFilter({ filter: 'ACTIVE' }));

    const raw = window.localStorage.getItem('ANMS-EXAMPLES.TODOS');
    expect(raw).not.toBeNull();
    expect(raw).toContain('Write Vitest specs');
    expect(raw).toContain('"filter":"ACTIVE"');

    const store2 = createAppStore();
    expect(selectTodosFilter(store2.getState())).toBe('ACTIVE');
    expect(selectTodosItems(store2.getState())[0]?.name).toBe(
      'Write Vitest specs'
    );
  });
});
