"use client";

import React from "react";

export interface EnrolledCourseItem {
  id: string;
  title: string;
  currentLevel: number;
  totalLevels: number;
  progress: number;
}

interface CoursesProps {
  courses: EnrolledCourseItem[];
}

const Courses: React.FC<CoursesProps> = ({ courses }) => {
  return (
    <div className="space-y-3">
      <h3 className="font-inter text-[13px] font-semibold text-[#2B2621]">
        Enrolled courses
      </h3>

      {courses.length > 0 ? (
        <div className="space-y-3">
          {courses.map((course) => {
            const clampedProgress = Math.max(0, Math.min(100, course.progress));

            return (
              <div
                key={course.id}
                className="rounded-[10px] border border-[#DFDCE5] bg-white p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-inter text-[13px] font-medium text-[#403A4A]">
                    {course.title}
                  </p>
                  <span className="shrink-0 font-inter text-xs font-medium text-[#4F3480]">
                    {clampedProgress}%
                  </span>
                </div>

                <p className="mt-1 font-inter text-[11px] text-[#98918A]">
                  Level {course.currentLevel} of {course.totalLevels}
                </p>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE8F3]">
                  <div
                    className="h-full rounded-full bg-[#705B98] transition-all"
                    style={{ width: `${clampedProgress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-6 text-center font-inter text-xs text-[#8D867E]">
          No enrolled courses yet.
        </div>
      )}
    </div>
  );
};

export default Courses;
