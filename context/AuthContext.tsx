
import React, { createContext, useContext, useState } from 'react';
import { User, UserRole, UserStatus } from '../types';
import { BRANCHES } from '../constants';

interface AuthContextType {
  user: User | null;
  login: (role: UserRole, id: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('slfs_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = (role: UserRole, id: string) => {
    // For prototype, Admin gets global, Lead/Employee gets first branch if not specified
    const newUser: User = {
      id,
      name: id === 'ADMIN' ? 'System Administrator' : (role === UserRole.LEAD ? 'Branch Manager' : 'Agent User'),
      email: `${id.toLowerCase()}@slfs-capital.com`,
      role,
      status: UserStatus.ACTIVE,
      branch: id === 'ADMIN' ? 'All' : BRANCHES[0]
    };
    setUser(newUser);
    localStorage.setItem('slfs_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('slfs_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
