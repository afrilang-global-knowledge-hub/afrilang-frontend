"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSettingModal } from "../../../../contexts/modal-setting";
import { Card } from "./Card";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import CustomAvatar from "@/components/ui/CustomAvatar";
import Searchbar from "@/components/ui/SearchBar";
import Pagination from "@/components/ui/Pagination";
import { cn } from "../../../../lib/cn";
import {
  CreatedAdminRecord,
  getAdmins,
  GetAdminsResponse,
  updateAdminStatus,
  UpdateAdminStatusResponse,
} from "../../../../api/roles";
import { AdminRole } from "../../../../api/auth";

export type AdminRoleType = "Super Admin" | "Admin / Content Manager" | "Read Only";
export type AdminAccountStatus = "Active" | "Deactivated";

export interface AdminUserTableRow {
  id: string;
  fullName: string;
  email: string;
  role: AdminRoleType;
  added: string;
  lastActive: string;
  status: AdminAccountStatus;
  avatar?: string | null;
}

export interface AdminUsersTableProps {
  admins?: AdminUserTableRow[];
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  filterOptions?: DropdownOption[];
  footerNote?: string;
  onEditAdmin?: (admin: AdminUserTableRow) => void;
  onToggleAdminStatus?: (admin: AdminUserTableRow) => void;
  className?: string;
}

const DEFAULT_FILTER_OPTIONS: DropdownOption[] = [
  { value: "All", label: "All admins" },
  { value: "Super Admin", label: "Super Admin" },
  { value: "Admin / Content Manager", label: "Admin / Content Manager" },
  { value: "Read Only", label: "Read Only" },
  { value: "Active", label: "Active" },
  { value: "Deactivated", label: "Deactivated" },
];

const mapRoleToDisplay = (role: AdminRole): AdminRoleType => {
  const rawRole = typeof role === "string" ? role : role?.key || role?.name || "";
  const normalized = rawRole.toLowerCase();
  if (normalized === "super_admin" || normalized === "super admin") {
    return "Super Admin";
  }
  if (normalized === "read_only" || normalized === "read only") {
    return "Read Only";
  }
  return "Admin / Content Manager";
};

const formatDateLabel = (isoString: string | null): string => {
  if (!isoString) return "Never";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const mapAdminRecordToRow = (record: CreatedAdminRecord): AdminUserTableRow => ({
  id: record.id,
  fullName: record.fullName,
  email: record.email,
  role: mapRoleToDisplay(record.role),
  added: formatDateLabel(record.createdAt),
  lastActive: formatDateLabel(record.lastLoginAt),
  status: record.isActive ? "Active" : "Deactivated",
  avatar: null,
});

const ROLE_STYLES: Record<AdminRoleType, { pill: string; dot: string }> = {
  "Super Admin": {
    pill: "bg-[#ECE9F2] text-[#4F3480]",
    dot: "bg-[#4F3480]",
  },
  "Admin / Content Manager": {
    pill: "bg-[#DEEAF6] text-[#255A8F]",
    dot: "bg-[#255A8F]",
  },
  "Read Only": {
    pill: "bg-[#F3EFE9] text-[#6B5E4C]",
    dot: "bg-[#6B5E4C]",
  },
};

const STATUS_STYLES: Record<AdminAccountStatus, { pill: string; dot: string }> = {
  Active: {
    pill: "bg-[#DFF3E8] text-[#16623D]",
    dot: "bg-[#16623D]",
  },
  Deactivated: {
    pill: "bg-[#EEECF1] text-[#554F66]",
    dot: "bg-[#554F66]",
  },
};

const PAGE_SIZE = 10;

const AdminUsersTable: React.FC<AdminUsersTableProps> = ({
  admins: propAdmins,
  title = "Admin users",
  subtitle = "People who can access the administration portal",
  searchPlaceholder = "Search by name, email, or role...",
  filterOptions = DEFAULT_FILTER_OPTIONS,
  footerNote = "Roles are predefined and cannot be created or deleted.",
  onEditAdmin,
  onToggleAdminStatus,
  className,
}) => {
  const queryClient = useQueryClient();
  const { toggleModal } = useSettingModal();
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const { data: adminsResponse, isLoading } = useQuery<GetAdminsResponse>({
    queryKey: ["admins"],
    queryFn: () => getAdmins(),
    enabled: !propAdmins,
  });

  const statusMutation = useMutation<
    UpdateAdminStatusResponse,
    Error,
    { id: string; isActive: boolean }
  >({
    mutationFn: ({ id, isActive }) => updateAdminStatus(id, { isActive }),
    onSuccess: async (response, { isActive }) => {
      toast.success(
        response.message ||
          (isActive ? "Admin activated successfully" : "Admin deactivated successfully"),
      );
      await queryClient.invalidateQueries({ queryKey: ["admins"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
    },
    onError: (error) => {
      toast.error(error.message || "Unable to update admin status.");
    },
  });

  const admins = useMemo<AdminUserTableRow[]>(() => {
    if (propAdmins) return propAdmins;
    const list = adminsResponse?.data ?? [];
    return list.map(mapAdminRecordToRow);
  }, [propAdmins, adminsResponse]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddFilter = useCallback((key: string, value: string) => {
    if (key === "search") {
      setSearchQuery(value);
      setPage(1);
    }
  }, []);

  const handleRemoveFilter = useCallback((key: string) => {
    if (key === "search") {
      setSearchQuery("");
      setPage(1);
    }
  }, []);

  const activeAdminsCount = useMemo(
    () => admins.filter((admin) => admin.status === "Active").length,
    [admins],
  );

  const filteredAdmins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return admins.filter((admin) => {
      const matchesFilter =
        selectedFilter === "All" ||
        admin.role === selectedFilter ||
        admin.status === selectedFilter;
      const matchesQuery =
        !q ||
        admin.fullName.toLowerCase().includes(q) ||
        admin.email.toLowerCase().includes(q) ||
        admin.role.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [admins, searchQuery, selectedFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAdmins.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedAdmins = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAdmins.slice(start, start + PAGE_SIZE);
  }, [filteredAdmins, safePage]);

  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#ECE8F3]"
      className={cn("overflow-visible pt-5 pb-4 font-inter", className)}
    >
      <div className="mb-4 flex items-start justify-between gap-4 px-6">
        <div>
          <h2 className="font-inter text-[15px] font-bold text-[#27232F]">{title}</h2>
          <p className="mt-0.5 font-inter text-xs text-[#98918A]">{subtitle}</p>
        </div>

        <span className="shrink-0 font-inter text-[10px] font-medium text-[#98918A]">
          {activeAdminsCount} active
        </span>
      </div>

      <div className="mb-4 flex flex-col justify-between gap-4 px-6 sm:flex-row sm:items-center">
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

        <div className="w-full sm:w-[144px]">
          <Dropdown
            options={filterOptions}
            value={selectedFilter}
            onChange={(val) => {
              setSelectedFilter(val);
              setPage(1);
            }}
            bgColor="bg-white"
            borderColor="border-[#D3CCDF]"
            activeBorderColor="border-[#4F3480]"
            textColor="text-[#403A4A]"
            chevronColor="text-[#4B5563]"
          />
        </div>
      </div>

      <div ref={menuContainerRef} className="w-full overflow-x-auto overflow-y-visible">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-[#B3A8C8] bg-[#F0EDF4] font-inter text-xs text-[#81779A]">
              <th className="py-2.5 pr-4 pl-6 font-medium">Admin user</th>
              <th className="px-4 py-2.5 font-medium">Role</th>
              <th className="px-4 py-2.5 font-medium">Added</th>
              <th className="px-4 py-2.5 font-medium">Last active</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="py-2.5 pr-6 pl-4 font-medium" />
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr className="border-b border-[#B3A8C8]">
                <td
                  colSpan={6}
                  className="py-8 text-center font-inter text-xs text-[#8D867E]"
                >
                  Loading admin users...
                </td>
              </tr>
            ) : paginatedAdmins.length > 0 ? (
              paginatedAdmins.map((admin) => {
                const roleBadge = ROLE_STYLES[admin.role];
                const statusBadge = STATUS_STYLES[admin.status];
                const isMenuOpen = openMenuId === admin.id;

                return (
                  <tr
                    key={admin.id}
                    className="border-b border-[#B3A8C8] text-xs whitespace-nowrap transition-colors hover:bg-[#FAF9FC]"
                  >
                    <td className="py-3 pr-4 pl-6 font-inter">
                      <div className="flex items-center gap-3">
                        <CustomAvatar
                          image={admin.avatar || undefined}
                          userFullName={admin.fullName}
                          alt={admin.fullName}
                          isCurrentUser={false}
                          disableFileUpload
                          showUploadIcon={false}
                          showText={false}
                          labelClassName="h-8 w-8 shrink-0 border-0 bg-[#D3CCDF] text-[#4F3480] text-[11px] font-medium cursor-default"
                          imageClassName="flex items-center justify-center bg-[#D3CCDF] text-[#4F3480] text-[11px] font-medium opacity-100 group-hover:opacity-100"
                        />
                        <div className="min-w-0">
                          <p className="font-inter text-xs font-medium text-[#27232F]">
                            {admin.fullName}
                          </p>
                          <p className="font-inter text-[11px] text-[#817B8D]">
                            {admin.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-inter">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                          roleBadge.pill,
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn("h-1.5 w-1.5 rounded-full", roleBadge.dot)}
                        />
                        {admin.role}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-inter text-xs text-[#615B54]">
                      {admin.added}
                    </td>

                    <td className="px-4 py-3 font-inter text-xs text-[#615B54]">
                      {admin.lastActive}
                    </td>

                    <td className="px-4 py-3 font-inter">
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
                        {admin.status}
                      </span>
                    </td>

                    <td className="relative py-3 pr-6 pl-4 text-left font-inter">
                      <button
                        type="button"
                        aria-label={`Actions for ${admin.fullName}`}
                        onClick={() =>
                          setOpenMenuId((prev) => (prev === admin.id ? null : admin.id))
                        }
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#27232F] transition-colors hover:bg-[#F0EDF4]"
                      >
                        <BsThreeDotsVertical className="h-3.5 w-3.5" />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute top-10 right-6 z-30 w-36 rounded-[10px] border border-[#ECE8F3] bg-[#F5F3F8] py-1.5 text-left shadow-md">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEditAdmin?.(admin);
                              toggleModal("editAdminModal");
                            }}
                            className="block w-full cursor-pointer px-4 py-2 text-left font-inter text-xs font-medium text-[#4F3480] transition-colors hover:bg-[#EAE5F3]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={statusMutation.isPending}
                            onClick={() => {
                              setOpenMenuId(null);
                              onToggleAdminStatus?.(admin);
                              if (admin.status === "Active") {
                                toggleModal("deactivateUserModal", {
                                  id: admin.id,
                                  fullName: admin.fullName,
                                  email: admin.email,
                                  isActive: true,
                                });
                              } else {
                                statusMutation.mutate({
                                  id: admin.id,
                                  isActive: true,
                                });
                              }
                            }}
                            className={cn(
                              "block w-full cursor-pointer px-4 py-2 text-left font-inter text-xs font-medium transition-colors hover:bg-[#EAE5F3]",
                              admin.status === "Active"
                                ? "text-[#9E2D22]"
                                : "text-[#16623D]",
                              statusMutation.isPending && "cursor-not-allowed opacity-60",
                            )}
                          >
                            {admin.status === "Active" ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr className="border-b border-[#B3A8C8]">
                <td
                  colSpan={6}
                  className="py-8 text-center font-inter text-xs text-[#8D867E]"
                >
                  No admin users match your current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 px-6">
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            showingCount={paginatedAdmins.length}
            totalCount={filteredAdmins.length}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              setOpenMenuId(null);
            }}
          />
        </div>
      )}

      <div className="mt-4 flex flex-col items-center justify-between gap-2 px-6 sm:flex-row">
        <p className="font-inter text-[11px] text-[#817B8D]">
          Showing {paginatedAdmins.length} of {filteredAdmins.length} admin users
        </p>

        {footerNote && (
          <p className="font-inter text-[11px] text-[#817B8D]">{footerNote}</p>
        )}
      </div>
    </Card>
  );
};

export default AdminUsersTable;
