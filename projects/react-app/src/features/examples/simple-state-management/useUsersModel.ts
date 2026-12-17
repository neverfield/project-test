import { useCallback, useState } from 'react';

export interface User {
  id: string;
  username: string;
  name: string;
  surname: string;
}

let userIdCounter = 0;

function generateUserId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  userIdCounter += 1;
  return `user-${Date.now()}-${userIdCounter}`;
}

export function createInitialUsers(): User[] {
  return [
    {
      id: generateUserId(),
      username: 'rockets',
      name: 'Elon',
      surname: 'Musk'
    },
    {
      id: generateUserId(),
      username: 'investing',
      name: 'Nassim',
      surname: 'Taleb'
    },
    {
      id: generateUserId(),
      username: 'philosophy',
      name: 'Yuval',
      surname: 'Harari'
    }
  ];
}

export function useUsersModel(initialUsers?: User[]) {
  const [users, setUsers] = useState<User[]>(
    () => initialUsers ?? createInitialUsers()
  );

  const addUser = useCallback((user: Omit<User, 'id'>) => {
    setUsers((prev) => [...prev, { ...user, id: generateUserId() }]);
  }, []);

  const updateUser = useCallback((updated: User) => {
    setUsers((prev) =>
      prev.map((item) => (item.id === updated.id ? { ...updated } : item))
    );
  }, []);

  const removeUser = useCallback((id: string) => {
    setUsers((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    users,
    addUser,
    updateUser,
    removeUser
  };
}
