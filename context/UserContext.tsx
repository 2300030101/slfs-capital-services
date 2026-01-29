import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, UserStatus } from '../types';

interface UserContextType {
  users: User[];
  addUser: (userData: Omit<User, 'id' | 'status'>) => Promise<void>;
  toggleUserStatus: (id: string) => Promise<void>;
  archiveUser: (id: string) => Promise<void>;
  getUserById: (id: string) => User | undefined;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const savedUsers = localStorage.getItem('slfs_users');
    return savedUsers ? JSON.parse(savedUsers) : [
      {
        id: "ADMIN",
        name: "System Administrator",
        email: "admin@slfs-capital.com",
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        branch: "All",
        lastLogin: 'Never'
      },
      {
        id: "U-101",
        name: "Branch Manager",
        email: "manager@slfs-capital.com",
        role: UserRole.LEAD,
        status: UserStatus.ACTIVE,
        branch: "Kurnool",
        lastLogin: 'Never'
      },
      {
        id: "U-102",
        name: "Agent User",
        email: "agent@slfs-capital.com",
        role: UserRole.EMPLOYEE,
        status: UserStatus.ACTIVE,
        branch: "Kurnool",
        lastLogin: 'Never'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('slfs_users', JSON.stringify(users));
  }, [users]);

  // Removed fetchUsers as we now use local state

  const addUser = async (userData: Omit<User, 'id' | 'status'>) => {
    const nextId = `U-${100 + users.length + 1}`;
    const newUser: User = {
      ...userData,
      id: nextId,
      status: UserStatus.ACTIVE,
      lastLogin: 'Never'
    };

    setUsers(prev => [...prev, newUser]);
  };

  const toggleUserStatus = async (id: string) => {
    setUsers(prev => prev.map(user => {
      if (user.id === id && user.status !== UserStatus.ARCHIVED) {
        return {
          ...user,
          status: user.status === UserStatus.ACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE
        };
      }
      return user;
    }));
  };

  const archiveUser = async (id: string) => {
    setUsers(prev => prev.map(user =>
      user.id === id
        ? { ...user, status: UserStatus.ARCHIVED }
        : user
    ));
  };

  const getUserById = (id: string) => users.find(u => u.id === id);

  return (
    <UserContext.Provider value={{ users, addUser, toggleUserStatus, archiveUser, getUserById }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUsers must be used within a UserProvider');
  return context;
};
