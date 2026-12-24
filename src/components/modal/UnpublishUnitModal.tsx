"use client";

import React, { useEffect, useState } from "react";
import { FiUpload } from "react-icons/fi";
import { toast } from "sonner";
import { useSettingModal } from "../../../contexts/modal-setting";
import { updateUnit, type ChapterUnitRecord } from "../../../api/levelsUnits";
import { cn } from "../../../lib/cn";

export interface UnpublishUnitModalProps {
  onConfirmUnpublish?: (
    levelId: string,
    unitId: string,
    updatedUnit?: ChapterUnitRecord,
  ) => Promise<void> | void;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === "object" && error !== null) {
    const axiosLike = error as {
      response?: { status?: number; data?: { message?: string } };
      message?: string;
    };
    if (axiosLike.response?.status === 401) {
      return (
        axiosLike.response.data?.message ||
        "Session expired or unauthorized (401). Please sign in again."
      );
    }
    if (axiosLike.response?.data?.message) {
      return axiosLike.response.data.message;
    }
    if (axiosLike.message) {
      return axiosLike.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};

const UnpublishUnitModal: React.FC<UnpublishUnitModalProps> = ({
  onConfirmUnpublish,
}) => {
  const { modals, modalData, closeModal, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.unpublishUnitModal);

  const modalPayload = modalData.unpublishUnitModal as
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

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
    }
  }, [isOpen, activeUnitId]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("unpublishUnitModal");
  };

  const handleConfirm = async () => {
    if (!activeUnitId || !UUID_REGEX.test(activeUnitId)) {
      const msg = "Missing or invalid unit ID. Unable to unpublish unit.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await updateUnit(activeUnitId, { status: "DRAFT" });
      const updatedUnit = response?.data;

      await onConfirmUnpublish?.(activeLevelId, activeUnitId, updatedUnit);

      toggleModal("unpublishUnitModal", {
        levelId: activeLevelId,
        unit: modalPayload?.unit,
        updatedUnit,
        submitted: true,
        submittedAt: Date.now(),
      });

      toast.success(response?.message || "Unit unpublished successfully.");
      handleClose();
    } catch (error) {
      const msg = extractErrorMessage(
        error,
        "Unable to unpublish unit. Please try again.",
      );
      setErrorMessage(msg);
      toast.error(msg);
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
        aria-label="Close unpublish unit modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 w-full max-w-[380px] rounded-[14px] border border-[#ECE8F3] bg-white px-7 py-7 text-center font-inter shadow-xl transition-all duration-300">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#FDF2E6] text-[#E68A1E]">
          <FiUpload className="h-5 w-5" />
        </div>

        <h2 className="mt-4 font-inter text-base font-bold text-[#27232F]">
          Unpublish Unit
        </h2>
        <p className="mt-2 font-inter text-xs leading-relaxed text-[#6E687D]">
          Are you sure you want to unpublish - {activeUnitTitle}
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
              "cursor-pointer rounded-[8px] bg-[#F29400] px-5 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#D98200]",
              isSubmitting && "cursor-not-allowed opacity-60",
            )}
          >
            {isSubmitting ? "Unpublishing..." : "Unpublish"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UnpublishUnitModal;
