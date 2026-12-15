"use client";

import React from "react";
import { Card } from "./Card";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import CustomAvatar from "@/components/ui/CustomAvatar";
import Searchbar from "@/components/ui/SearchBar";
import Pagination from "@/components/ui/Pagination";
import { cn } from "../../../../lib/cn";

export type EnrollmentAccessViaType = "Subscription" | "Trial" | "Manual grant";
export type EnrollmentPaymentStatus =
  "Paid" | "Not required" | "Failed" | "Expired" | "Waived";
export type EnrollmentAccessStatus =
  "Active" | "Trial" | "At risk" | "Expired" | "Exception";

export interface EnrollmentTableRow {
  id: string;
  learnerName: string;
  learnerEmail: string;
  courseTitle: string;
  enrolledDate: string;
  accessVia: EnrollmentAccessViaType;
  accessViaSubtext: string;
  renewalOrExpiry: string;
  payment: EnrollmentPaymentStatus;
  access: EnrollmentAccessStatus;
  avatar?: string | null;
}

export interface EnrollmentTableProps {
  title?: string;
  subtitle?: string;
  updatedLabel?: string;
  enrollments: EnrollmentTableRow[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  selectedAccess: string;
  accessOptions: DropdownOption[];
  searchPlaceholder?: string;
  onAddFilter: (key: string, value: string) => void;
  onRemoveFilter: (key: string) => void;
  onAccessChange: (nextAccess: string) => void;
  onPageChange: (page: number) => void;
  onManageAccess?: (enrollment: EnrollmentTableRow) => void;
  className?: string;
}

const ACCESS_VIA_STYLES: Record<EnrollmentAccessViaType, { pill: string; dot: string }> =
  {
    Subscription: {
      pill: "bg-[#EFEBF6] text-[#4F3480]",
      dot: "bg-[#4F3480]",
    },
    Trial: {
      pill: "bg-[#DEEAF6] text-[#255A8F]",
      dot: "bg-[#255A8F]",
    },
    "Manual grant": {
      pill: "bg-[#FCECD4] text-[#754E15]",
      dot: "bg-[#754E15]",
    },
  };

const PAYMENT_STYLES: Record<EnrollmentPaymentStatus, { pill: string; dot: string }> = {
  Paid: {
    pill: "bg-[#DFF3E8] text-[#16623D]",
    dot: "bg-[#16623D]",
  },
  "Not required": {
    pill: "bg-[#EEECF1] text-[#554F66]",
    dot: "bg-[#554F66]",
  },
  Failed: {
    pill: "bg-[#FBE3E0] text-[#9E2D22]",
    dot: "bg-[#9E2D22]",
  },
  Expired: {
    pill: "bg-[#FBE3E0] text-[#9E2D22]",
    dot: "bg-[#9E2D22]",
  },
  Waived: {
    pill: "bg-[#EEECF1] text-[#554F66]",
    dot: "bg-[#554F66]",
  },
};

const ACCESS_STATUS_STYLES: Record<
  EnrollmentAccessStatus,
  { pill: string; dot: string }
> = {
  Active: {
    pill: "bg-[#DFF3E8] text-[#16623D]",
    dot: "bg-[#16623D]",
  },
  Trial: {
    pill: "bg-[#DEEAF6] text-[#255A8F]",
    dot: "bg-[#255A8F]",
  },
  "At risk": {
    pill: "bg-[#FCECD4] text-[#754E15]",
    dot: "bg-[#754E15]",
  },
  Expired: {
    pill: "bg-[#FBE3E0] text-[#9E2D22]",
    dot: "bg-[#9E2D22]",
  },
  Exception: {
    pill: "bg-[#ECE9F2] text-[#4F3480]",
    dot: "bg-[#4F3480]",
  },
};

const EnrollmentTable: React.FC<EnrollmentTableProps> = ({
  title = "Course enrollments",
  subtitle = "Subscription and access status for every learner enrollment",
  updatedLabel = "Updated 2 minutes ago",
  enrollments,
  totalCount,
  currentPage,
  totalPages,
  selectedAccess,
  accessOptions,
  searchPlaceholder = "Search learner, email, or course...",
  onAddFilter,
  onRemoveFilter,
  onAccessChange,
  onPageChange,
  onManageAccess,
  className,
}) => {
  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#ECE8F3]"
      className={cn("pt-5 pb-4 font-inter", className)}
    >
      <div className="mb-4 flex items-start justify-between gap-4 px-6">
        <div>
          <h2 className="font-inter text-[15px] font-bold text-[#27232F]">{title}</h2>
          <p className="mt-0.5 font-inter text-xs text-[#98918A]">{subtitle}</p>
        </div>

        {updatedLabel && (
          <span className="shrink-0 font-inter text-[11px] text-[#817B8D]">
            {updatedLabel}
          </span>
        )}
      </div>

      <div className="mb-4 flex flex-col justify-between gap-4 px-6 sm:flex-row sm:items-center">
        <Searchbar
          addFilter={onAddFilter}
          removeFilter={onRemoveFilter}
          placeholder={searchPlaceholder}
          className="h-9 max-w-[390px] rounded-[8px] border-[#D3CCDF] bg-white px-3.5 py-2"
          inputClassName="font-inter text-xs"
          textColor="text-[#2B2621]"
          placeholderColor="placeholder:text-[#27232F80]/50"
          activeBorderColor="focus-within:border-[#4F3480]"
          searchIconColor="text-[#4F3480]"
          searchIconSize={14}
        />

        <div className="w-full sm:w-[126px]">
          <Dropdown
            options={accessOptions}
            value={selectedAccess}
            onChange={onAccessChange}
            bgColor="bg-white"
            borderColor="border-[#D3CCDF]"
            activeBorderColor="border-[#4F3480]"
            textColor="text-[#2B2621]"
            chevronColor="text-[#4B5563]"
          />
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-[#B3A8C8] bg-[#F0EDF4] text-xs font-semibold text-[#81779A]">
              <th className="py-2.5 pr-4 pl-6 font-medium">Learner</th>
              <th className="px-4 py-2.5 font-medium">Course</th>
              <th className="px-4 py-2.5 font-medium">Access via</th>
              <th className="px-4 py-2.5 font-medium">Renewal / expiry</th>
              <th className="px-4 py-2.5 font-medium">Payment</th>
              <th className="px-4 py-2.5 font-medium">Access</th>
              <th className="py-2.5 pr-6 pl-4 font-medium" />
            </tr>
          </thead>

          <tbody>
            {enrollments.length > 0 ? (
              enrollments.map((row) => {
                const viaStyle = ACCESS_VIA_STYLES[row.accessVia];
                const paymentStyle = PAYMENT_STYLES[row.payment];
                const accessStyle = ACCESS_STATUS_STYLES[row.access];

                return (
                  <tr
                    key={row.id}
                    className="border-b border-[#B3A8C8] text-xs whitespace-nowrap transition-colors hover:bg-[#FAF9FC]"
                  >
                    <td className="py-3 pr-4 pl-6 font-inter">
                      <div className="flex items-center gap-3">
                        <CustomAvatar
                          image={row.avatar || undefined}
                          userFullName={row.learnerName}
                          alt={row.learnerName}
                          isCurrentUser={false}
                          disableFileUpload
                          showUploadIcon={false}
                          showText={false}
                          labelClassName="h-8 w-8 shrink-0 border-0 bg-[#E6E0F2] text-[#4F3480] text-[11px] font-medium cursor-default"
                          imageClassName="flex items-center justify-center bg-[#D3CCDF] text-[#4F3480] text-[11px] font-medium opacity-100 group-hover:opacity-100"
                        />
                        <div className="min-w-0">
                          <p className="font-inter text-xs font-medium text-[#27232F]">
                            {row.learnerName}
                          </p>
                          <p className="font-inter text-[11px] text-[#817B8D]">
                            {row.learnerEmail}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-inter">
                      <p className="font-inter text-xs font-medium text-[#27232F]">
                        {row.courseTitle}
                      </p>
                      <p className="mt-0.5 font-inter text-[11px] text-[#817B8D]">
                        {row.enrolledDate}
                      </p>
                    </td>

                    <td className="px-4 py-3 font-inter">
                      <div>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                            viaStyle.pill,
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn("h-1.5 w-1.5 rounded-full", viaStyle.dot)}
                          />
                          {row.accessVia}
                        </span>
                        <p className="mt-1 font-inter text-[11px] text-[#817B8D]">
                          {row.accessViaSubtext}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-inter text-xs text-[#615B54]">
                      {row.renewalOrExpiry}
                    </td>

                    <td className="px-4 py-3 font-inter">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          paymentStyle.pill,
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("h-1.5 w-1.5 rounded-full", paymentStyle.dot)}
                        />
                        {row.payment}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-inter">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          accessStyle.pill,
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("h-1.5 w-1.5 rounded-full", accessStyle.dot)}
                        />
                        {row.access}
                      </span>
                    </td>

                    <td className="py-3 pr-6 pl-4 text-right font-inter">
                      <button
                        type="button"
                        onClick={() => onManageAccess?.(row)}
                        className="cursor-pointer font-inter text-xs font-medium text-[#4F3480] transition-colors hover:text-[#352059]"
                      >
                        Manage access
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr className="border-b border-[#B3A8C8]">
                <td
                  colSpan={7}
                  className="py-8 text-center font-inter text-xs text-[#8D867E]"
                >
                  No enrollments match your current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        showingCount={enrollments.length}
        totalCount={totalCount}
        itemLabel="enrollments"
        onPageChange={onPageChange}
      />
    </Card>
  );
};

export default EnrollmentTable;
