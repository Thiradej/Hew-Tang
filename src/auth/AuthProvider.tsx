import { useEffect, useState, type ReactNode } from 'react';
import { api, onUnauthorized } from '../lib/api';
import type { User } from '../types';
import { AuthContext, type AuthStatus, type AuthStore } from './useAuth';

function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('checking');
  const [user, setUser] = useState<User | null>(null);

  const signIn = (u: User) => {
    setUser(u);
    setStatus('signedIn');
  };
  const signOut = () => {
    setUser(null);
    setStatus('signedOut');
  };

  // Is there already a valid session cookie?
  useEffect(() => {
    api.auth.me().then(
      (u) => {
        setUser(u);
        setStatus('signedIn');
      },
      () => setStatus('signedOut'),
    );
  }, []);

  // A data request came back 401: the session expired, go back to the login page
  useEffect(
    () =>
      onUnauthorized(() => {
        setUser(null);
        setStatus('signedOut');
      }),
    [],
  );

  const store: AuthStore = {
    status,
    user,
    login: async (email, password) => signIn(await api.auth.login(email, password)),
    register: async (email, password) => signIn(await api.auth.register(email, password)),
    logout: async () => {
      try {
        await api.auth.logout();
      } finally {
        signOut();
      }
    },
  };

  return <AuthContext.Provider value={store}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
