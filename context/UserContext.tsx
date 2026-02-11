import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, UserStatus } from '../types';
import { supabase } from '../src/supabase';
import { useAuth } from './AuthContext';

interface UserContextType {
  users: User[];
  addUser: (userData: Omit<User, 'id' | 'status'>) => Promise<void>;
  toggleUserStatus: (id: string) => Promise<void>;
  archiveUser: (id: string) => Promise<void>;
  getUserById: (id: string) => User | undefined;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      let query = supabase.from('profiles').select('*');

      if (currentUser?.role === UserRole.LEAD) {
        query = query.eq('branch_id', currentUser.branch);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const mappedUsers: User[] = data.map(u => ({
          id: u.id,
          name: u.full_name,
          email: u.email || '',
          role: u.role as UserRole,
          status: u.status as UserStatus,
          branch: u.branch_id,
          lastLogin: u.last_login ? new Date(u.last_login).toLocaleString() : 'Never'
        }));
        setUsers(mappedUsers);
      }
    } catch (err) {
      console.error('Error fetching profiles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.role === UserRole.ADMIN || currentUser?.role === UserRole.LEAD) {
      fetchUsers();
    } else if (currentUser) {
      // Non-admins only see themselves
      setUsers(currentUser ? [currentUser] : []);
      setLoading(false);
    } else {
      setUsers([]);
      setLoading(false);
    }
  }, [currentUser]);

  const addUser = async (userData: Omit<User, 'id' | 'status'>) => {
    // Note: Creating actual Auth users requires Supabase Admin API or signUp
    // For this context, we will point the user to use Supabase Dashboard for auth creation
    // but we can try to insert into profiles if the UID were known.
    alert('User creation requires creating a record in Supabase Auth first. Please use the Supabase Dashboard or implement a signUp flow.');
  };

  const toggleUserStatus = async (id: string) => {
    try {
      const userToToggle = users.find(u => u.id === id);
      if (!userToToggle || userToToggle.status === UserStatus.ARCHIVED) return;

      const newStatus = userToToggle.status === UserStatus.ACTIVE ? UserStatus.INACTIVE : UserStatus.ACTIVE;

      const { error } = await supabase
        .from('profiles')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;
      await fetchUsers();
    } catch (err) {
      console.error('Error toggling user status:', err);
    }
  };

  const archiveUser = async (id: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: UserStatus.ARCHIVED })
        .eq('id', id);

      if (error) throw error;
      await fetchUsers();
    } catch (err) {
      console.error('Error archiving user:', err);
    }
  };

  const getUserById = (id: string) => users.find(u => u.id === id);

  return (
    <UserContext.Provider value={{ users, addUser, toggleUserStatus, archiveUser, getUserById, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUsers must be used within a UserProvider');
  return context;
};
