import axiosServices from "../utils/axios";
import type { ApiResponseEnvelope } from "./auth";
import type { PaginationMeta } from "./course";

export type ChapterStatusEnum = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type UnitContentType = "LESSON" | "REVIEW";
export type UnitStatusEnum = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type LearningContentStatusEnum = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface ChapterRecord {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  passingPercentage: number;
  gemTitle: string | null;
  gemText: string | null;
  gemExampleLabel: string | null;
  gemPhrase: string | null;
  gemTranslation: string | null;
  gemAudioUrl: string | null;
  displayOrder: number;
  status: ChapterStatusEnum | string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateChapterDTO {
  title: string;
  description?: string;
  coverImage?: string | null;
  passingPercentage?: number;
  gemTitle?: string | null;
  gemText?: string | null;
  gemExampleLabel?: string | null;
  gemPhrase?: string | null;
  gemTranslation?: string | null;
  gemAudioUrl?: string | null;
  displayOrder?: number;
  status?: ChapterStatusEnum;
}

export type UpdateChapterDTO = Partial<CreateChapterDTO>;

export interface GetChaptersParams {
  page?: number;
  limit?: number;
  status?: ChapterStatusEnum;
  search?: string;
}

export interface GetChapterUnitsParams {
  page?: number;
  limit?: number;
  status?: UnitStatusEnum;
  unitType?: UnitContentType;
  search?: string;
}

export interface GetUnitLearningContentParams {
  page?: number;
  limit?: number;
  status?: LearningContentStatusEnum;
  search?: string;
}

export interface ChapterUnitRecord {
  id: string;
  chapterId: string;
  title: string;
  description: string | null;
  coverImage: string | null;
  instructions?: string | null;
  estimatedDuration: number;
  unitType: UnitContentType | string;
  guideTitle?: string | null;
  guideText?: string | null;
  guidePhrase?: string | null;
  guidePronunciation?: string | null;
  guideAudioUrl?: string | null;
  learnTitle?: string | null;
  learnText?: string | null;
  status: UnitStatusEnum | string;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateChapterUnitDTO {
  title: string;
  description: string;
  coverImage?: string;
  estimatedDuration: number;
  unitType: UnitContentType;
  status: UnitStatusEnum;
  displayOrder: number;
}

export interface UpdateUnitDTO {
  title?: string;
  description?: string | null;
  coverImage?: string | null;
  instructions?: string | null;
  estimatedDuration?: number;
  unitType?: UnitContentType;
  guideTitle?: string | null;
  guideText?: string | null;
  guidePhrase?: string | null;
  guidePronunciation?: string | null;
  guideAudioUrl?: string | null;
  learnTitle?: string | null;
  learnText?: string | null;
  status?: UnitStatusEnum;
  displayOrder?: number;
}

export interface LearningContentRecord {
  id: string;
  unitId: string;
  text: string;
  translation: string | null;
  description: string | null;
  audioUrl: string | null;
  status: LearningContentStatusEnum | string;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateLearningContentDTO {
  text: string;
  translation?: string;
  description?: string;
  audioUrl?: string;
  status?: LearningContentStatusEnum;
  displayOrder?: number;
}

export interface UpdateLearningContentDTO {
  text?: string;
  translation?: string | null;
  description?: string | null;
  audioUrl?: string | null;
  status?: LearningContentStatusEnum;
  displayOrder?: number;
}

export type GetChaptersResponse = ApiResponseEnvelope<ChapterRecord[]> & {
  meta?: PaginationMeta;
};

export type GetChapterUnitsResponse = ApiResponseEnvelope<ChapterUnitRecord[]> & {
  meta?: PaginationMeta;
};

export type GetUnitLearningContentResponse = ApiResponseEnvelope<
  LearningContentRecord[]
> & {
  meta?: PaginationMeta;
};

export type CreateChapterResponse = ApiResponseEnvelope<ChapterRecord>;
export type UpdateChapterResponse = ApiResponseEnvelope<ChapterRecord>;
export type DeleteChapterResponse = ApiResponseEnvelope<{ id: string } | null>;
export type CreateChapterUnitResponse = ApiResponseEnvelope<ChapterUnitRecord>;
export type UpdateUnitResponse = ApiResponseEnvelope<ChapterUnitRecord>;
export type CreateLearningContentResponse = ApiResponseEnvelope<LearningContentRecord>;
export type UpdateLearningContentResponse = ApiResponseEnvelope<LearningContentRecord>;

/**
 * Fetch chapters (levels) for a course.
 * Endpoint: GET /api/admin/courses/:courseId/chapters
 */
export const getChapters = async (
  courseId: string,
  params?: GetChaptersParams,
): Promise<GetChaptersResponse> => {
  return await axiosServices.get<GetChaptersResponse>(
    `/api/admin/courses/${courseId}/chapters`,
    { params },
  );
};

/**
 * Fetch units for a chapter (level).
 * Endpoint: GET /api/admin/chapters/:chapterId/units
 */
export const getChapterUnits = async (
  chapterId: string,
  params?: GetChapterUnitsParams,
): Promise<GetChapterUnitsResponse> => {
  return await axiosServices.get<GetChapterUnitsResponse>(
    `/api/admin/chapters/${chapterId}/units`,
    { params },
  );
};

/**
 * Create a new chapter (level) under a course.
 * Endpoint: POST /api/admin/courses/:courseId/chapters
 */
export const createChapter = async (
  courseId: string,
  payload: CreateChapterDTO,
): Promise<CreateChapterResponse> => {
  return await axiosServices.post<CreateChapterResponse>(
    `/api/admin/courses/${courseId}/chapters`,
    payload,
  );
};

/**
 * Update an existing chapter (level).
 * Endpoint: PATCH /api/admin/chapters/:id
 */
export const updateChapter = async (
  id: string,
  payload: UpdateChapterDTO,
): Promise<UpdateChapterResponse> => {
  return await axiosServices.patch<UpdateChapterResponse>(
    `/api/admin/chapters/${id}`,
    payload,
  );
};

/**
 * Delete an existing chapter (level).
 * Endpoint: DELETE /api/admin/chapters/:id
 */
export const deleteChapter = async (id: string): Promise<DeleteChapterResponse> => {
  return await axiosServices.delete<DeleteChapterResponse>(`/api/admin/chapters/${id}`);
};

/**
 * Create a new unit under a chapter (level).
 * Endpoint: POST /api/admin/chapters/:chapterId/units
 */
export const createChapterUnit = async (
  chapterId: string,
  payload: CreateChapterUnitDTO,
): Promise<CreateChapterUnitResponse> => {
  return await axiosServices.post<CreateChapterUnitResponse>(
    `/api/admin/chapters/${chapterId}/units`,
    payload,
  );
};

/**
 * Update an existing unit (e.g., publish/unpublish status).
 * Endpoint: PATCH /api/admin/units/:id
 */
export const updateUnit = async (
  id: string,
  payload: UpdateUnitDTO,
): Promise<UpdateUnitResponse> => {
  return await axiosServices.patch<UpdateUnitResponse>(`/api/admin/units/${id}`, payload);
};

/**
 * Fetch learning content items for a unit.
 * Endpoint: GET /api/admin/units/:unitId/contents
 */
export const getUnitLearningContent = async (
  unitId: string,
  params?: GetUnitLearningContentParams,
): Promise<GetUnitLearningContentResponse> => {
  return await axiosServices.get<GetUnitLearningContentResponse>(
    `/api/admin/units/${unitId}/contents`,
    { params },
  );
};

/**
 * Create learning content for a unit.
 * Endpoint: POST /api/admin/units/:unitId/contents
 */
export const createUnitLearningContent = async (
  unitId: string,
  payload: CreateLearningContentDTO,
): Promise<CreateLearningContentResponse> => {
  return await axiosServices.post<CreateLearningContentResponse>(
    `/api/admin/units/${unitId}/contents`,
    payload,
  );
};

/**
 * Update a learning content item (e.g., status change).
 * Endpoint: PATCH /api/admin/learning-contents/:id
 */
export const updateLearningContent = async (
  id: string,
  payload: UpdateLearningContentDTO,
): Promise<UpdateLearningContentResponse> => {
  return await axiosServices.patch<UpdateLearningContentResponse>(
    `/api/admin/learning-contents/${id}`,
    payload,
  );
};
