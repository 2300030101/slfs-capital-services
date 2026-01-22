
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, UserStatus } from '../types';
import { BRANCHES } from '../constants';

interface UserContextType {
  users: User[];
  addUser: (userData: Omit<User, 'id' | 'status'>) => void;
  toggleUserStatus: (id: string) => void;
  archiveUser: (id: string) => void;
  getUserById: (id: string) => User | undefined;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const INITIAL_USERS: User[] = [
  { id: 'U-101', name: 'System Admin', email: 'admin@slfs.com', role: UserRole.ADMIN, status: UserStatus.ACTIVE, branch: 'Mumbai Main' },
  { id: 'U-102', name: 'Manager Sarah', email: 'sarah.m@slfs.com', role: UserRole.LEAD, status: UserStatus.ACTIVE, branch: 'Bangalore Tech Park' },
  { id: 'U-103', name: 'Agent Rahul', email: 'rahul.k@slfs.com', role: UserRole.EMPLOYEE, status: UserStatus.ACTIVE, branch: 'Delhi Metro' },
  { id: 'U-104', name: 'Inactive Test', email: 'test@slfs.com', role: UserRole.EMPLOYEE, status: UserStatus.INACTIVE, branch: 'Pune Branch' },
];

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('slfs_managed_users');
    if (saved) {
      setUsers(JSON.parse(saved));
    } else {
      setUsers(INITIAL_USERS);
    }
  }, []);

  const saveUsers = (newUsers: User[]) => {
    setUsers(newUsers);
    localStorage.setItem('slfs_managed_users', JSON.stringify(newUsers));
  };

  const addUser = (userData: Omit<User, 'id' | 'status'>) => {
    const nextId = `U-${100 + users.length + 1}`;
    const newUser: User = {
      ...userData,
      id: nextId,
      status: UserStatus.ACTIVE,
      lastLogin: 'Never'
    };
    saveUsers([...users, newUser]);
  };

  const toggleUserStatus = (id: string) => {
    const updated = users.map(u => {
      if (u.id === id) {
        if (u.status === UserStatus.ARCHIVED) return u; // Cannot toggle archived
        return { 
          ...u, 
          status: u.status === UserStatus.ACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE 
        };
      }
      return u;
    });
    saveUsers(updated);
  };

  const archiveUser = (id: string) => {
    const updated = users.map(u => {
      if (u.id === id) {
        return { ...u, status: UserStatus.ARCHIVED };
      }
      return u;
    });
    saveUsers(updated);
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
