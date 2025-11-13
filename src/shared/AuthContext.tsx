import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as SecureStore from "expo-secure-store";
import { Login, Logout } from "../backend/auth/auth";
import { api } from "../backend/backendValue";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

type AuthContextValue = {
  isAuthenticated: boolean;
  loading: boolean;
  user: any | null;
  login: (opts: {
    email?: string;
    username?: string;
    password: string;
  }) => Promise<{ ok: boolean; msg?: string }>;
  logout: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any | null>(null);

  const getAccessToken = async () => {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  };

  // On app start, read token from SecureStore
  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
        if (token) {
          api.defaults.headers.common.Authorization = `Bearer ${token}`;
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (e) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login: AuthContextValue["login"] = async (opts) => {
    console.log("here");
    try {
      const res = await Login(opts);
      if (res.status === 200 && res.hasAccessToken) {
        setIsAuthenticated(true);
        setUser(res.id ?? null);
        return { ok: true };
      }
      return { ok: false, msg: res.message || "Login failed" };
    } catch (e: any) {
      return { ok: false, msg: e?.message || "Login error" };
    }
  };

  const logout = async () => {
    try {
      await Logout();
      await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
      delete api.defaults.headers.common.Authorization;
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const value = useMemo(
    () => ({ isAuthenticated, loading, user, login, logout, getAccessToken }),
    [isAuthenticated, loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
