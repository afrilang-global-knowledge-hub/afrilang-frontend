"use client";

import React from "react";
import { FiTrash2 } from "react-icons/fi";
import { Card } from "./Card";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../../lib/cn";

export type CoursePublishStatus = "Published" | "Draft" | "Archived";

export interface CourseItem {
  id: string;
  code: string;
  language: string;
  level: string;
  title: string;
  description?: string;
  duration: string;
  levelsCount: number | string;
  learnersCount: number | string;
  accessType: string;
  status: CoursePublishStatus;
}

export interface FoundationsProps {
  courses: CourseItem[];
  statusOptions?: DropdownOption[];
  onEditCourse?: (course: CourseItem) => void;
  onDeleteCourse?: (course: CourseItem) => void;
  onStatusChange?: (course: CourseItem, nextStatus: CoursePublishStatus) => void;
  updatingCourseId?: string | null;
  className?: string;
}

const DEFAULT_STATUS_OPTIONS: DropdownOption[] = [
  { value: "Published", label: "Published" },
  { value: "Draft", label: "Draft" },
  { value: "Archived", label: "Archived" },
];

const COURSE_STATUS_STYLES: Record<CoursePublishStatus, { pill: string; dot: string }> = {
  Published: {
    pill: "bg-[#DFF3E8] text-[#16623D]",
    dot: "bg-[#16623D]",
  },
  Draft: {
    pill: "bg-[#FCECD4] text-[#754E15]",
    dot: "bg-[#754E15]",
  },
  Archived: {
    pill: "bg-[#EEECF1] text-[#554F66]",
    dot: "bg-[#554F66]",
  },
};

const Foundations: React.FC<FoundationsProps> = ({
  courses,
  statusOptions = DEFAULT_STATUS_OPTIONS,
  onEditCourse,
  onDeleteCourse,
  onStatusChange,
  updatingCourseId,
  className,
}) => {
  if (courses.length === 0) {
    return (
      <Card
        bgColor="bg-white"
        borderColor="border-[#ECE8F3]"
        className={cn("p-8 text-center font-inter text-xs text-[#817B8D]", className)}
      >
        No courses match your current search or filter.
      </Card>
    );
  }

  return (
    <div
      className={cn("grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3", className)}
    >
      {courses.map((course) => {
        const badgeStyle = COURSE_STATUS_STYLES[course.status];
        const isUpdating = updatingCourseId === course.id;

        return (
          <Card
            key={course.id}
            bgColor="bg-white"
            borderColor="border-[#ECE8F3]"
            className="flex flex-col justify-between overflow-visible p-5 font-inter"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#EEE9F3] font-inter text-[11px] font-semibold text-[#4F3480]">
                  {course.code}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                      badgeStyle.pill,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn("h-1.5 w-1.5 rounded-full", badgeStyle.dot)}
                    />
                    {course.status}
                  </span>

                  <button
                    type="button"
                    onClick={() => onDeleteCourse?.(course)}
                    disabled={isUpdating}
                    aria-label={`Delete ${course.title}`}
                    title="Delete course"
                    className={cn(
                      "flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] border border-[#E5E0EE] text-[#817B8D] transition-colors hover:border-[#F3C6C2] hover:bg-[#FDECEC] hover:text-[#9E2D22]",
                      isUpdating && "pointer-events-none opacity-50",
                    )}
                  >
                    <FiTrash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3.5 font-inter text-[11px] text-[#817B8D]">
                {course.language} · {course.level}
              </p>
              <h2 className="mt-0.5 font-inter text-[15px] font-semibold text-[#27232F]">
                {course.title}
              </h2>
              {/* {course.description && (
                <p className="mt-1 line-clamp-2 font-inter text-xs text-[#716B82]">
                  {course.description}
                </p>
              )} */}

              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#ECE8F3] pt-3.5">
                <div>
                  <p className="font-inter text-[11px] text-[#817B8D]">Duration</p>
                  <p className="mt-0.5 font-inter text-xs font-medium text-[#27232F]">
                    {course.duration}
                  </p>
                </div>

                <div>
                  <p className="font-inter text-[11px] text-[#817B8D]">Levels</p>
                  <p className="mt-0.5 font-inter text-xs font-medium text-[#27232F]">
                    {course.levelsCount}
                  </p>
                </div>

                <div>
                  <p className="font-inter text-[11px] text-[#817B8D]">Learners</p>
                  <p className="mt-0.5 font-inter text-xs font-medium text-[#27232F]">
                    {course.learnersCount}
                  </p>
                </div>

                <div>
                  <p className="font-inter text-[11px] text-[#817B8D]">Access</p>
                  <p className="mt-0.5 font-inter text-xs font-medium text-[#27232F]">
                    {course.accessType}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#ECE8F3] pt-3.5">
              <button
                type="button"
                onClick={() => onEditCourse?.(course)}
                className="cursor-pointer font-inter text-xs font-medium text-[#4F3480] transition-colors hover:text-[#352059]"
              >
                Edit course
              </button>

              <div
                className={cn(
                  "w-[116px]",
                  isUpdating && "pointer-events-none opacity-60",
                )}
              >
                <Dropdown
                  options={statusOptions}
                  value={course.status}
                  onChange={(nextStatus) =>
                    onStatusChange?.(course, nextStatus as CoursePublishStatus)
                  }
                  bgColor="bg-white"
                  borderColor="border-[#D3CCDF]"
                  activeBorderColor="border-[#4F3480]"
                  textColor="text-[#716B82]"
                  chevronColor="text-[#4B5563]"
                />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default Foundations;
