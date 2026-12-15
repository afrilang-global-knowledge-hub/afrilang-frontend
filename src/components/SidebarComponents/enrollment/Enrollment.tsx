"use client";

import React, { useCallback, useMemo, useState } from "react";
import { PiExportLight } from "react-icons/pi";
import { useSettingModal } from "../../../../contexts/modal-setting";
import { EnrollmentMetricCard } from "./Card";
import EnrollmentTable, { EnrollmentTableRow } from "./EnrollmentTable";
import { DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../../lib/cn";

export interface EnrollmentMetricItem {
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

export interface EnrollmentProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  exportLabel?: string;
  onExportClick?: () => void;
  metrics?: EnrollmentMetricItem[];
  enrollments?: EnrollmentTableRow[];
  totalCount?: number;
  pageSize?: number;
  onManageAccess?: (enrollment: EnrollmentTableRow) => void;
  className?: string;
  headingColor?: string;
  eyebrowColor?: string;
  subtitleColor?: string;
}

const DEFAULT_ENROLLMENT_METRICS: EnrollmentMetricItem[] = [
  {
    id: "active-enrollments",
    title: "Active enrollments",
    value: "24,892",
    subtitle: "Across all published courses",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "active-trials",
    title: "Active trials",
    value: "684",
    subtitle: "82 expire within 3 days",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "payment-issues",
    title: "Payment issues",
    value: "47",
    subtitle: "Access requires attention",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
  {
    id: "manual-exceptions",
    title: "Manual exceptions",
    value: "126",
    subtitle: "Admin-granted course access",
    valueColor: "text-[#4F3480]",
    titleColor: "text-[#6B7280]",
    subtitleColor: "text-[#8D867E]",
  },
];

const DEFAULT_ENROLLMENT_ROWS: EnrollmentTableRow[] = [
  {
    id: "enr-1",
    learnerName: "Ava Mitchell",
    learnerEmail: "ava.mitchell@example.com",
    courseTitle: "Hausa Foundations",
    enrolledDate: "Enrolled May 12, 2025",
    accessVia: "Subscription",
    accessViaSubtext: "Pro Monthly",
    renewalOrExpiry: "Jun 12, 2025",
    payment: "Paid",
    access: "Active",
  },
  {
    id: "enr-2",
    learnerName: "James Chen",
    learnerEmail: "james.chen@example.com",
    courseTitle: "Yoruba for Everyday Life",
    enrolledDate: "Enrolled May 10, 2025",
    accessVia: "Trial",
    accessViaSubtext: "14-day trial",
    renewalOrExpiry: "May 24, 2025",
    payment: "Not required",
    access: "Trial",
  },
  {
    id: "enr-3",
    learnerName: "Sofia Khan",
    learnerEmail: "sofia.khan@example.com",
    courseTitle: "Igbo Conversations",
    enrolledDate: "Enrolled May 8, 2025",
    accessVia: "Subscription",
    accessViaSubtext: "Pro Annual",
    renewalOrExpiry: "Apr 8, 2026",
    payment: "Paid",
    access: "Active",
  },
  {
    id: "enr-4",
    learnerName: "Lucas Nguyen",
    learnerEmail: "lucas.nguyen@example.com",
    courseTitle: "Swahili for Travel",
    enrolledDate: "Enrolled Apr 29, 2025",
    accessVia: "Subscription",
    accessViaSubtext: "Starter Monthly",
    renewalOrExpiry: "May 29, 2025",
    payment: "Failed",
    access: "At risk",
  },
  {
    id: "enr-5",
    learnerName: "Olivia Reed",
    learnerEmail: "olivia.reed@example.com",
    courseTitle: "Hausa Foundations",
    enrolledDate: "Enrolled Mar 18, 2025",
    accessVia: "Subscription",
    accessViaSubtext: "Pro Monthly",
    renewalOrExpiry: "May 18, 2025",
    payment: "Expired",
    access: "Expired",
  },
  {
    id: "enr-6",
    learnerName: "Daniel Mensah",
    learnerEmail: "daniel.mensah@example.com",
    courseTitle: "Advanced Amharic",
    enrolledDate: "Enrolled Feb 7, 2025",
    accessVia: "Manual grant",
    accessViaSubtext: "Admin exception",
    renewalOrExpiry: "Jul 7, 2025",
    payment: "Waived",
    access: "Exception",
  },
];

const ACCESS_FILTER_OPTIONS: DropdownOption[] = [
  { value: "All", label: "All access" },
  { value: "Active", label: "Active" },
  { value: "Trial", label: "Trial" },
  { value: "At risk", label: "At risk" },
  { value: "Expired", label: "Expired" },
  { value: "Exception", label: "Exception" },
];

const Enrollment: React.FC<EnrollmentProps> = ({
  eyebrow = "USER MANAGEMENT",
  heading = "Enrollments",
  subtitle = "Review course access, subscription coverage, trials, and payment exceptions.",
  exportLabel = "Export enrollment",
  onExportClick,
  metrics = DEFAULT_ENROLLMENT_METRICS,
  enrollments = DEFAULT_ENROLLMENT_ROWS,
  totalCount = 24892,
  pageSize = 6,
  onManageAccess,
  className,
  headingColor = "text-[#211D19]",
  eyebrowColor = "text-[#3F2A66]",
  subtitleColor = "text-[#5F5952]",
}) => {
  const { toggleModal } = useSettingModal();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAccess, setSelectedAccess] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const handleAddFilter = useCallback((key: string, value: string) => {
    if (key === "search") {
      setSearchQuery(value);
      setCurrentPage(1);
    }
  }, []);

  const handleRemoveFilter = useCallback((key: string) => {
    if (key === "search") {
      setSearchQuery("");
      setCurrentPage(1);
    }
  }, []);

  const handleAccessChange = useCallback((nextAccess: string) => {
    setSelectedAccess(nextAccess);
    setCurrentPage(1);
  }, []);

  const handleRowManageAccess = useCallback(
    (row: EnrollmentTableRow) => {
      onManageAccess?.(row);
      toggleModal("enrollmentDetailsModal", { enrollment: row });
    },
    [onManageAccess, toggleModal],
  );

  const filteredEnrollments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrollments.filter((item) => {
      const matchesAccess = selectedAccess === "All" || item.access === selectedAccess;
      const matchesQuery =
        !q ||
        item.learnerName.toLowerCase().includes(q) ||
        item.learnerEmail.toLowerCase().includes(q) ||
        item.courseTitle.toLowerCase().includes(q);
      return matchesAccess && matchesQuery;
    });
  }, [enrollments, searchQuery, selectedAccess]);

  const hasActiveFilter = searchQuery.trim().length > 0 || selectedAccess !== "All";

  const effectiveTotalCount = hasActiveFilter
    ? filteredEnrollments.length
    : Math.max(totalCount, filteredEnrollments.length);

  const totalPages = Math.max(1, Math.ceil(effectiveTotalCount / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedEnrollments = useMemo(() => {
    if (hasActiveFilter) {
      const start = (safePage - 1) * pageSize;
      return filteredEnrollments.slice(start, start + pageSize);
    }
    return filteredEnrollments.slice(0, pageSize);
  }, [filteredEnrollments, hasActiveFilter, safePage, pageSize]);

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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <EnrollmentMetricCard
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

      <EnrollmentTable
        className="mt-6"
        enrollments={paginatedEnrollments}
        totalCount={effectiveTotalCount}
        currentPage={safePage}
        totalPages={totalPages}
        selectedAccess={selectedAccess}
        accessOptions={ACCESS_FILTER_OPTIONS}
        onAddFilter={handleAddFilter}
        onRemoveFilter={handleRemoveFilter}
        onAccessChange={handleAccessChange}
        onPageChange={setCurrentPage}
        onManageAccess={handleRowManageAccess}
      />
    </section>
  );
};

export default Enrollment;
