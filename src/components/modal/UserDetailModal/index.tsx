"use client";

import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { useSettingModal } from "../../../../contexts/modal-setting";
import CustomAvatar from "@/components/ui/CustomAvatar";
import Profile, { UserProfileData } from "./sections/profile";
import Courses, { EnrolledCourseItem } from "./sections/courses";
import Achievements, { AchievementBadgeItem } from "./sections/achievements";
import { cn } from "../../../../lib/cn";

export type UserDetailsTab = "profile" | "courses" | "achievements";
export type UserAccountStatus = "Active" | "Inactive" | "Suspended";

export interface SelectedUserDetails {
  id: string;
  fullName: string;
  email: string;
  status: UserAccountStatus;
  avatar?: string | null;
  profile: UserProfileData;
  courses: EnrolledCourseItem[];
  achievements: AchievementBadgeItem[];
}

interface UserDetailsModalProps {
  user?: SelectedUserDetails | null;
  onSuspendUser?: (userId: string) => void;
}

const DEFAULT_USER_DETAILS: SelectedUserDetails = {
  id: "u-1",
  fullName: "Ava Mitchell",
  email: "ava.mitchell@example.com",
  status: "Active",
  profile: {
    plan: "Pro",
    joined: "May 12, 2025",
    location: "London, United Kingdom",
    lastActive: "12 minutes ago",
    overallProgress: 74,
    coursesEnrolled: 6,
    coursesCompleted: 2,
  },
  courses: [
    {
      id: "c-1",
      title: "Hausa Foundations",
      currentLevel: 8,
      totalLevels: 10,
      progress: 80,
    },
    {
      id: "c-2",
      title: "Yoruba for Everyday Life",
      currentLevel: 5,
      totalLevels: 12,
      progress: 42,
    },
    {
      id: "c-3",
      title: "African History & Culture",
      currentLevel: 7,
      totalLevels: 8,
      progress: 88,
    },
  ],
  achievements: [
    {
      id: "a-1",
      code: "01",
      title: "Fast starter",
      description: "Completed the first Unit",
    },
    {
      id: "a-2",
      code: "07",
      title: "7 day streak",
      description: "Learned for seven days in a row",
    },
    {
      id: "a-3",
      code: "80",
      title: "Course explorer",
      description: "Reached 80% course progress",
    },
  ],
};

const STATUS_BADGE_MAP: Record<UserAccountStatus, { pill: string; dot: string }> = {
  Active: {
    pill: "bg-[#DFF3E8] text-[#16623D]",
    dot: "bg-[#16623D]",
  },
  Inactive: {
    pill: "bg-[#EEECF1] text-[#554F66]",
    dot: "bg-[#554F66]",
  },
  Suspended: {
    pill: "bg-[#FBE3E0] text-[#9E2D22]",
    dot: "bg-[#9E2D22]",
  },
};

const UserDetailModal: React.FC<UserDetailsModalProps> = ({
  user = DEFAULT_USER_DETAILS,
  onSuspendUser,
}) => {
  const { modals, toggleModal } = useSettingModal();
  const [activeTab, setActiveTab] = useState<UserDetailsTab>("profile");

  const isOpen = Boolean(modals.userDetailsModal);
  const currentUser = user || DEFAULT_USER_DETAILS;
  const badge = STATUS_BADGE_MAP[currentUser.status];

  const handleToggleModal = () => {
    toggleModal("userDetailsModal");
    setActiveTab("profile");
  };

  const tabs: { key: UserDetailsTab; label: string }[] = [
    { key: "profile", label: "Profile" },
    { key: "courses", label: "Courses" },
    { key: "achievements", label: "Achievements" },
  ];

  return (
    <div
      className={`${
        isOpen ? "flex" : "hidden"
      } fixed inset-0 z-30 items-center justify-center`}
    >
      <button
        type="button"
        aria-label="Close user details modal"
        onClick={handleToggleModal}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex h-[92vh] w-full max-w-[430px] flex-col justify-between overflow-hidden bg-white font-inter shadow-xl transition-all duration-300 sm:rounded-lg">
        <div>
          <div className="flex items-start justify-between border-b border-[#DFDCE5] px-6 py-4">
            <div>
              <p className="font-inter text-[11px] text-[#817B8D]">User details</p>
              <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
                {currentUser.fullName}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleToggleModal}
              aria-label="Close modal"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5E0EE] text-[#4F3480] transition-colors hover:bg-[#FAF9FC]"
            >
              <IoClose size={16} />
            </button>
          </div>

          <div className="flex items-center gap-3.5 px-6 py-4">
            <CustomAvatar
              image={currentUser.avatar || undefined}
              userFullName={currentUser.fullName}
              alt={currentUser.fullName}
              isCurrentUser={false}
              disableFileUpload
              showUploadIcon={false}
              showText={false}
              labelClassName="h-12 w-12 shrink-0 border-0 bg-[#D3CCDF] text-[#4F3480] text-sm font-semibold cursor-default"
              imageClassName="flex items-center justify-center bg-[#D3CCDF] text-[#4F3480] text-sm font-semibold opacity-100 group-hover:opacity-100"
            />

            <div className="min-w-0">
              <p className="truncate font-inter text-sm font-semibold text-[#27232F]">
                {currentUser.fullName}
              </p>
              <p className="truncate font-inter text-xs text-[#817B8D]">
                {currentUser.email}
              </p>
              <span
                className={cn(
                  "mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium",
                  badge.pill,
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("h-1.5 w-1.5 rounded-full", badge.dot)}
                />
                {currentUser.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 border-t border-b border-[#DFDCE5] px-6">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "cursor-pointer border-b-2 py-2.5 text-center font-inter text-xs font-medium transition-colors",
                    isActive
                      ? "border-[#4F3480] text-[#4F3480]"
                      : "border-transparent text-[#716B82] hover:text-[#27232F]",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#DFDCE5]/50 px-6 py-5">
          {activeTab === "profile" && <Profile profile={currentUser.profile} />}
          {activeTab === "courses" && <Courses courses={currentUser.courses} />}
          {activeTab === "achievements" && (
            <Achievements achievements={currentUser.achievements} />
          )}
        </div>

        <div className="bg-[#DFDCE5]/50 p-6 pt-2">
          <div className="rounded-[10px] border border-[#C0392B] bg-[#FBE3E0] p-4">
            <p className="font-inter text-xs font-semibold text-[#73322D]">
              Account access
            </p>
            <p className="mt-1 font-inter text-[11px] text-[#9C7774]">
              Restrict this user from signing in and accessing courses.
            </p>

            <button
              type="button"
              onClick={() => onSuspendUser?.(currentUser.id)}
              className="mt-3.5 w-full cursor-pointer rounded-[8px] bg-[#C0392B] px-4 py-2.5 font-inter text-xs font-medium text-white transition-colors hover:bg-[#A93226]"
            >
              {currentUser.status === "Suspended" ? "Unsuspend user" : "Suspend user"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailModal;
