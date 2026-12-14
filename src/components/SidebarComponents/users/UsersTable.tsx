"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useSettingModal } from "../../../../contexts/modal-setting";
import { Card } from "./Card";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import CustomAvatar from "@/components/ui/CustomAvatar";
import Searchbar from "@/components/ui/SearchBar";
import Pagination from "@/components/ui/Pagination";
import { cn } from "../../../../lib/cn";

export type UserAccountStatus = "Active" | "Inactive" | "Suspended";

export interface UserTableRow {
  id: string;
  fullName: string;
  email: string;
  joined: string;
  courses: number;
  progress: number;
  status: UserAccountStatus;
  avatar?: string | null;
}

export interface UsersTableProps {
  users?: UserTableRow[];
  totalCount?: number;
  pageSize?: number;
  searchPlaceholder?: string;
  statusLabel?: string;
  statusOptions?: DropdownOption[];
  onViewDetails?: (user: UserTableRow) => void;
  className?: string;
}

const DEFAULT_STATUS_OPTIONS: DropdownOption[] = [
  { value: "All", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Suspended", label: "Suspended" },
];

const DEFAULT_USERS_TABLE_DATA: UserTableRow[] = [
  {
    id: "u-1",
    fullName: "Ava Mitchell",
    email: "ava.mitchell@example.com",
    joined: "May 12, 2025",
    courses: 6,
    progress: 74,
    status: "Active",
  },
  {
    id: "u-2",
    fullName: "James Chen",
    email: "james.chen@example.com",
    joined: "May 10, 2025",
    courses: 4,
    progress: 51,
    status: "Active",
  },
  {
    id: "u-3",
    fullName: "Sofia Khan",
    email: "sofia.khan@example.com",
    joined: "May 8, 2025",
    courses: 8,
    progress: 88,
    status: "Active",
  },
  {
    id: "u-4",
    fullName: "Lucas Nguyen",
    email: "lucas.nguyen@example.com",
    joined: "May 6, 2025",
    courses: 3,
    progress: 32,
    status: "Inactive",
  },
  {
    id: "u-5",
    fullName: "Olivia Reed",
    email: "olivia.reed@example.com",
    joined: "May 2, 2025",
    courses: 5,
    progress: 67,
    status: "Active",
  },
  {
    id: "u-6",
    fullName: "Daniel Mensah",
    email: "daniel.mensah@example.com",
    joined: "Apr 29, 2025",
    courses: 2,
    progress: 18,
    status: "Suspended",
  },
];

const STATUS_STYLES: Record<UserAccountStatus, { pill: string; dot: string }> = {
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

const UsersTable: React.FC<UsersTableProps> = ({
  users = DEFAULT_USERS_TABLE_DATA,
  totalCount = 12480,
  pageSize = 6,
  searchPlaceholder = "Search by name or email...",
  statusLabel = "Status",
  statusOptions = DEFAULT_STATUS_OPTIONS,
  onViewDetails,
  className,
}) => {
  const { toggleModal } = useSettingModal();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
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

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      const matchesStatus = selectedStatus === "All" || user.status === selectedStatus;
      const matchesQuery =
        !q ||
        user.fullName.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [users, searchQuery, selectedStatus]);

  const hasActiveFilter = searchQuery.trim().length > 0 || selectedStatus !== "All";

  const effectiveTotalCount = hasActiveFilter
    ? filteredUsers.length
    : Math.max(totalCount, filteredUsers.length);

  const totalPages = Math.max(1, Math.ceil(effectiveTotalCount / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedUsers = useMemo(() => {
    if (hasActiveFilter) {
      const start = (safePage - 1) * pageSize;
      return filteredUsers.slice(start, start + pageSize);
    }
    return filteredUsers.slice(0, pageSize);
  }, [filteredUsers, hasActiveFilter, safePage, pageSize]);

  const handleStatusChange = (nextStatus: string) => {
    setSelectedStatus(nextStatus);
    setCurrentPage(1);
  };

  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#ECE8F3]"
      className={cn("pt-5 pb-4 font-inter", className)}
    >
      <div className="mb-4 flex flex-col justify-between gap-4 px-6 sm:flex-row sm:items-end">
        <Searchbar
          addFilter={handleAddFilter}
          removeFilter={handleRemoveFilter}
          placeholder={searchPlaceholder}
          className="h-9 max-w-[390px] rounded-[8px] border-[#D3CCDF] bg-white px-3.5 py-2"
          inputClassName="font-inter text-xs"
          textColor="text-[#2B2621]"
          placeholderColor="placeholder:text-[#27232F80]/50"
          activeBorderColor="focus-within:border-[#4F3480]"
          searchIconColor="text-[#4F3480]"
          searchIconSize={14}
        />

        <div className="w-full sm:w-[116px]">
          {statusLabel && (
            <p className="mb-1 font-inter text-[11px] font-medium text-[#716B82]">
              {statusLabel}
            </p>
          )}
          <Dropdown
            options={statusOptions}
            value={selectedStatus}
            onChange={handleStatusChange}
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
            <tr className="border-y border-[#B3A8C8] bg-[#F0EDF4] text-xs font-semibold text-[#2B2621]">
              <th className="py-2.5 pr-4 pl-6 font-semibold">User</th>
              <th className="px-4 py-2.5 font-semibold">Joined</th>
              <th className="px-4 py-2.5 font-semibold">Courses</th>
              <th className="px-4 py-2.5 font-semibold">Progress</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="py-2.5 pr-6 pl-4 font-semibold" />
            </tr>
          </thead>

          <tbody>
            {paginatedUsers.length > 0 ? (
              paginatedUsers.map((user) => {
                const statusBadge = STATUS_STYLES[user.status];
                const clampedProgress = Math.max(0, Math.min(100, user.progress));

                return (
                  <tr
                    key={user.id}
                    className="border-b border-[#B3A8C8] text-xs whitespace-nowrap transition-colors hover:bg-[#FAF9FC]"
                  >
                    <td className="py-2.5 pr-4 pl-6 font-inter">
                      <div className="flex items-center gap-3">
                        <CustomAvatar
                          image={user.avatar || undefined}
                          userFullName={user.fullName}
                          alt={user.fullName}
                          isCurrentUser={false}
                          disableFileUpload
                          showUploadIcon={false}
                          showText={false}
                          labelClassName="h-8 w-8 shrink-0 border-0 bg-[#E6E0F2] text-[#4F3480] text-[11px] font-medium cursor-default"
                          imageClassName="flex items-center justify-center bg-[#D3CCDF] text-[#4F3480] text-[11px] font-medium opacity-100 group-hover:opacity-100"
                        />
                        <div className="min-w-0">
                          <p className="font-inter text-xs font-medium text-[#27232F]">
                            {user.fullName}
                          </p>
                          <p className="font-inter text-[11px] text-[#817B8D]">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-2.5 font-inter text-xs text-[#615B54]">
                      {user.joined}
                    </td>

                    <td className="px-4 py-2.5 font-inter text-xs text-[#615B54]">
                      {user.courses}
                    </td>

                    <td className="px-4 py-2.5 font-inter">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#ECE8F3]">
                          <div
                            className="h-full rounded-full bg-[#705B98] transition-all"
                            style={{ width: `${clampedProgress}%` }}
                          />
                        </div>
                        <span className="font-inter text-[11px] text-[#716B82]">
                          {clampedProgress}%
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-2.5 font-inter">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          statusBadge.pill,
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("h-1.5 w-1.5 rounded-full", statusBadge.dot)}
                        />
                        {user.status}
                      </span>
                    </td>

                    <td className="py-2.5 pr-6 pl-4 text-right font-inter">
                      <button
                        type="button"
                        onClick={() => {
                          onViewDetails?.(user);
                          toggleModal("userDetailsModal");
                        }}
                        className="cursor-pointer font-inter text-xs font-medium text-[#4F3480] transition-colors hover:text-[#352059]"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr className="border-b border-[#705B98]">
                <td
                  colSpan={6}
                  className="py-8 text-center font-inter text-xs text-[#8D867E]"
                >
                  No users match your current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        showingCount={paginatedUsers.length}
        totalCount={effectiveTotalCount}
        itemLabel="users"
        onPageChange={setCurrentPage}
      />
    </Card>
  );
};

export default UsersTable;
