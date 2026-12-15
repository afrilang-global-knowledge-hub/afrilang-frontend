"use client";

import React, { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { RoleCard } from "./Card";
import { cn } from "../../../../lib/cn";
import AdminUsersTable from "./AdminUsersTable";
import { useSettingModal } from "../../../../contexts/modal-setting";

export interface RoleDefinitionItem {
  id: string;
  code: string;
  title: string;
  description: string;
  badgeText: string;
  permissions: string[];
  footerText: string;
}

export interface RolesAdminProps {
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
  addButtonLabel?: string;
  onAddAdminClick?: () => void;
  roles?: RoleDefinitionItem[];
  selectedRoleId?: string;
  onSelectRole?: (roleId: string) => void;
  className?: string;
  headingColor?: string;
  eyebrowColor?: string;
  subtitleColor?: string;
}

const DEFAULT_ROLES: RoleDefinitionItem[] = [
  {
    id: "super-admin",
    code: "SA",
    title: "Super Admin",
    description: "Complete administrative control across the platform.",
    badgeText: "Full access",
    permissions: [
      "Manage admins and assign roles",
      "Manage learning content and users",
      "Review payments, access, and refunds",
    ],
    footerText: "1 active admin",
  },
  {
    id: "admin-content-manager",
    code: "CM",
    title: "Admin / Content Manager",
    description: "Focused access for day-to-day content administration.",
    badgeText: "Limited access",
    permissions: [
      "Manage courses, modules, and media",
      "View users and learning activity",
      "No admin access or payment controls",
    ],
    footerText: "2 active admins",
  },
];

const RolesAdmin: React.FC<RolesAdminProps> = ({
  eyebrow = "Access management",
  heading = "Roles & admins",
  subtitle = "Manage portal access and assign one of the platform's predefined roles.",
  addButtonLabel = "+ Add admin user",
  onAddAdminClick,
  roles = DEFAULT_ROLES,
  selectedRoleId: controlledSelectedRoleId,
  onSelectRole,
  className,
  headingColor = "text-[#211D19]",
  eyebrowColor = "text-[#3F2A66]",
  subtitleColor = "text-[#5F5952]",
}) => {
  const [internalSelectedRoleId, setInternalSelectedRoleId] = useState<string>(
    roles[0]?.id || "",
  );

  const activeRoleId = controlledSelectedRoleId ?? internalSelectedRoleId;

  const handleSelectRole = (roleId: string) => {
    if (controlledSelectedRoleId === undefined) {
      setInternalSelectedRoleId(roleId);
    }
    onSelectRole?.(roleId);
  };
  const { toggleModal } = useSettingModal();

  return (
    <section className={cn("w-full", className)}>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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

        {addButtonLabel && (
          <button
            type="button"
            onClick={() => {
              onAddAdminClick?.();
              toggleModal("portalInvitationModal");
            }}
            className="inline-flex w-fit cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#4F3480] px-4 py-2.5 font-inter text-xs font-medium text-white transition-colors hover:bg-[#3F2868]"
          >
            <FiPlus className="h-3.5 w-3.5" />
            <span>{addButtonLabel.replace(/^\+\s*/, "")}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {roles.map((role) => (
          <RoleCard
            key={role.id}
            code={role.code}
            title={role.title}
            description={role.description}
            badgeText={role.badgeText}
            permissions={role.permissions}
            footerText={role.footerText}
            isSelected={activeRoleId === role.id}
            onSelect={() => handleSelectRole(role.id)}
          />
        ))}
      </div>
      <AdminUsersTable className="mt-6" />
    </section>
  );
};

export default RolesAdmin;
