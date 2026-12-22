"use client";

import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSettingModal } from "../../../contexts/modal-setting";
import { cn } from "../../../lib/cn";
import { PiTrashFill } from "react-icons/pi";
import { updateAdminStatus, UpdateAdminStatusResponse } from "../../../api/roles";

export interface DeactivateTargetAdmin {
  id: string;
  fullName: string;
  email?: string;
  isActive?: boolean;
}

export interface DeactivateUserProps {
  admin?: DeactivateTargetAdmin | null;
  onConfirmDeactivate?: (admin: DeactivateTargetAdmin) => Promise<void> | void;
}

const DEFAULT_ADMIN: DeactivateTargetAdmin = {
  id: "adm-1",
  fullName: "Amara Okafor",
  email: "amara.okafor@afrilang.com",
  isActive: true,
};

const DeactivateUser: React.FC<DeactivateUserProps> = ({
  admin = DEFAULT_ADMIN,
  onConfirmDeactivate,
}) => {
  const queryClient = useQueryClient();
  const { modals, modalData, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.deactivateUserModal);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const contextAdmin = modalData.deactivateUserModal as
    DeactivateTargetAdmin | null | undefined;
  const targetAdmin = contextAdmin || admin || DEFAULT_ADMIN;
  const nextIsActive = targetAdmin.isActive === false ? true : false;

  const statusMutation = useMutation<
    UpdateAdminStatusResponse,
    Error,
    { id: string; isActive: boolean }
  >({
    mutationFn: ({ id, isActive }) => updateAdminStatus(id, { isActive }),
    onSuccess: async (response) => {
      toast.success(
        response.message ||
          (nextIsActive
            ? "Admin activated successfully"
            : "Admin deactivated successfully"),
      );
      await queryClient.invalidateQueries({ queryKey: ["admins"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
      setErrorMessage(null);
      toggleModal("deactivateUserModal");
    },
    onError: (error) => {
      const msg = error.message || "Unable to update admin status. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  const isSubmitting = statusMutation.isPending;

  const handleToggleModal = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    toggleModal("deactivateUserModal");
  };

  const handleConfirm = async () => {
    setErrorMessage(null);

    if (onConfirmDeactivate) {
      try {
        await onConfirmDeactivate(targetAdmin);
        toggleModal("deactivateUserModal");
      } catch {
        setErrorMessage("Unable to update admin status. Please try again.");
      }
      return;
    }

    statusMutation.mutate({ id: targetAdmin.id, isActive: nextIsActive });
  };

  return (
    <div
      className={`${
        isOpen ? "flex" : "hidden"
      } fixed inset-0 z-30 items-center justify-center p-4`}
    >
      <button
        type="button"
        aria-label="Close deactivate user modal"
        onClick={handleToggleModal}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/45`}
      />

      <div className="relative z-20 w-full max-w-[420px] rounded-[16px] border border-[#ECE8F3] bg-white px-6 py-7 text-center font-inter shadow-xl transition-all duration-300">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#FBE3E0] text-[#C0392B]">
          <PiTrashFill className="h-4 w-4 text-[#C0392B]" />
        </div>

        <h2 className="mt-4 font-inter text-[15px] font-bold text-[#17141D]">
          {nextIsActive ? "Activate User" : "Deactivate User"}
        </h2>
        <p className="mt-1.5 font-inter text-xs text-[#716B82]">
          Are you sure you want to {nextIsActive ? "activate" : "deactivate"}{" "}
          {targetAdmin.fullName}?
        </p>

        {errorMessage && (
          <p className="mt-2.5 font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
        )}

        <div className="mt-5 flex items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleToggleModal}
            className={cn(
              "cursor-pointer rounded-[8px] border border-[#C6C1D0] bg-white px-4 py-2 font-inter text-xs font-medium text-[#17141D] transition-colors hover:bg-[#FAF9FC]",
              isSubmitting && "cursor-not-allowed opacity-50",
            )}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirm}
            className={cn(
              "cursor-pointer rounded-[8px] px-4 py-2 font-inter text-xs font-medium text-white transition-colors",
              nextIsActive
                ? "bg-[#16623D] hover:bg-[#124E31]"
                : "bg-[#C0392B] hover:bg-[#A93226]",
              isSubmitting && "cursor-not-allowed opacity-60",
            )}
          >
            {isSubmitting
              ? nextIsActive
                ? "Activating..."
                : "Deactivating..."
              : nextIsActive
                ? "Activate"
                : "Deactivate"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeactivateUser;
