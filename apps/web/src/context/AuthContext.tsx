import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import {
  ApiError,
  AuthUser,
  LoginInput,
  RegisterInput,
  authApi,
  clearStoredToken,
  getStoredToken,
  setStoredToken
} from "../services/api";

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  authError: string;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
  clearAuthError: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [authError, setAuthError] = useState("");

  const clearSession = useCallback(() => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadCurrentUser() {
      if (!token) {
        setIsInitializing(false);
        return;
      }

      try {
        const response = await authApi.me();

        if (isMounted) {
          setUser(response.user);
        }
      } catch {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    loadCurrentUser();

    return () => {
      isMounted = false;
    };
  }, [clearSession, token]);

  const login = useCallback(async (input: LoginInput) => {
    setAuthError("");

    try {
      const response = await authApi.login(input);
      setStoredToken(response.token);
      setToken(response.token);
      setUser(response.user);
    } catch (error) {
      setAuthError(getAuthErrorMessage(error));
      throw error;
    }
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    setAuthError("");

    try {
      const response = await authApi.register(input);
      setStoredToken(response.token);
      setToken(response.token);
      setUser(response.user);
    } catch (error) {
      setAuthError(getAuthErrorMessage(error));
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    setAuthError("");
    clearSession();
  }, [clearSession]);

  const clearAuthError = useCallback(() => {
    setAuthError("");
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isInitializing,
    authError,
    login,
    register,
    logout,
    clearAuthError
  }), [authError, clearAuthError, isInitializing, login, logout, register, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function getAuthErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    return error.message;
  }

  return "Unable to reach AccessMap. Please try again.";
}
