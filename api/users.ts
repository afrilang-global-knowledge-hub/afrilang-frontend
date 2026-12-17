import axiosServices from "../utils/axios";
import type { ApiResponseEnvelope } from "./auth";

export interface UserStatsData {
  totalUsers: number;
  registeredUsers: number;
  guestUsers: number;
  activeLearners: number;
  suspendedUsers: number;
  inactiveUsers: number;
}

export type GetUserStatsResponse = ApiResponseEnvelope<UserStatsData>;

export type ApiUserAccountType = "GUEST" | "REGISTERED" | string;
export type ApiUserAccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED" | string;

export interface AdminUserRecord {
  id: string;
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  accountType: ApiUserAccountType;
  joinedAt: string;
  coursesCount: number;
  progress: number;
  status: ApiUserAccountStatus;
  suspendedAt: string | null;
  deletedAt: string | null;
}

export interface UsersPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface GetUsersResponse extends ApiResponseEnvelope<AdminUserRecord[]> {
  meta?: UsersPaginationMeta;
}

/**
 * Fetch user management statistics.
 * Endpoint: GET /api/admin/users/stats
 */
export const getUserStats = async (): Promise<GetUserStatsResponse> => {
  return await axiosServices.get<GetUserStatsResponse>("/api/admin/users/stats");
};

/**
 * Fetch paginated users with optional search query.
 * Endpoint: GET /api/admin/users/
 */
export const getUsers = async (
  params: GetUsersParams = {},
): Promise<GetUsersResponse> => {
  const { page = 1, limit = 40, search = "" } = params;
  return await axiosServices.get<GetUsersResponse>("/api/admin/users/", {
    params: {
      page,
      limit,
      search,
    },
  });
};
