"use client";

import React, { useState } from "react";
import { FiUpload } from "react-icons/fi";
import { toast } from "sonner";
import { useSettingModal } from "../../../contexts/modal-setting";
import { updateChapter, type ChapterRecord } from "../../../api/levelsUnits";
import { cn } from "../../../lib/cn";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface UnpublishLevelModalResult {
  levelId: string;
  status: "DRAFT";
  updatedChapter?: ChapterRecord;
}

export interface UnpublishLevelModalProps {
  onConfirmUnpublish?: (
    levelId: string,
    result?: UnpublishLevelModalResult,
  ) => Promise<void> | void;
}

const UnpublishLevelModal: React.FC<UnpublishLevelModalProps> = ({
  onConfirmUnpublish,
}) => {
  const { modals, modalData, closeModal, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.unpublishLevelModal);

  const modalPayload = modalData.unpublishLevelModal as
    { level?: { id?: string; title?: string; orderLabel?: string } } | null | undefined;

  const activeLevelId = modalPayload?.level?.id ?? "";
  const activeLevelTitle = modalPayload?.level?.title ?? "Greetings & Introductions";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("unpublishLevelModal");
  };

  const handleConfirm = async () => {
    if (!activeLevelId || !UUID_REGEX.test(activeLevelId)) {
      const msg = "Missing or invalid level ID from server.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await updateChapter(activeLevelId, {
        status: "DRAFT",
      });
      const updatedChapter = response?.data;
      const result: UnpublishLevelModalResult = {
        levelId: activeLevelId,
        status: "DRAFT",
        updatedChapter,
      };

      if (onConfirmUnpublish) {
        await onConfirmUnpublish(activeLevelId, result);
      } else {
        toggleModal("unpublishLevelModal", {
          level: modalPayload?.level,
          submitted: true,
          updatedChapter,
        });
      }

      toast.success(response?.message || "Level unpublished successfully.");
      handleClose();
    } catch (error) {
      const msg =
        error instanceof Error && error.message
          ? error.message
          : "Unable to unpublish level. Please try again.";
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
        aria-label="Close unpublish level modal"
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
          Unpublish Level
        </h2>
        <p className="mt-2 font-inter text-xs leading-relaxed text-[#6E687D]">
          Are you sure you want to unpublish - {activeLevelTitle}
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

export default UnpublishLevelModal;
