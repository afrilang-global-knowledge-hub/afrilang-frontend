"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";

import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextarea from "../ui/CustomTextarea";
import { cn } from "../../../lib/cn";
import { IoMdCheckmark } from "react-icons/io";

export interface UnitLearnFormValues {
  levelId: string;
  unitId: string;
  learningOutcomes: string;
}

export interface UnitLearnModalProps {
  onSaveLearn?: (values: UnitLearnFormValues) => Promise<void> | void;
  onRemoveLearn?: (levelId: string, unitId: string) => Promise<void> | void;
}

const DEFAULT_OUTCOMES = [
  "Greet someone warmly and introduce yourself",
  "Ask how someone is and respond naturally",
  "Use respectful greetings in the right cultural context",
].join("\n");

const UnitLearnModal: React.FC<UnitLearnModalProps> = ({
  onSaveLearn,
  onRemoveLearn,
}) => {
  const { modals, modalData, closeModal } = useSettingModal();
  const isOpen = Boolean(modals.unitLearnModal);

  const modalPayload = modalData.unitLearnModal as
    | {
        levelId?: string;
        unit?: { id?: string; title?: string };
        learningOutcomes?: string;
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? "";
  const activeUnitId = modalPayload?.unit?.id ?? "";
  const activeUnitTitle = modalPayload?.unit?.title ?? "Welcome to Hausa";

  const [learningOutcomes, setLearningOutcomes] = useState(DEFAULT_OUTCOMES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setLearningOutcomes(modalPayload?.learningOutcomes ?? DEFAULT_OUTCOMES);
    setErrorMessage(null);
  }, [isOpen, activeUnitId, modalPayload?.learningOutcomes]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("unitLearnModal");
  };

  const handleRemove = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onRemoveLearn?.(activeLevelId, activeUnitId);
      handleClose();
    } catch {
      setErrorMessage("Unable to remove content. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!learningOutcomes.trim()) {
      setErrorMessage("Please enter at least one learning outcome.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveLearn?.({
        levelId: activeLevelId,
        unitId: activeUnitId,
        learningOutcomes: learningOutcomes.trim(),
      });
      handleClose();
    } catch {
      setErrorMessage("Unable to save content. Please try again.");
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
        aria-label="Close what you'll learn modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex max-h-[92vh] w-full max-w-[600px] flex-col overflow-hidden rounded-[12px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-8 py-5">
          <div>
            <p className="font-inter text-[11px] text-[#817B8D]">
              {activeUnitTitle} · learner content
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              What you&apos;ll learn
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E0EE] text-[#4F3480] transition-colors hover:bg-[#FAF9FC]"
          >
            <IoClose size={16} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F8F7FA]"
        >
          <div className="flex-1 overflow-y-auto">
            {/* Full-bleed strip matching the image */}
            <div className="flex w-full items-center gap-3.5 border-b border-[#ECE8F3] bg-[#F3F0F8] px-8 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#4F3480] text-white">
                <IoMdCheckmark className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#27232F]">
                  Set expectations before learners begin
                </p>
                <p className="mt-0.5 text-[11px] text-[#817B8D]">
                  This content is shown to learners as part of the lesson experience.
                </p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[520px] space-y-5 px-6 py-6">
              <div className="space-y-1.5">
                <CustomTextarea
                  id="unit-learn-outcomes"
                  label="Learning outcomes"
                  rows={5}
                  value={learningOutcomes}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setLearningOutcomes(e.target.value)
                  }
                  placeholder="Enter learning outcomes..."
                  labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                  textareaClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480]"
                  inputClassName="h-auto leading-relaxed px-3.5 py-3 text-xs text-[#27232F] placeholder:text-[#817B8D]/70"
                />
                <p className="text-[11px] text-[#817B8D]">
                  Use short, action-focused statements learners can understand.
                </p>
              </div>

              {errorMessage && (
                <p className="font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E1DDE7] bg-white px-8 py-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleRemove}
              className={cn(
                "cursor-pointer rounded-[8px] border border-[#E5E0EE] bg-white px-4 py-2 font-inter text-xs font-medium text-[#C93B2B] transition-colors hover:bg-[#FDF6F5]",
                isSubmitting && "cursor-not-allowed opacity-50",
              )}
            >
              Remove
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleClose}
                className={cn(
                  "cursor-pointer rounded-[8px] border border-[#C6C1D0] bg-white px-4 py-2 font-inter text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]",
                  isSubmitting && "cursor-not-allowed opacity-50",
                )}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className={cn(
                  "cursor-pointer rounded-[8px] bg-[#4F3480] px-4 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#3F2868]",
                  isSubmitting && "cursor-not-allowed opacity-60",
                )}
              >
                {isSubmitting ? "Saving..." : "Save content"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UnitLearnModal;
