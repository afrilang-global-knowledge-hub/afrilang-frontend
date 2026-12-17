import axiosServices from "../utils/axios";
import type { AdminRole, ApiResponseEnvelope } from "./auth";

export type PredefinedAdminRoleLabel = "Super Admin" | "Admin / Content Manager";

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
  predefinedRole?: PredefinedAdminRoleLabel;
}

export type CreateAdminResponse = ApiResponseEnvelope<CreatedAdminRecord>;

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

/**
 * Create a new admin account.
 * Endpoint: POST /api/admin/admins
 */
export const createAdmin = async (
  payload: CreateAdminDTO,
): Promise<CreateAdminResponse> => {
  const { predefinedRole: _predefinedRole, ...requestBody } = payload;
  return await axiosServices.post<CreateAdminResponse>("/api/admin/admins", requestBody);
};

/**
 * Fetch admin accounts.
 * Endpoint: GET /api/admin/admins
 */
export const getAdmins = async (): Promise<GetAdminsResponse> => {
  return await axiosServices.get<GetAdminsResponse>("/api/admin/admins");
};
