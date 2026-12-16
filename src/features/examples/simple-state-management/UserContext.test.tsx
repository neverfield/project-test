import { renderHook, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { UserProvider } from './UserContext';
import { INITIAL_USERS, useUsers, usersReducer } from './userStore';

describe('UserContext and usersReducer', () => {
  it('adds, updates, and removes users cleanly in usersReducer', () => {
    const added = usersReducer([...INITIAL_USERS], {
      type: 'ADD_USER',
      payload: {
        id: '4',
        username: 'gracehopper',
        name: 'Grace',
        surname: 'Hopper'
      }
    });
    expect(added).toHaveLength(4);
    expect(added[3]?.username).toBe('gracehopper');

    const updated = usersReducer(added, {
      type: 'UPDATE_USER',
      payload: {
        id: '4',
        username: 'admiral',
        name: 'Grace',
        surname: 'Hopper'
      }
    });
    expect(updated[3]?.username).toBe('admiral');

    const removed = usersReducer(updated, {
      type: 'REMOVE_USER',
      payload: { id: '4' }
    });
    expect(removed).toHaveLength(3);
  });

  it('exposes user CRUD operations through UserProvider and useUsers', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <UserProvider>{children}</UserProvider>
    );
    const { result } = renderHook(() => useUsers(), { wrapper });

    expect(result.current.users).toHaveLength(3);

    act(() => {
      result.current.addUser({
        username: 'curie',
        name: 'Marie',
        surname: 'Curie'
      });
    });
    expect(result.current.users).toHaveLength(4);
    const created = result.current.users[3];
    expect(created).toBeDefined();
    if (!created) {
      throw new Error('Expected created user');
    }

    act(() => {
      result.current.updateUser({ ...created, username: 'mariecurie' });
    });
    expect(result.current.users[3]?.username).toBe('mariecurie');

    act(() => {
      result.current.removeUser(created.id);
    });
    expect(result.current.users).toHaveLength(3);
  });

  it('throws when useUsers is called outside UserProvider', () => {
    expect(() => renderHook(() => useUsers())).toThrow(
      'useUsers must be used within a UserProvider'
    );
  });
});
