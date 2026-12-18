"use client";

import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { UsersMetricCard } from "./Card";
import { cn } from "../../../../lib/cn";
import UsersTable from "./UsersTable";
import { PiExportLight } from "react-icons/pi";
import { getUserStats, GetUserStatsResponse } from "../../../../api/users";

export interface UsersMetricItem {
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

export interface UsersProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  exportLabel?: string;
  onExportClick?: () => void;
  metrics?: UsersMetricItem[];
  className?: string;
  headingColor?: string;
  eyebrowColor?: string;
  subtitleColor?: string;
}

const DEFAULT_USERS_METRICS: UsersMetricItem[] = [
  {
    id: "total-users-1",
    title: "Total users",
    value: "—",
    subtitle: "All registered accounts",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "active-learners",
    title: "Active learners",
    value: "—",
    subtitle: "All registered accounts",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "registered-users",
    title: "Registered users",
    value: "—",
    subtitle: "All registered accounts",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
];

const Users: React.FC<UsersProps> = ({
  eyebrow = "USER MANAGEMENT",
  heading = "Users",
  subtitle = "View user accounts, learning activity, progress, and access status.",
  exportLabel = "Export users",
  onExportClick,
  metrics: propMetrics,
  className,
  headingColor = "text-[#211D19]",
  eyebrowColor = "text-[#3F2A66]",
  subtitleColor = "text-[#5F5952]",
}) => {
  const { data: statsResponse, isPending } = useQuery<GetUserStatsResponse>({
    queryKey: ["users", "stats"],
    queryFn: () => getUserStats(),
    enabled: !propMetrics,
  });

  const metrics = useMemo<UsersMetricItem[]>(() => {
    if (propMetrics) return propMetrics;
    const stats = statsResponse?.data;
    if (!stats) {
      return DEFAULT_USERS_METRICS.map((item) => ({
        ...item,
        value: isPending ? "—" : 0,
      }));
    }

    return [
      {
        id: "total-users-1",
        title: "Total users",
        value: stats.totalUsers.toLocaleString(),
        subtitle: "All registered accounts",
        valueColor: "text-[#4F3480]",
        titleColor: "text-[#6B7280]",
        subtitleColor: "text-[#8D867E]",
      },
      {
        id: "active-learners",
        title: "Active learners",
        value: stats.activeLearners.toLocaleString(),
        subtitle: "All registered accounts",
        valueColor: "text-[#4F3480]",
        titleColor: "text-[#6B7280]",
        subtitleColor: "text-[#8D867E]",
      },
      {
        id: "registered-users",
        title: "Registered users",
        value: stats.registeredUsers.toLocaleString(),
        subtitle: "All registered accounts",
        valueColor: "text-[#4F3480]",
        titleColor: "text-[#6B7280]",
        subtitleColor: "text-[#8D867E]",
      },
    ];
  }, [propMetrics, statsResponse, isPending]);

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

        {exportLabel && (
          <button
            type="button"
            onClick={onExportClick}
            className="inline-flex w-fit cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#705B98] bg-white px-4 py-2.5 font-inter text-xs font-medium text-[#4F3480] transition-colors hover:bg-[#F7F5FA]"
          >
            <span>{exportLabel}</span>
            <PiExportLight className="h-3.5 w-3.5 text-[#705B98]" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <UsersMetricCard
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

      <UsersTable className="mt-6" />
    </section>
  );
};

export default Users;
