import axiosServices from "../utils/axios";
import type { AdminRole, ApiResponseEnvelope } from "./auth";

export type AdminRoleKey = "super_admin" | "content_manager" | "read_only";
export type PredefinedAdminRoleLabel =
  "Super Admin" | "Admin / Content Manager" | "Read Only";

export interface CreatedAdminRecord {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  passwordChangedAt: string | null;
  lastLoginAt: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdminDTO {
  fullName: string;
  email: string;
  password: string;
  role: AdminRoleKey;
}

export type CreateAdminResponse = ApiResponseEnvelope<CreatedAdminRecord>;

export interface UpdateAdminStatusDTO {
  isActive: boolean;
}

export type UpdateAdminStatusResponse = ApiResponseEnvelope<CreatedAdminRecord>;

export interface AdminsPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export type GetAdminsResponse = ApiResponseEnvelope<CreatedAdminRecord[]> & {
  meta?: AdminsPaginationMeta;
};

export interface PermissionMatrix {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
}

export interface AdminRoleRecord {
  id: string;
  key: AdminRoleKey | string;
  name: string;
  description: string;
  locked: boolean;
  adminCount: number;
  permissions: Record<string, PermissionMatrix>;
}

export type GetAdminRolesResponse = ApiResponseEnvelope<AdminRoleRecord[]>;

/**
 * Create a new admin account.
 * Endpoint: POST /api/admin/admins
 */
export const createAdmin = async (
  payload: CreateAdminDTO,
): Promise<CreateAdminResponse> => {
  return await axiosServices.post<CreateAdminResponse>("/api/admin/admins", payload);
};

/**
 * Fetch admin accounts.
 * Endpoint: GET /api/admin/admins
 */
export const getAdmins = async (): Promise<GetAdminsResponse> => {
  return await axiosServices.get<GetAdminsResponse>("/api/admin/admins");
};

/**
 * Activate or deactivate an admin account.
 * Endpoint: PATCH /api/admin/admins/:id/status
 */
export const updateAdminStatus = async (
  id: string,
  payload: UpdateAdminStatusDTO,
): Promise<UpdateAdminStatusResponse> => {
  return await axiosServices.patch<UpdateAdminStatusResponse>(
    `/api/admin/admins/${id}/status`,
    payload,
  );
};

/**
 * Fetch admin roles and counts.
 * Endpoint: GET /api/admin/roles
 */
export const getAdminRoles = async (): Promise<GetAdminRolesResponse> => {
  return await axiosServices.get<GetAdminRolesResponse>("/api/admin/roles");
};
