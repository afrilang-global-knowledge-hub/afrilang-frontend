"use client";

import React, { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import { useSettingModal } from "../../../contexts/modal-setting";
import { cn } from "../../../lib/cn";

export interface DeleteUnitModalProps {
  onConfirmDelete?: (levelId: string, unitId: string) => Promise<void> | void;
}

const DeleteUnitModal: React.FC<DeleteUnitModalProps> = ({ onConfirmDelete }) => {
  const { modals, modalData, closeModal } = useSettingModal();
  const isOpen = Boolean(modals.deleteUnitModal);

  const modalPayload = modalData.deleteUnitModal as
    | {
        levelId?: string;
        unit?: { id?: string; title?: string };
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? "";
  const activeUnitId = modalPayload?.unit?.id ?? "";
  const activeUnitTitle = modalPayload?.unit?.title ?? "Welcome To Hausa";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("deleteUnitModal");
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onConfirmDelete?.(activeLevelId, activeUnitId);
      handleClose();
    } catch {
      setErrorMessage("Unable to delete unit. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`${
        isOpen ? "flex" : "hidden"
      } fixed inset-0 z-50 items-center justify-center p-6 sm:p-10`}
    >
      <button
        type="button"
        aria-label="Close delete unit modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 w-full max-w-[380px] rounded-[14px] border border-[#ECE8F3] bg-white px-7 py-7 text-center font-inter shadow-xl transition-all duration-300">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#FDECEC] text-[#C93B2B]">
          <FiTrash2 className="h-5 w-5" />
        </div>

        <h2 className="mt-4 font-inter text-base font-bold text-[#27232F]">
          Delete Unit
        </h2>
        <p className="mt-2 font-inter text-xs leading-relaxed text-[#6E687D]">
          Are you sure you want to permanently delete - {activeUnitTitle}
        </p>

        {errorMessage && (
          <p className="mt-2 font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
        )}

        <div className="mt-5 flex items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleClose}
            className={cn(
              "cursor-pointer rounded-[8px] border border-[#D8D3E3] bg-white px-4 py-2 font-inter text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]",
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
              "cursor-pointer rounded-[8px] bg-[#C93B2B] px-5 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#AE3123]",
              isSubmitting && "cursor-not-allowed opacity-60",
            )}
          >
            {isSubmitting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteUnitModal;
