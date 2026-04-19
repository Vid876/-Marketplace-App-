import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthAPI, TOKEN_KEY } from '../services/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profilePhoto?: string;
  city?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (body: { name: string; email: string; password: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const hydrate = async (): Promise<void> => {
    try {
      const saved = await AsyncStorage.getItem(TOKEN_KEY);
      if (saved) {
        setToken(saved);
        const { user: me } = await AuthAPI.me();
        setUser({
          id: String(me._id ?? me.id),
          name: me.name,
          email: me.email,
          phone: me.phone,
          profilePhoto: me.profilePhoto,
          city: me.city,
        });
      }
    } catch {
      await AsyncStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void hydrate();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    const data = await AuthAPI.login({ email, password });
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const register = async (body: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<void> => {
    const data = await AuthAPI.register(body);
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const logout = async (): Promise<void> => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  const refresh = async (): Promise<void> => {
    const { user: me } = await AuthAPI.me();
    setUser({
      id: String(me._id ?? me.id),
      name: me.name,
      email: me.email,
      phone: me.phone,
      profilePhoto: me.profilePhoto,
      city: me.city,
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
