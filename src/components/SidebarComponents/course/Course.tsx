"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSettingModal } from "../../../../contexts/modal-setting";
import { CourseMetricCard } from "./Card";
import Foundations, { CourseItem, CoursePublishStatus } from "./Foundations";
import Searchbar from "@/components/ui/SearchBar";
import { cn } from "../../../../lib/cn";
import {
  CourseRecord,
  CourseStatusEnum,
  getCourses,
  GetCoursesResponse,
  getCourseStats,
  GetCourseStatsResponse,
  getLanguages,
  GetLanguagesResponse,
  updateCourse,
} from "../../../../api/course";

export type CourseTabFilter = "All" | "Published" | "Draft" | "Archived";

export interface CourseMetricItem {
  id: string;
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string | React.ReactNode;
  iconWidth?: number;
  iconHeight?: number;
  iconClassName?: string;
  bgColor?: string;
  borderColor?: string;
  titleColor?: string;
  valueColor?: string;
  subtitleColor?: string;
  watermarkClassName?: string;
}

export interface CourseProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  createButtonLabel?: string;
  onCreateCourseClick?: () => void;
  onEditCourse?: (course: CourseItem) => void;
  onDeleteCourse?: (course: CourseItem) => void;
  metrics?: CourseMetricItem[];
  courses?: CourseItem[];
  className?: string;
  headingColor?: string;
  eyebrowColor?: string;
  subtitleColor?: string;
}

interface ApiValidationError {
  message?: string;
  errors?: Record<string, string[]>;
}

const DEFAULT_COURSE_METRICS: CourseMetricItem[] = [
  {
    id: "all-courses",
    title: "All courses",
    value: "—",
    subtitle: "Across 0 African languages",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "published",
    title: "Published",
    value: "—",
    subtitle: "Available to learners",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "drafts",
    title: "Drafts",
    value: "—",
    subtitle: "Awaiting completion",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "archived",
    title: "Archived",
    value: "—",
    subtitle: "Hidden from course listings",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
];

const DEFAULT_COURSES_DATA: CourseItem[] = [
  {
    id: "crs-1",
    code: "HA",
    language: "Hausa",
    level: "Beginner",
    title: "Hausa Foundations",
    duration: "8 weeks",
    levelsCount: 10,
    learnersCount: "3,248",
    accessType: "Subscription",
    status: "Published",
  },
  {
    id: "crs-2",
    code: "FR",
    language: "French",
    level: "Advanced",
    title: "French Proficiency",
    duration: "10 weeks",
    levelsCount: 12,
    learnersCount: "2,780",
    accessType: "Subscription",
    status: "Published",
  },
  {
    id: "crs-3",
    code: "IT",
    language: "Italian",
    level: "Beginner",
    title: "Italian Basics",
    duration: "5 weeks",
    levelsCount: 6,
    learnersCount: "3,800",
    accessType: "Subscription",
    status: "Published",
  },
  {
    id: "crs-4",
    code: "SP",
    language: "Spanish",
    level: "Intermediate",
    title: "Spanish Essentials",
    duration: "6 weeks",
    levelsCount: 8,
    learnersCount: "5,612",
    accessType: "Subscription",
    status: "Published",
  },
  {
    id: "crs-5",
    code: "DE",
    language: "German",
    level: "Beginner",
    title: "German Foundations",
    duration: "7 weeks",
    levelsCount: 9,
    learnersCount: "4,125",
    accessType: "Subscription",
    status: "Draft",
  },
];

const FILTER_TABS: { value: CourseTabFilter; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Published", label: "Published" },
  { value: "Draft", label: "Draft" },
  { value: "Archived", label: "Archived" },
];

const mapDifficultyLabel = (difficulty?: string): string => {
  const normalized = (difficulty || "").toUpperCase();
  if (normalized === "INTERMEDIATE") return "Intermediate";
  if (normalized === "ADVANCED") return "Advanced";
  return "Beginner";
};

const mapStatusLabel = (status?: string): CoursePublishStatus => {
  const normalized = (status || "").toUpperCase();
  if (normalized === "DRAFT") return "Draft";
  if (normalized === "ARCHIVED") return "Archived";
  return "Published";
};

const mapStatusToApi = (status: CoursePublishStatus): CourseStatusEnum => {
  if (status === "Draft") return "DRAFT";
  if (status === "Archived") return "ARCHIVED";
  return "PUBLISHED";
};

const extractApiErrorMessage = (error: unknown, fallback: string): string => {
  const axiosError = error as {
    message?: string;
    response?: { data?: ApiValidationError };
  };
  const data = axiosError?.response?.data;
  const fieldErrors = data?.errors;
  const firstFieldError = fieldErrors
    ? Object.values(fieldErrors).flat().find(Boolean)
    : undefined;

  return firstFieldError || data?.message || axiosError?.message || fallback;
};

const mapCourseRecordToItem = (record: CourseRecord): CourseItem => {
  const languageName =
    typeof record.language === "string"
      ? record.language
      : record.language?.name || "Course";
  const code =
    record.code ||
    (typeof record.language === "object" && record.language?.code
      ? record.language.code.toUpperCase()
      : languageName.slice(0, 2).toUpperCase());

  return {
    id: record.id,
    code,
    language: languageName,
    level: mapDifficultyLabel(record.difficulty),
    title: record.title,
    description: record.description ?? undefined,
    duration: record.estimatedDurationWeeks
      ? `${record.estimatedDurationWeeks} weeks`
      : "8 weeks",
    levelsCount: record.levelsCount ?? 0,
    learnersCount: record.learnersCount ?? 0,
    accessType: record.accessType || "Subscription",
    status: mapStatusLabel(record.status),
  };
};

const Course: React.FC<CourseProps> = ({
  eyebrow = "LEARNING MANAGEMENT",
  heading = "Courses",
  subtitle = "Create, structure, price, and publish language-learning experiences.",
  createButtonLabel = "Create course",
  onCreateCourseClick,
  onEditCourse,
  onDeleteCourse,
  metrics: propMetrics,
  courses: propCourses,
  className,
  headingColor = "text-[#211D19]",
  eyebrowColor = "text-[#3F2A66]",
  subtitleColor = "text-[#5F5952]",
}) => {
  const queryClient = useQueryClient();
  const { toggleModal } = useSettingModal();

  const { data: statsResponse } = useQuery<GetCourseStatsResponse>({
    queryKey: ["admin-course-stats"],
    queryFn: () => getCourseStats(),
    enabled: !propMetrics,
  });

  const { data: languagesResponse } = useQuery<GetLanguagesResponse>({
    queryKey: ["admin-languages"],
    queryFn: () => getLanguages({ page: 1, limit: 100 }),
    enabled: !propMetrics,
  });

  const { data: coursesResponse, isLoading } = useQuery<GetCoursesResponse>({
    queryKey: ["admin-courses"],
    queryFn: () => getCourses({ page: 1, limit: 50 }),
    enabled: !propCourses,
  });

  const languageCount = useMemo<number>(() => {
    const activeLanguages = (languagesResponse?.data ?? []).filter(
      (lang) => lang.isActive,
    );
    if (activeLanguages.length > 0) {
      return activeLanguages.length;
    }
    return languagesResponse?.meta?.total ?? languagesResponse?.data?.length ?? 0;
  }, [languagesResponse]);

  const resolvedMetrics = useMemo<CourseMetricItem[]>(() => {
    const languageSubtitle = `Across ${languageCount.toLocaleString()} African languages`;

    if (propMetrics) {
      return propMetrics.map((metric): CourseMetricItem =>
        metric.id === "all-courses" ? { ...metric, subtitle: languageSubtitle } : metric,
      );
    }

    const stats = statsResponse?.data;
    if (!stats) {
      return DEFAULT_COURSE_METRICS.map((metric): CourseMetricItem =>
        metric.id === "all-courses" ? { ...metric, subtitle: languageSubtitle } : metric,
      );
    }

    return DEFAULT_COURSE_METRICS.map((metric): CourseMetricItem => {
      switch (metric.id) {
        case "all-courses":
          return {
            ...metric,
            value: stats.total.toLocaleString(),
            subtitle: languageSubtitle,
          };
        case "published":
          return { ...metric, value: stats.published.toLocaleString() };
        case "drafts":
          return { ...metric, value: stats.draft.toLocaleString() };
        case "archived":
          return { ...metric, value: stats.archived.toLocaleString() };
        default:
          return metric;
      }
    });
  }, [propMetrics, statsResponse, languageCount]);

  const apiCourses = useMemo<CourseItem[]>(() => {
    if (propCourses) return propCourses;
    const records = coursesResponse?.data ?? [];
    if (records.length > 0) {
      return records.map(mapCourseRecordToItem);
    }
    return isLoading ? [] : DEFAULT_COURSES_DATA;
  }, [propCourses, coursesResponse, isLoading]);

  const [courseList, setCourseList] = useState<CourseItem[]>(apiCourses);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<CourseTabFilter>("All");
  const [updatingCourseId, setUpdatingCourseId] = useState<string | null>(null);

  useEffect(() => {
    setCourseList(apiCourses);
  }, [apiCourses]);

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CourseStatusEnum }) =>
      updateCourse(id, { status }),
    onMutate: ({ id }) => {
      setUpdatingCourseId(id);
    },
    onSuccess: async (response) => {
      toast.success(response.message || "Course status updated");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-course-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-languages"] }),
      ]);
    },
    onError: (error: unknown, variables) => {
      const msg = extractApiErrorMessage(error, "Unable to update course status.");
      toast.error(msg);
      const serverCourse = coursesResponse?.data?.find(
        (item) => item.id === variables.id,
      );
      if (serverCourse) {
        setCourseList((prev) =>
          prev.map((item) =>
            item.id === variables.id
              ? { ...item, status: mapStatusLabel(serverCourse.status) }
              : item,
          ),
        );
      }
    },
    onSettled: () => {
      setUpdatingCourseId(null);
    },
  });

  const handleAddFilter = useCallback((key: string, value: string) => {
    if (key === "search") {
      setSearchQuery(value);
    }
  }, []);

  const handleRemoveFilter = useCallback((key: string) => {
    if (key === "search") {
      setSearchQuery("");
    }
  }, []);

  const handleCourseStatusChange = useCallback(
    (targetCourse: CourseItem, nextStatus: CoursePublishStatus) => {
      if (targetCourse.status === nextStatus) return;

      setCourseList((prev) =>
        prev.map((item) =>
          item.id === targetCourse.id ? { ...item, status: nextStatus } : item,
        ),
      );

      updateStatusMutation.mutate({
        id: targetCourse.id,
        status: mapStatusToApi(nextStatus),
      });
    },
    [updateStatusMutation],
  );

  const handleEditCourseClick = useCallback(
    (course: CourseItem) => {
      onEditCourse?.(course);
      toggleModal("editCourseModal", { course });
    },
    [onEditCourse, toggleModal],
  );

  const handleDeleteCourseClick = useCallback(
    (course: CourseItem) => {
      onDeleteCourse?.(course);
      toggleModal("deleteCourseModal", { course });
    },
    [onDeleteCourse, toggleModal],
  );

  const handleCreateClick = useCallback(() => {
    onCreateCourseClick?.();
    toggleModal("createCourseModal");
  }, [onCreateCourseClick, toggleModal]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courseList.filter((item) => {
      const matchesTab = activeTab === "All" || item.status === activeTab;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.language.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false);
      return matchesTab && matchesQuery;
    });
  }, [courseList, searchQuery, activeTab]);

  return (
    <section className={cn("w-full", className)}>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          {eyebrow && (
            <p
              className={cn(
                "mb-1.5 font-inter text-xs font-medium tracking-wide uppercase",
                eyebrowColor,
              )}
            >
              {eyebrow}
            </p>
          )}
          <h1
            className={cn(
              "font-fraunces text-[32px] leading-tight font-bold sm:text-[36px]",
              headingColor,
            )}
          >
            {heading}
          </h1>
          {subtitle && (
            <p className={cn("mt-1 font-inter text-sm", subtitleColor)}>{subtitle}</p>
          )}
        </div>

        {createButtonLabel && (
          <button
            type="button"
            onClick={handleCreateClick}
            className="inline-flex w-fit cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#4F3480] px-4 py-2.5 font-inter text-xs font-medium text-white transition-colors hover:bg-[#3F2868]"
          >
            <FiPlus className="h-3.5 w-3.5" />
            <span>{createButtonLabel}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {resolvedMetrics.map((metric) => (
          <CourseMetricCard
            key={metric.id}
            title={metric.title}
            value={metric.value}
            subtitle={metric.subtitle}
            icon={metric.icon}
            iconWidth={metric.iconWidth}
            iconHeight={metric.iconHeight}
            iconClassName={metric.iconClassName}
            className="min-w-0"
            bgColor={metric.bgColor}
            borderColor={metric.borderColor}
            titleColor={metric.titleColor}
            valueColor={metric.valueColor}
            subtitleColor={metric.subtitleColor}
            watermarkClassName={metric.watermarkClassName}
          />
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-[#ECE8F3] bg-white p-4">
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <Searchbar
            addFilter={handleAddFilter}
            removeFilter={handleRemoveFilter}
            placeholder="Search by course or language..."
            className="h-9 max-w-[390px] rounded-[8px] border-[#D3CCDF] bg-white px-3.5 py-2"
            inputClassName="font-inter text-xs"
            textColor="text-[#2B2621]"
            placeholderColor="placeholder:text-[#27232F80]/50"
            activeBorderColor="focus-within:border-[#4F3480]"
            searchIconColor="text-[#4F3480]"
            searchIconSize={14}
          />

          <div className="inline-flex w-fit items-center rounded-[8px] border border-[#E1DDE7] bg-[#F7F5F9] p-1">
            {FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={cn(
                    "cursor-pointer rounded-[6px] px-3 py-1 font-inter text-xs font-medium transition-colors",
                    isActive
                      ? "bg-white text-[#4F3480] shadow-2xs"
                      : "text-[#817B8D] hover:text-[#27232F]",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading && !propCourses ? (
          <div className="mt-5 rounded-xl border border-[#ECE8F3] bg-white p-8 text-center font-inter text-xs text-[#817B8D]">
            Loading courses...
          </div>
        ) : (
          <Foundations
            className="mt-5"
            courses={filteredCourses}
            updatingCourseId={updatingCourseId}
            onEditCourse={handleEditCourseClick}
            onDeleteCourse={handleDeleteCourseClick}
            onStatusChange={handleCourseStatusChange}
          />
        )}
      </div>
    </section>
  );
};

export default Course;
