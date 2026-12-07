import { createContext, useContext } from 'react';
import type { User } from '../types';

export type AuthStatus = 'checking' | 'signedIn' | 'signedOut';

// login/register throw on failure so the form can show why
export interface AuthStore {
  status: AuthStatus;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthStore | null>(null);

export function useAuth(): AuthStore {
  const store = useContext(AuthContext);
  if (!store) throw new Error('useAuth must be used inside <AuthProvider>');
  return store;
}
