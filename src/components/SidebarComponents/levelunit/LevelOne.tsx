"use client";

import React, { useMemo } from "react";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { Card } from "./Card";
import { cn } from "../../../../lib/cn";

export interface CourseCountsSummary {
  chapters: number;
  units: number;
  exercises: number;
}

export interface CourseOptionItem {
  id: string;
  code: string;
  title: string;
  counts?: CourseCountsSummary;
}

export interface LevelOneProps {
  courses: CourseOptionItem[];
  selectedCourseId: string;
  levelsCount: number;
  unitsCount: number;
  publishedCount: number;
  onCourseChange: (courseId: string) => void;
  className?: string;
}

const LevelOne: React.FC<LevelOneProps> = ({
  courses,
  selectedCourseId,
  levelsCount,
  unitsCount,
  publishedCount,
  onCourseChange,
  className,
}) => {
  const currentCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? courses[0],
    [courses, selectedCourseId],
  );

  const courseDropdownOptions: DropdownOption[] = useMemo(
    () => courses.map((c) => ({ value: c.id, label: c.title })),
    [courses],
  );

  const displayLevelsCount = currentCourse?.counts?.chapters ?? levelsCount;
  const displayUnitsCount = currentCourse?.counts?.units ?? unitsCount;
  const displayPublishedCount = currentCourse?.counts?.exercises ?? publishedCount;

  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#E6E1F0]"
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 font-inter",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#EFEBF7] text-xs font-semibold text-[#4F3480]">
          {currentCourse?.code ?? "HA"}
        </div>
        <div>
          <p className="text-[11px] text-[#817B8D]">Managing course</p>
          <p className="text-sm font-semibold text-[#27232F]">
            {currentCourse?.title ?? "Hausa Foundations"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <div className="w-[210px]">
          <Dropdown
            options={courseDropdownOptions}
            value={currentCourse?.id ?? ""}
            onChange={onCourseChange}
            bgColor="bg-white"
            borderColor="border-[#DDD7E8]"
            activeBorderColor="border-[#4F3480]"
            textColor="text-[#27232F]"
            chevronColor="text-[#4B5563]"
          />
        </div>

        <div className="flex items-center gap-5 text-center">
          <div>
            <p className="text-[10px] text-[#817B8D]">Levels</p>
            <p className="text-xs font-semibold text-[#4F3480]">{displayLevelsCount}</p>
          </div>
          <div>
            <p className="text-[10px] text-[#817B8D]">Units</p>
            <p className="text-xs font-semibold text-[#4F3480]">{displayUnitsCount}</p>
          </div>
          <div>
            <p className="text-[10px] text-[#817B8D]">Published</p>
            <p className="text-xs font-semibold text-[#4F3480]">
              {displayPublishedCount}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default LevelOne;
