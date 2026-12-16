"use client";

import React, { useCallback, useMemo, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useSettingModal } from "../../../../contexts/modal-setting";
import { CourseMetricCard } from "./Card";
import Foundations, { CourseItem, CoursePublishStatus } from "./Foundations";
import Searchbar from "@/components/ui/SearchBar";
import { cn } from "../../../../lib/cn";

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
  metrics?: CourseMetricItem[];
  courses?: CourseItem[];
  className?: string;
  headingColor?: string;
  eyebrowColor?: string;
  subtitleColor?: string;
}

const DEFAULT_COURSE_METRICS: CourseMetricItem[] = [
  {
    id: "all-courses",
    title: "All courses",
    value: "148",
    subtitle: "Across African languages",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "published",
    title: "Published",
    value: "132",
    subtitle: "Available to learners",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "drafts",
    title: "Drafts",
    value: "11",
    subtitle: "Awaiting completion",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "archived",
    title: "Archived",
    value: "5",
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

const Course: React.FC<CourseProps> = ({
  eyebrow = "LEARNING MANAGEMENT",
  heading = "Courses",
  subtitle = "Create, structure, price, and publish language-learning experiences.",
  createButtonLabel = "Create course",
  onCreateCourseClick,
  onEditCourse,
  metrics = DEFAULT_COURSE_METRICS,
  courses: initialCourses = DEFAULT_COURSES_DATA,
  className,
  headingColor = "text-[#211D19]",
  eyebrowColor = "text-[#3F2A66]",
  subtitleColor = "text-[#5F5952]",
}) => {
  const { toggleModal } = useSettingModal();
  const [courseList, setCourseList] = useState<CourseItem[]>(initialCourses);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<CourseTabFilter>("All");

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
      setCourseList((prev) =>
        prev.map((item) =>
          item.id === targetCourse.id ? { ...item, status: nextStatus } : item,
        ),
      );
    },
    [],
  );

  const handleEditCourseClick = useCallback(
    (course: CourseItem) => {
      onEditCourse?.(course);
      toggleModal("editCourseModal", { course });
    },
    [onEditCourse, toggleModal],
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
        item.level.toLowerCase().includes(q);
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
        {metrics.map((metric) => (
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

        <Foundations
          className="mt-5"
          courses={filteredCourses}
          onEditCourse={handleEditCourseClick}
          onStatusChange={handleCourseStatusChange}
        />
      </div>
    </section>
  );
};

export default Course;
