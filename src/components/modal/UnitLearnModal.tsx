"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { IoMdCheckmark } from "react-icons/io";
import { toast } from "sonner";

import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import CustomTextarea from "../ui/CustomTextarea";
import {
  getChapterUnits,
  updateUnit,
  type ChapterUnitRecord,
} from "../../../api/levelsUnits";
import { cn } from "../../../lib/cn";

export interface UnitLearnFormValues {
  levelId: string;
  unitId: string;
  learnTitle: string;
  learnText: string;
  learningOutcomes: string;
  updatedUnit?: ChapterUnitRecord;
}

export interface UnitLearnModalProps {
  onSaveLearn?: (values: UnitLearnFormValues) => Promise<void> | void;
  onRemoveLearn?: (levelId: string, unitId: string) => Promise<void> | void;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const DEFAULT_LEARN_TITLE = "What you'll learn";
const DEFAULT_OUTCOMES = [
  "Greet someone warmly and introduce yourself",
  "Ask how someone is and respond naturally",
  "Use respectful greetings in the right cultural context",
].join("\n");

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

const UnitLearnModal: React.FC<UnitLearnModalProps> = ({
  onSaveLearn,
  onRemoveLearn,
}) => {
  const { modals, modalData, closeModal, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.unitLearnModal);

  const modalPayload = modalData.unitLearnModal as
    | {
        levelId?: string;
        unit?: {
          id?: string;
          title?: string;
          learnTitle?: string | null;
          learnText?: string | null;
        };
        learningOutcomes?: string;
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? "";
  const activeUnitId = modalPayload?.unit?.id ?? "";
  const activeUnitTitle = modalPayload?.unit?.title ?? "Welcome to Hausa";

  const [learnTitle, setLearnTitle] = useState(DEFAULT_LEARN_TITLE);
  const [learningOutcomes, setLearningOutcomes] = useState(DEFAULT_OUTCOMES);
  const [isLoadingUnit, setIsLoadingUnit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setErrorMessage(null);
    setLearnTitle(modalPayload?.unit?.learnTitle ?? DEFAULT_LEARN_TITLE);
    setLearningOutcomes(
      modalPayload?.unit?.learnText ?? modalPayload?.learningOutcomes ?? DEFAULT_OUTCOMES,
    );

    if (!activeLevelId || !activeUnitId || !UUID_REGEX.test(activeLevelId)) {
      return;
    }

    let cancelled = false;
    setIsLoadingUnit(true);

    (async () => {
      try {
        const res = await getChapterUnits(activeLevelId, { page: 1, limit: 50 });
        if (cancelled) return;
        const units = Array.isArray(res?.data) ? res.data : [];
        const matched = units.find((u) => u.id === activeUnitId);
        if (matched) {
          setLearnTitle(matched.learnTitle ?? "");
          setLearningOutcomes(matched.learnText ?? "");
        }
      } catch {
        // Keep seeded modal values if GET fails
      } finally {
        if (!cancelled) {
          setIsLoadingUnit(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    activeLevelId,
    activeUnitId,
    modalPayload?.unit?.learnTitle,
    modalPayload?.unit?.learnText,
    modalPayload?.learningOutcomes,
  ]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("unitLearnModal");
  };

  const handleRemove = async () => {
    if (!activeUnitId || !UUID_REGEX.test(activeUnitId)) {
      const msg = "Missing or invalid unit ID. Unable to remove content.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const response = await updateUnit(activeUnitId, {
        learnTitle: null,
        learnText: null,
      });
      const updatedUnit = response?.data;

      await onRemoveLearn?.(activeLevelId, activeUnitId);

      toggleModal("unitLearnModal", {
        levelId: activeLevelId,
        unit: {
          ...modalPayload?.unit,
          id: activeUnitId,
          learnTitle: null,
          learnText: null,
        },
        updatedUnit,
        submitted: true,
        removed: true,
        submittedAt: Date.now(),
      });

      setLearnTitle("");
      setLearningOutcomes("");
      toast.success(response?.message || "Learning outcomes removed.");
      handleClose();
    } catch (error) {
      const msg = extractErrorMessage(
        error,
        "Unable to remove content. Please try again.",
      );
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = learnTitle.trim();
    const trimmedText = learningOutcomes.trim();

    if (!trimmedTitle) {
      const msg = "Please enter a learning title.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!trimmedText) {
      const msg = "Please enter at least one learning outcome.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!activeUnitId || !UUID_REGEX.test(activeUnitId)) {
      const msg = "Missing or invalid unit ID. Unable to save content.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await updateUnit(activeUnitId, {
        learnTitle: trimmedTitle,
        learnText: trimmedText,
      });
      const updatedUnit = response?.data;

      await onSaveLearn?.({
        levelId: activeLevelId,
        unitId: activeUnitId,
        learnTitle: trimmedTitle,
        learnText: trimmedText,
        learningOutcomes: trimmedText,
        updatedUnit,
      });

      toggleModal("unitLearnModal", {
        levelId: activeLevelId,
        unit: {
          ...modalPayload?.unit,
          id: activeUnitId,
          learnTitle: trimmedTitle,
          learnText: trimmedText,
        },
        updatedUnit,
        submitted: true,
        submittedAt: Date.now(),
      });

      toast.success(response?.message || "Learning outcomes saved.");
      handleClose();
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to save content. Please try again.");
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
              {isLoadingUnit && (
                <p className="text-[11px] text-[#817B8D]">
                  Loading existing learning content...
                </p>
              )}

              <CustomTextInput
                id="unit-learn-title"
                label="Learning title"
                type="text"
                value={learnTitle}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setLearnTitle(e.target.value)
                }
                placeholder="Enter learning title..."
                labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                inputClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#817B8D]/70"
              />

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
