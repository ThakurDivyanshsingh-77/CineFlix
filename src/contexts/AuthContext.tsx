import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/services/api";

interface User {
  id: string;
  name: string;
  email: string;
  favorites: string[];
  lastViewed?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  toggleFavorite: (movieId: string) => Promise<void>;
  setLastViewed: (movieId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);
const USER_STORAGE_KEY = "cineflix_user";
const TOKEN_STORAGE_KEY = "cineflix_token";

interface AuthResponse {
  token: string;
  user: User;
}

interface UserResponse {
  user: User;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const clearSession = useCallback(() => {
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }, []);

  const persistUser = useCallback((nextUser: User | null) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      return;
    }
    localStorage.removeItem(USER_STORAGE_KEY);
  }, []);

  const setSession = useCallback((nextUser: User, token: string) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    persistUser(nextUser);
  }, [persistUser]);

  const getToken = useCallback(() => {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    const token = getToken();

    if (storedUser) {
      if (!token) {
        clearSession();
        return;
      }
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        clearSession();
        return;
      }
    }

    if (!token) return;

    void apiRequest<UserResponse>("/api/auth/me", {}, token)
      .then((response) => {
        persistUser(response.user);
      })
      .catch(() => {
        clearSession();
      });
  }, [clearSession, getToken, persistUser]);

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      const response = await apiRequest<AuthResponse>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      setSession(response.user, response.token);
      return true;
    } catch {
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setSession(response.user, response.token);
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    clearSession();
  };

  const toggleFavorite = async (movieId: string) => {
    if (!user) return;
    const token = getToken();
    if (!token) {
      clearSession();
      return;
    }

    const previousUser = user;
    const optimisticFavorites = user.favorites.includes(movieId)
      ? user.favorites.filter((id) => id !== movieId)
      : [...user.favorites, movieId];
    persistUser({ ...user, favorites: optimisticFavorites });

    try {
      const response = await apiRequest<UserResponse>(
        `/api/users/me/favorites/${encodeURIComponent(movieId)}`,
        { method: "PATCH" },
        token
      );
      persistUser(response.user);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
        return;
      }
      persistUser(previousUser);
    }
  };

  const setLastViewed = async (movieId: string) => {
    if (!user) return;
    const token = getToken();
    if (!token) {
      clearSession();
      return;
    }

    const normalizedMovieId = movieId.trim();
    if (!normalizedMovieId) return;

    const previousUser = user;
    persistUser({ ...user, lastViewed: normalizedMovieId });

    try {
      const response = await apiRequest<UserResponse>(
        "/api/users/me/last-viewed",
        {
          method: "PATCH",
          body: JSON.stringify({ movieId: normalizedMovieId }),
        },
        token
      );
      persistUser(response.user);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
        return;
      }
      persistUser(previousUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, signup, logout, toggleFavorite, setLastViewed }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
