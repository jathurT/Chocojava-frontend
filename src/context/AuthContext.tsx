import { createContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import type { UserInfo, LoginRequest, RegisterRequest } from '@/types/auth.types';
import * as authApi from '@/api/auth.api';
import {
  setAccessToken,
  setRefreshToken,
  setTokenExpiry,
  getRefreshToken,
  clearAllTokens,
} from '@/lib/token';

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleRefresh = useCallback((expiresIn: number) => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    // Refresh 60 seconds before expiry
    const refreshDelay = Math.max((expiresIn - 60) * 1000, 5000);
    refreshTimerRef.current = setTimeout(async () => {
      const rt = getRefreshToken();
      if (!rt) return;
      try {
        const result = await authApi.refreshToken(rt);
        const data = result.data;
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setTokenExpiry(data.expiresIn);
        scheduleRefresh(data.expiresIn);
      } catch {
        clearAllTokens();
        setUser(null);
      }
    }, refreshDelay);
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const result = await authApi.login(data);
    const authData = result.data;
    setAccessToken(authData.accessToken);
    setRefreshToken(authData.refreshToken);
    setTokenExpiry(authData.expiresIn);
    scheduleRefresh(authData.expiresIn);

    const userResult = await authApi.getUserInfo();
    setUser(userResult.data);
  }, [scheduleRefresh]);

  const register = useCallback(async (data: RegisterRequest) => {
    await authApi.register(data);
    // Auto-login after registration
    await login({ username: data.username, password: data.password });
  }, [login]);

  const refreshUser = useCallback(async () => {
    const userResult = await authApi.getUserInfo();
    setUser(userResult.data);
  }, []);

  const logout = useCallback(async () => {
    const rt = getRefreshToken();
    if (rt) {
      try {
        await authApi.logout(rt);
      } catch {
        // Ignore logout errors
      }
    }
    clearAllTokens();
    setUser(null);
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
  }, []);

  // Try to restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const rt = getRefreshToken();
      if (!rt) {
        setIsLoading(false);
        return;
      }
      try {
        const result = await authApi.refreshToken(rt);
        const data = result.data;
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setTokenExpiry(data.expiresIn);
        scheduleRefresh(data.expiresIn);

        const userResult = await authApi.getUserInfo();
        setUser(userResult.data);
      } catch {
        clearAllTokens();
      } finally {
        setIsLoading(false);
      }
    };
    restoreSession();
    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, [scheduleRefresh]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
