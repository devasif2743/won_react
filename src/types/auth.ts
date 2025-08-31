export type UserRole = 'Admin' | 'Staff';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}