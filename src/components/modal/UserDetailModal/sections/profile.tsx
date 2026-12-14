"use client";

import React from "react";

export interface UserProfileData {
  plan: string;
  joined: string;
  location: string;
  lastActive: string;
  overallProgress: number;
  coursesEnrolled: number;
  coursesCompleted: number;
}

interface ProfileProps {
  profile: UserProfileData;
}

const Profile: React.FC<ProfileProps> = ({ profile }) => {
  const clampedProgress = Math.max(0, Math.min(100, profile.overallProgress));

  return (
    <div className="space-y-3">
      <h3 className="font-inter text-[13px] font-semibold text-[#2B2621]">
        Account information
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-[10px] border border-[#DFDCE5] bg-white p-3.5">
          <p className="font-inter text-[11px] text-[#98918A]">Plan</p>
          <p className="mt-1 font-inter text-[13px] font-medium text-[#403A4A]">
            {profile.plan}
          </p>
        </div>

        <div className="rounded-[10px] border border-[#DFDCE5] bg-white p-3.5">
          <p className="font-inter text-[11px] text-[#98918A]">Joined</p>
          <p className="mt-1 font-inter text-[13px] font-medium text-[#403A4A]">
            {profile.joined}
          </p>
        </div>

        <div className="rounded-[10px] border border-[#DFDCE5] bg-white p-3.5">
          <p className="font-inter text-[11px] text-[#98918A]">Location</p>
          <p className="mt-1 font-inter text-[13px] font-medium text-[#403A4A]">
            {profile.location}
          </p>
        </div>

        <div className="rounded-[10px] border border-[#DFDCE5] bg-white p-3.5">
          <p className="font-inter text-[11px] text-[#98918A]">Last active</p>
          <p className="mt-1 font-inter text-[13px] font-medium text-[#403A4A]">
            {profile.lastActive}
          </p>
        </div>
      </div>

      <div className="rounded-[10px] border border-[#DFDCE5] bg-white p-4">
        <div className="flex items-center justify-between">
          <p className="font-inter text-xs font-medium text-[#716B82]">
            Overall progress
          </p>
          <span className="font-inter text-xs font-medium text-[#4F3480]">
            {clampedProgress}%
          </span>
        </div>

        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECE8F3]">
          <div
            className="h-full rounded-full bg-[#705B98] transition-all"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>

        <p className="mt-2.5 font-inter text-[11px] text-[#98918A]">
          {profile.coursesEnrolled} courses enrolled · {profile.coursesCompleted}{" "}
          completed
        </p>
      </div>
    </div>
  );
};

export default Profile;
