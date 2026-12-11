"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AdminUser,
  clearAccessTokenCookie,
  getAccessTokenCookie,
  setAccessTokenCookie,
} from "../api/auth";

const ADMIN_STORAGE_KEY = "afrilang_admin_user";

const PUBLIC_AUTH_ROUTES = [
  "/auth/login",
  "/auth/forgot-password",
  "/auth/reset-password",
];

interface AuthContextValue {
  admin: AdminUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  isLoading: boolean;
  login: (adminData: AdminUser, token: string, redirectTo?: string) => void;
  logout: (redirectTo?: string) => void;
  updateAdmin: (updates: Partial<AdminUser>) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const isPublicAuthRoute = (pathname: string): boolean => {
  return PUBLIC_AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
};

const readStoredAdmin = (): AdminUser | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminUser;
  } catch {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    return null;
  }
};

const writeStoredAdmin = (admin: AdminUser | null): void => {
  if (typeof window === "undefined") return;
  if (!admin) {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    return;
  }
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(admin));
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname() || "/home";

  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const isPublic = isPublicAuthRoute(pathname);

  const clearSessionState = useCallback(() => {
    clearAccessTokenCookie();
    writeStoredAdmin(null);
    setAccessToken(null);
    setAdmin(null);
  }, []);

  // Hydrate session on initial mount
  useEffect(() => {
    const token = getAccessTokenCookie() ?? null;
    const storedAdmin = readStoredAdmin();

    if (token && storedAdmin) {
      setAccessToken(token);
      setAdmin(storedAdmin);
    } else {
      clearSessionState();
    }

    setIsLoading(false);
  }, [clearSessionState]);

  // Guard protected routes vs public /auth/* routes
  useEffect(() => {
    if (isLoading) return;

    const hasSession = Boolean(accessToken && admin);

    if (!isPublic && !hasSession) {
      router.replace("/auth/login");
      return;
    }

    if (isPublic && hasSession) {
      router.replace("/home");
    }
  }, [isLoading, isPublic, accessToken, admin, router]);

  const login = useCallback(
    (adminData: AdminUser, token: string, redirectTo = "/home") => {
      setAccessTokenCookie(token);
      writeStoredAdmin(adminData);
      setAccessToken(token);
      setAdmin(adminData);
      router.push(redirectTo);
    },
    [router],
  );

  const logout = useCallback(
    (redirectTo = "/auth/login") => {
      clearSessionState();
      router.push(redirectTo);
    },
    [clearSessionState, router],
  );

  const updateAdmin = useCallback((updates: Partial<AdminUser>) => {
    setAdmin((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updates };
      writeStoredAdmin(next);
      return next;
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      admin,
      accessToken,
      isAuthenticated: Boolean(accessToken && admin),
      isSuperAdmin: admin?.role === "super_admin",
      isLoading,
      login,
      logout,
      updateAdmin,
    }),
    [admin, accessToken, isLoading, login, logout, updateAdmin],
  );

  // if (isLoading) {
  //   return (
  //     <div className="flex min-h-screen w-full items-center justify-center bg-white">
  //       <div className="flex flex-col items-center gap-3">
  //         <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#4F3480] border-t-transparent" />
  //         <p className="font-inter text-xs font-medium text-[#6B7280]">Loading...</p>
  //       </div>
  //     </div>
  //   );
  // }

  if (!isPublic && (!accessToken || !admin)) {
    return null;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};
