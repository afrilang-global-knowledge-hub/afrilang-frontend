import Cookies from "js-cookie";
import axiosServices, { ACCESS_TOKEN_COOKIE } from "../utils/axios";

export interface ApiResponseEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface AdminRoleObject {
  id: string;
  key: string;
  name: string;
}

export type AdminRole = "super_admin" | "admin" | AdminRoleObject | string;

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  profilePicture: string | null;
  passwordChangedAt: string | null;
  lastLoginAt: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLoginDTO {
  email: string;
  password: string;
}

export interface AdminLoginData {
  accessToken: string;
  admin: AdminUser;
}

export type AdminLoginResponse = ApiResponseEnvelope<AdminLoginData>;

export interface AdminForgotPasswordDTO {
  email: string;
}

export interface AdminForgotPasswordData {
  message: string;
}

export type AdminForgotPasswordResponse = ApiResponseEnvelope<AdminForgotPasswordData>;

export interface AdminResetPasswordDTO {
  token: string;
  newPassword: string;
}

export interface AdminResetPasswordData {
  message: string;
}

export type AdminResetPasswordResponse = ApiResponseEnvelope<AdminResetPasswordData>;

export const setAccessTokenCookie = (token: string): void => {
  Cookies.set(ACCESS_TOKEN_COOKIE, token, {
    expires: 1,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });
};

export const getAccessTokenCookie = (): string | undefined => {
  return Cookies.get(ACCESS_TOKEN_COOKIE);
};

export const clearAccessTokenCookie = (): void => {
  Cookies.remove(ACCESS_TOKEN_COOKIE, { path: "/" });
};

/**
 * Authenticate an admin account and persist the returned access token.
 * Endpoint: POST /api/admin/auth/login
 */
export const adminLogin = async (payload: AdminLoginDTO): Promise<AdminLoginResponse> => {
  const response = await axiosServices.post<AdminLoginResponse>(
    "/api/admin/auth/login",
    payload,
  );

  if (response.success && response.data?.accessToken) {
    setAccessTokenCookie(response.data.accessToken);
  }

  return response;
};

/**
 * Request a password reset link for an admin email address.
 * Endpoint: POST /api/admin/auth/forgot-password
 */
export const adminForgotPassword = async (
  payload: AdminForgotPasswordDTO,
): Promise<AdminForgotPasswordResponse> => {
  return await axiosServices.post<AdminForgotPasswordResponse>(
    "/api/admin/auth/forgot-password",
    payload,
  );
};

/**
 * Reset an admin password using the emailed token and newPassword.
 * Endpoint: POST /api/admin/auth/reset-password
 */
export const adminResetPassword = async (
  payload: AdminResetPasswordDTO,
): Promise<AdminResetPasswordResponse> => {
  return await axiosServices.post<AdminResetPasswordResponse>(
    "/api/admin/auth/reset-password",
    payload,
  );
};

export const adminLogout = (): void => {
  clearAccessTokenCookie();
};
