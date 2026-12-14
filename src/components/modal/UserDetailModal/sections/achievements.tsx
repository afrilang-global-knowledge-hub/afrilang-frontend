"use client";

import React from "react";

export interface AchievementBadgeItem {
  id: string;
  code: string;
  title: string;
  description: string;
}

interface AchievementsProps {
  achievements: AchievementBadgeItem[];
}

const Achievements: React.FC<AchievementsProps> = ({ achievements }) => {
  return (
    <div className="space-y-3">
      <h3 className="font-inter text-[13px] font-semibold text-[#2B2621]">
        Milestones &amp; badges
      </h3>

      {achievements.length > 0 ? (
        <div className="space-y-3">
          {achievements.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3.5 rounded-[10px] border border-[#DFDCE5] bg-white p-3.5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEE9F3] font-inter text-xs font-semibold text-[#4F3480]">
                {item.code}
              </div>

              <div className="min-w-0">
                <p className="font-inter text-[13px] font-medium text-[#27232F]">
                  {item.title}
                </p>
                <p className="mt-0.5 font-inter text-[11px] text-[#8D867E]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[10px] border border-[#ECE8F3] bg-white p-6 text-center font-inter text-xs text-[#8D867E]">
          No milestones earned yet.
        </div>
      )}
    </div>
  );
};

export default Achievements;
