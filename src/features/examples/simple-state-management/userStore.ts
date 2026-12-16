import { createContext, useContext } from 'react';

export interface User {
  id: string;
  username: string;
  name: string;
  surname: string;
}

export type NewUserInput = Omit<User, 'id'>;

let fallbackCounter = 0;

export function generateUserId(): string {
  if (typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `user-${String(Date.now())}-${String(fallbackCounter)}`;
}

export const INITIAL_USERS: ReadonlyArray<User> = [
  { id: '1', username: 'rockets', name: 'Elon', surname: 'Musk' },
  { id: '2', username: 'investing', name: 'Nassim', surname: 'Taleb' },
  { id: '3', username: 'philosophy', name: 'Yuval', surname: 'Harari' }
];

export type UserAction =
  | { type: 'ADD_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'REMOVE_USER'; payload: { id: string } };

export function usersReducer(state: User[], action: UserAction): User[] {
  switch (action.type) {
    case 'ADD_USER':
      return [...state, action.payload];
    case 'UPDATE_USER':
      return state.map((user) =>
        user.id === action.payload.id ? action.payload : user
      );
    case 'REMOVE_USER':
      return state.filter((user) => user.id !== action.payload.id);
    default: {
      const exhaustiveCheck: never = action;
      throw new Error(`Unhandled user action: ${String(exhaustiveCheck)}`);
    }
  }
}

export interface UserContextValue {
  users: ReadonlyArray<User>;
  addUser: (user: NewUserInput) => void;
  updateUser: (user: User) => void;
  removeUser: (id: string) => void;
}

export const UserContext = createContext<UserContextValue | null>(null);

export function useUsers(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return ctx;
}
