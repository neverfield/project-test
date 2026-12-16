import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import {
  generateUserId,
  INITIAL_USERS,
  UserContext,
  usersReducer,
  type NewUserInput,
  type User,
  type UserContextValue
} from './userStore';

export interface UserProviderProps {
  children: ReactNode;
  initialUsers?: ReadonlyArray<User>;
}

export function UserProvider({
  children,
  initialUsers = INITIAL_USERS
}: UserProviderProps) {
  const [users, dispatch] = useReducer(usersReducer, [...initialUsers]);

  const addUser = useCallback((input: NewUserInput) => {
    dispatch({
      type: 'ADD_USER',
      payload: {
        ...input,
        id: generateUserId()
      }
    });
  }, []);

  const updateUser = useCallback((user: User) => {
    dispatch({
      type: 'UPDATE_USER',
      payload: user
    });
  }, []);

  const removeUser = useCallback((id: string) => {
    dispatch({
      type: 'REMOVE_USER',
      payload: { id }
    });
  }, []);

  const value = useMemo<UserContextValue>(
    () => ({
      users,
      addUser,
      updateUser,
      removeUser
    }),
    [users, addUser, updateUser, removeUser]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
