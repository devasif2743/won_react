import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState, UserRole } from '@/types/auth';
import { loginWeb } from '../api/api';

interface AuthContextType extends AuthState {
  login: (username: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });

  // 🔄 Restore user from localStorage on page load
  useEffect(() => {
    const storedUser = localStorage.getItem('user_details');
    const token = localStorage.getItem('access_token');

    if (storedUser && token) {
      setAuthState({
        user: JSON.parse(storedUser),
        isAuthenticated: true,
      });
    }
  }, []);

  const login = async (username: string, password: string, role: UserRole): Promise<boolean> => {
    try {
      const fcm_token = "sdkfsdkfdsf"; // Replace with actual token
      const payload = { username, password, fcm_token, role };
      const response = await loginWeb(payload);

      const { access_token, user, status } = response.data;

      if (status) {
        localStorage.setItem('access_token', access_token);
        localStorage.setItem('user_details', JSON.stringify(user));

        setAuthState({
          user,
          isAuthenticated: true,
        });

        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_details');

    setAuthState({
      user: null,
      isAuthenticated: false,
    });
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
