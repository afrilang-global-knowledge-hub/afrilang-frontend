"use client";

import React, { useCallback, useState } from "react";
import { FiMenu } from "react-icons/fi";
import Searchbar from "../ui/SearchBar";
import CustomAvatar from "../ui/CustomAvatar";
import { useAuth } from "../../../contexts/AuthContext";
import type { AdminRole } from "../../../api/auth";
import Image from "next/image";

interface NavbarProps {
  onOpenMobileMenu?: () => void;
  onSearchChange?: (search: string) => void;
  onNotificationClick?: () => void;
}

export const getAdminRoleLabel = (
  role: AdminRole | null | undefined,
  fallback = "Super admin",
): string => {
  if (!role) return fallback;

  if (typeof role === "string") {
    return role === "super_admin" ? "Super admin" : role;
  }

  return role.name || (role.key === "super_admin" ? "Super admin" : role.key) || fallback;
};

const Navbar: React.FC<NavbarProps> = ({
  onOpenMobileMenu,
  onSearchChange,
  onNotificationClick,
}) => {
  const { admin } = useAuth();
  const [, setFilters] = useState<Record<string, string>>({});

  const addFilter = useCallback(
    (key: string, value: string) => {
      setFilters((prev) => {
        const next = { ...prev };
        if (value) {
          next[key] = value;
        } else {
          delete next[key];
        }
        return next;
      });

      if (key === "search") {
        onSearchChange?.(value);
      }
    },
    [onSearchChange],
  );

  const removeFilter = useCallback(
    (key: string) => {
      setFilters((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });

      if (key === "search") {
        onSearchChange?.("");
      }
    },
    [onSearchChange],
  );

  const displayName = admin?.fullName || "Admin";
  const displayRole = getAdminRoleLabel(admin?.role, "Super admin");

  return (
    <header className="sticky top-0 z-30 flex h-[72px] w-full items-center justify-between gap-4 border-b border-[#E5E0D8] bg-white px-4 sm:px-6">
      <div className="flex w-3/4 items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5E0EE] text-[#1E152E] transition-colors hover:bg-[#F7F5FA] lg:hidden"
          >
            <FiMenu className="h-5 w-5" />
          </button>
        )}

        <Searchbar
          addFilter={addFilter}
          removeFilter={removeFilter}
          placeholder="Search users, courses, transactions..."
          className="h-11 w-full max-w-none rounded-xl border-[#E5E0EE] bg-[#D3CCDF80]/50"
          activeBorderColor="focus-within:border-[#B3A8C8]  focus-within:ring-[#B3A8C8]"
          textColor="text-[#1E152E]"
          placeholderColor="placeholder:text-[#716B82]"
          searchIconSize={16}
          searchIconColor="text-[#4F3480]"
          searchIconClassName="mr-0.5"
          closeIconSize={16}
          closeIconColor="text-[#4F3480]"
          closeIconClassName="hover:opacity-80"
          clearButtonClassName="hover:bg-[#ECE7F5]"
        />
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <button
          type="button"
          onClick={onNotificationClick}
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E1DA] bg-white text-[#4F3480] transition-colors"
        >
          <Image
            src="/navbar/ring.svg"
            alt=""
            aria-hidden="true"
            width={6}
            height={6}
            className="mb-2 h-1.5 w-1.5 object-contain"
          />
        </button>

        <div className="flex items-center gap-2.5">
          <CustomAvatar
            image={admin?.profilePicture || undefined}
            userFullName={displayName}
            alt={displayName}
            isCurrentUser={false}
            disableFileUpload
            showUploadIcon={false}
            showText={false}
            labelClassName="h-9 w-9 border-0 bg-[#EFEAF7] text-[#4F3480] text-xs font-semibold cursor-default"
            imageClassName="flex items-center justify-center bg-[#EFEAF7] text-[#4F3480] text-xs font-semibold opacity-100 group-hover:opacity-100"
          />

          <div className="hidden text-left sm:block">
            <p className="font-inter text-xs leading-tight text-[#17130F]">
              {displayName}
            </p>
            <p className="font-inter text-[11px] leading-tight text-[#8D867E]">
              {displayRole}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
