import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import * as authApi from "@/api/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { TOKEN_STORAGE_KEY } from "@/utils/constants";

const AuthContext = createContext(null);

function FullPageAuthSkeleton() {
  return (
    <div
      className="flex min-h-screen flex-col bg-background text-foreground"
      role="status"
      aria-label="Loading session"
    >
      <div className="flex h-14 items-center justify-between border-b px-4 md:px-6">
        <Skeleton className="h-6 w-36" />
        <div className="flex items-center gap-3">
          <Skeleton className="hidden h-5 w-40 sm:block" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 p-4 md:p-6">
        <div className="hidden w-64 shrink-0 space-y-3 md:block">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-3/4" />
        </div>
        <div className="flex-1 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </div>
    </div>
  );
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return;
    }

    let cancelled = false;
    authApi
      .getMe()
      .then((me) => {
        if (!cancelled) {
          setUser(me);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (!cancelled) {
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password });
    localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token);
    try {
      const me = await authApi.getMe();
      setUser(me);
      return me;
    } catch (error) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
      throw error;
    }
  }, []);

  const signup = useCallback(
    async ({ email, password }) => {
      await authApi.signup({ email, password });
      return login({ email, password });
    },
    [login],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      signup,
      logout,
    }),
    [user, loading, login, signup, logout],
  );

  if (loading) {
    return <FullPageAuthSkeleton />;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
