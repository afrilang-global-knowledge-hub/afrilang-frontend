"use client";

import React, { useState } from "react";
import { MetricCard } from "../../ui/overviewui/Card";
import Dropdown, { DropdownOption } from "../../ui/overviewui/Dropdown";
import Revenue from "./Revenue";
import Activity from "./Activity";
import { cn } from "../../../../lib/cn";
import RecentTransactions from "./RecentTransactions";
import RecentUsers from "./RecentUsers";

export interface OverviewMetricItem {
  id: string;
  title: string;
  value: string | number;
  delta?: string;
  deltaSuffix?: string;
  icon?: string | React.ReactNode;
  iconClassName?: string;
  bgColor?: string;
  borderColor?: string;
  titleColor?: string;
  valueColor?: string;
  deltaColor?: string;
  deltaSuffixColor?: string;
  watermarkClassName?: string;
}

export interface OverviewProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  reportingLabel?: string;
  periodOptions?: DropdownOption[];
  selectedPeriod?: string;
  onPeriodChange?: (period: string) => void;
  metrics?: OverviewMetricItem[];
  className?: string;
  headingColor?: string;
  eyebrowColor?: string;
  subtitleColor?: string;
}

const DEFAULT_PERIOD_OPTIONS: DropdownOption[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "12m", label: "Last 12 months" },
];

const DEFAULT_METRICS: OverviewMetricItem[] = [
  {
    id: "total-users",
    title: "Total users",
    value: "12,480",
    delta: "+12.5%",
    deltaSuffix: "from last month",
    valueColor: "text-[#4F3480]",
    deltaColor: "text-[#16623D]",
    watermarkClassName: "text-[#E6E0F2]",
    icon: "/overview/totalusers.svg",
  },
  {
    id: "active-users",
    title: "Active users",
    value: "8,742",
    delta: "+8.2%",
    deltaSuffix: "actively learning",
    valueColor: "text-[#4F3480]",
    deltaColor: "text-[#9E2D22]",
    watermarkClassName: "text-[#E6E0F2]",
    icon: "/overview/activeusers.svg",
  },
  {
    id: "total-courses",
    title: "Total courses",
    value: "148",
    delta: "+6",
    deltaSuffix: "published this month",
    valueColor: "text-[#4F3480]",
    deltaColor: "text-[#16623D]",
    watermarkClassName: "text-[#E6E0F2]",
    icon: "/overview/totalcourses.svg",
  },
  {
    id: "enrollments",
    title: "Enrollments",
    value: "24,892",
    delta: "+18.4%",
    deltaSuffix: "from last month",
    valueColor: "text-[#4F3480]",
    deltaColor: "text-[#9E2D22]",
    watermarkClassName: "text-[#E6E0F2]",
    icon: "/overview/enroll.svg",
  },
];

const Overview: React.FC<OverviewProps> = ({
  eyebrow = "Admin dashboard",
  heading = "Platform overview",
  subtitle = "Welcome back. Here’s what’s happening with your academy today.",
  reportingLabel = "Reporting period",
  periodOptions = DEFAULT_PERIOD_OPTIONS,
  selectedPeriod: controlledPeriod,
  onPeriodChange,
  metrics = DEFAULT_METRICS,
  className,
  headingColor = "text-[#211D19]",
  eyebrowColor = "text-[#3F2A66]",
  subtitleColor = "text-[#5F5952]",
}) => {
  const [internalPeriod, setInternalPeriod] = useState<string>(
    periodOptions[1]?.value || periodOptions[0]?.value || "30d",
  );

  const activePeriod = controlledPeriod ?? internalPeriod;

  const handlePeriodChange = (nextValue: string) => {
    if (controlledPeriod === undefined) {
      setInternalPeriod(nextValue);
    }
    onPeriodChange?.(nextValue);
  };

  return (
    <section className={cn("w-full", className)}>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {eyebrow && (
            <p className={cn("mb-1.5 font-inter text-xs", eyebrowColor)}>{eyebrow}</p>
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

        <div className="w-full sm:w-[152px]">
          {reportingLabel && (
            <p className="mb-1.5 font-inter text-[11px] text-[#8D867E]">
              {reportingLabel}
            </p>
          )}
          <Dropdown
            options={periodOptions}
            value={activePeriod}
            onChange={handlePeriodChange}
            bgColor="bg-white"
            borderColor="border-[#E5E0EE]"
            activeBorderColor="border-[#4F3480]"
            textColor="text-[#403A34]"
            chevronColor="text-[#4B5563]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.id}
            title={metric.title}
            value={metric.value}
            delta={metric.delta}
            deltaSuffix={metric.deltaSuffix}
            icon={metric.icon}
            iconClassName={metric.iconClassName}
            className="min-w-0"
            bgColor={metric.bgColor}
            borderColor={metric.borderColor}
            titleColor={metric.titleColor}
            valueColor={metric.valueColor}
            deltaColor={metric.deltaColor}
            deltaSuffixColor={metric.deltaSuffixColor}
            watermarkClassName={metric.watermarkClassName}
          />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Revenue className="lg:col-span-2" />
        <Activity />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <RecentTransactions className="lg:col-span-2" />
        <RecentUsers />
      </div>
    </section>
  );
};

export default Overview;
