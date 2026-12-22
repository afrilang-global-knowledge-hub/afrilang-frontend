import axiosServices from "../utils/axios";
import type { ApiResponseEnvelope } from "./auth";

export type CourseDifficultyEnum = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type CourseStatusEnum = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface LanguageRecord {
  id: string;
  name: string;
  code: string;
  nativeName: string | null;
  description: string | null;
  icon: string | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export type GetLanguagesResponse = ApiResponseEnvelope<LanguageRecord[]> & {
  meta?: PaginationMeta;
};

export interface CreateCourseDTO {
  languageId: string;
  title: string;
  description: string;
  coverImage?: string;
  thumbnail?: string;
  learningObjectives?: string[];
  targetAudience?: string;
  estimatedDurationWeeks?: number;
  displayOrder?: number;
  difficulty: CourseDifficultyEnum;
  status: CourseStatusEnum;
}

export interface UpdateCourseDTO {
  languageId?: string;
  title?: string;
  description?: string;
  coverImage?: string;
  thumbnail?: string;
  learningObjectives?: string[];
  targetAudience?: string;
  estimatedDurationWeeks?: number;
  displayOrder?: number;
  difficulty?: CourseDifficultyEnum;
  status?: CourseStatusEnum;
}

export interface CourseLanguageSummary {
  id?: string;
  name?: string;
  code?: string;
}

export interface CourseRecord {
  id: string;
  languageId: string;
  language?: CourseLanguageSummary | string | null;
  code?: string;
  title: string;
  description: string;
  coverImage?: string | null;
  thumbnail?: string | null;
  learningObjectives?: string[];
  targetAudience?: string | null;
  estimatedDurationWeeks?: number | null;
  levelsCount?: number;
  learnersCount?: number | string;
  accessType?: string | null;
  displayOrder?: number;
  difficulty: CourseDifficultyEnum | string;
  status: CourseStatusEnum | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetCoursesParams {
  page?: number;
  limit?: number;
  status?: CourseStatusEnum;
  search?: string;
  languageId?: string;
}

export type GetCoursesResponse = ApiResponseEnvelope<CourseRecord[]> & {
  meta?: PaginationMeta;
};

export type CreateCourseResponse = ApiResponseEnvelope<CourseRecord>;
export type UpdateCourseResponse = ApiResponseEnvelope<CourseRecord>;

/**
 * Fetch available languages.
 * Endpoint: GET /api/admin/languages
 */
export const getLanguages = async (params?: {
  page?: number;
  limit?: number;
}): Promise<GetLanguagesResponse> => {
  return await axiosServices.get<GetLanguagesResponse>("/api/admin/languages", {
    params,
  });
};

/**
 * Fetch all courses.
 * Endpoint: GET /api/admin/courses
 */
export const getCourses = async (
  params?: GetCoursesParams,
): Promise<GetCoursesResponse> => {
  return await axiosServices.get<GetCoursesResponse>("/api/admin/courses", {
    params,
  });
};

/**
 * Create a new course.
 * Endpoint: POST /api/admin/courses
 */
export const createCourse = async (
  payload: CreateCourseDTO,
): Promise<CreateCourseResponse> => {
  return await axiosServices.post<CreateCourseResponse>("/api/admin/courses", payload);
};

/**
 * Update an existing course (including status transitions).
 * Endpoint: PATCH /api/admin/courses/:id
 */
export const updateCourse = async (
  id: string,
  payload: UpdateCourseDTO,
): Promise<UpdateCourseResponse> => {
  return await axiosServices.patch<UpdateCourseResponse>(
    `/api/admin/courses/${id}`,
    payload,
  );
};
