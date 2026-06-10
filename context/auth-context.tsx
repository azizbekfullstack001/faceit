import { getTokenForUser } from '@/lib/dev-token';
import {
    auth,
    getUserProfile,
    loginUser,
    logoutUser,
    registerUser,
    setUserOnline,
} from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  online?: boolean;
}

interface AuthState {
  user: AppUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Firebase auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await getUserProfile(firebaseUser.uid);
        const token = getTokenForUser(firebaseUser.uid);

        const appUser: AppUser = {
          id: firebaseUser.uid,
          name: profile?.name ?? firebaseUser.displayName ?? 'User',
          email: firebaseUser.email ?? '',
          image: profile?.image ?? firebaseUser.photoURL ?? undefined,
          online: true,
        };

        setAuthState({
          user: appUser,
          token,
          isAuthenticated: true,
          isLoading: false,
        });

        // Online status
        setUserOnline(firebaseUser.uid, true).catch(console.warn);
      } else {
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    await registerUser(name, email, password);
    // onAuthStateChanged avtomatik state yangilaydi
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await loginUser(email, password);
    // onAuthStateChanged avtomatik state yangilaydi
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    // onAuthStateChanged avtomatik state yangilaydi
  }, []);

  return (
    <AuthContext.Provider value={{ ...authState, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
