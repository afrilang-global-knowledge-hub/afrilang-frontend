"use client";

import React from "react";
import Link from "next/link";
import { Card } from "../../ui/overviewui/Card";
import CustomAvatar from "../../ui/CustomAvatar";
import { cn } from "../../../../lib/cn";

export type UserPlanTier = "Pro" | "Starter" | string;

export interface RecentUserItem {
  id: string;
  fullName: string;
  email: string;
  plan: UserPlanTier;
  avatar?: string | null;
}

export interface RecentUsersProps {
  title?: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  users?: RecentUserItem[];
  onUserClick?: (user: RecentUserItem) => void;
  className?: string;
}

const DEFAULT_RECENT_USERS: RecentUserItem[] = [
  {
    id: "usr-1",
    fullName: "Ava Mitchell",
    email: "ava.mitchell@example.com",
    plan: "Pro",
  },
  {
    id: "usr-2",
    fullName: "James Chen",
    email: "james.chen@example.com",
    plan: "Starter",
  },
  {
    id: "usr-3",
    fullName: "Sofia Khan",
    email: "sofia.khan@example.com",
    plan: "Pro",
  },
  {
    id: "usr-4",
    fullName: "Lucas Nguyen",
    email: "lucas.nguyen@example.com",
    plan: "Starter",
  },
];

const getPlanBadgeStyle = (plan: string) => {
  if (plan.toLowerCase() === "pro") {
    return "bg-[#F8D4A0] text-[#301F07]";
  }
  return "bg-[#F8D4A0] text-[#301F07]";
};

const RecentUsers: React.FC<RecentUsersProps> = ({
  title = "Recent users",
  subtitle = "New registrations this week",
  viewAllHref = "/users",
  viewAllLabel = "View all",
  users = DEFAULT_RECENT_USERS,
  onUserClick,
  className,
}) => {
  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#ECE8F3]"
      className={cn("pt-6 pb-2 font-inter", className)}
    >
      <div className="mb-3 flex items-start justify-between gap-4 px-6">
        <div>
          <h2 className="font-inter text-[15px] font-bold text-[#2B2621]">{title}</h2>
          <p className="mt-0.5 font-inter text-xs text-[#98918A]">{subtitle}</p>
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="shrink-0 font-inter text-xs font-medium text-[#2F1F4D] transition-colors hover:text-[#3A2461]"
          >
            {viewAllLabel}
          </Link>
        )}
      </div>

      <div className="divide-y divide-[#705B98] border-t border-[#705B98]">
        {users.map((user) => (
          <div
            key={user.id}
            onClick={() => onUserClick?.(user)}
            className={cn(
              "flex items-center justify-between gap-3 px-6 py-2.5 transition-colors hover:bg-[#FAF9FC]",
              onUserClick && "cursor-pointer",
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <CustomAvatar
                image={user.avatar || undefined}
                userFullName={user.fullName}
                alt={user.fullName}
                isCurrentUser={false}
                disableFileUpload
                showUploadIcon={false}
                showText={false}
                labelClassName="h-9 w-9 shrink-0 border-0 bg-[#D3CCDF] text-[#4F3480] text-xs font-medium cursor-default"
                imageClassName="flex items-center justify-center bg-[#D3CCDF] text-[#4F3480] text-xs font-medium opacity-100 group-hover:opacity-100"
              />

              <div className="min-w-0">
                <p className="truncate font-inter text-[13px] font-medium text-[#17141D]">
                  {user.fullName}
                </p>
                <p className="truncate font-inter text-[11px] text-[#716B82]">
                  {user.email}
                </p>
              </div>
            </div>

            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-0.5 font-inter text-[11px] font-medium",
                getPlanBadgeStyle(user.plan),
              )}
            >
              {user.plan}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default RecentUsers;
