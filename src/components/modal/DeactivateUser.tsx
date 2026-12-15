"use client";

import React, { useState } from "react";
import { useSettingModal } from "../../../contexts/modal-setting";
import { cn } from "../../../lib/cn";
import { PiTrashFill } from "react-icons/pi";

export interface DeactivateTargetAdmin {
  id: string;
  fullName: string;
  email?: string;
}

export interface DeactivateUserProps {
  admin?: DeactivateTargetAdmin | null;
  onConfirmDeactivate?: (admin: DeactivateTargetAdmin) => Promise<void> | void;
}

const DEFAULT_ADMIN: DeactivateTargetAdmin = {
  id: "adm-1",
  fullName: "Amara Okafor",
  email: "amara.okafor@afrilang.com",
};

const DeactivateUser: React.FC<DeactivateUserProps> = ({
  admin = DEFAULT_ADMIN,
  onConfirmDeactivate,
}) => {
  const { modals, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.deactivateUserModal);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const targetAdmin = admin || DEFAULT_ADMIN;

  const handleToggleModal = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    toggleModal("deactivateUserModal");
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onConfirmDeactivate?.(targetAdmin);
      toggleModal("deactivateUserModal");
    } catch {
      setErrorMessage("Unable to deactivate user. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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

        {/* Title & Message */}
        <h2 className="mt-4 font-inter text-[15px] font-bold text-[#17141D]">
          Deactivate User
        </h2>
        <p className="mt-1.5 font-inter text-xs text-[#716B82]">
          Are you sure you want to deactivate {targetAdmin.fullName}?
        </p>

        {errorMessage && (
          <p className="mt-2.5 font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
        )}

        {/* Action Buttons */}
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
              "cursor-pointer rounded-[8px] bg-[#C0392B] px-4 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#A93226]",
              isSubmitting && "cursor-not-allowed opacity-60",
            )}
          >
            {isSubmitting ? "Deactivating..." : "Deactivate"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeactivateUser;
