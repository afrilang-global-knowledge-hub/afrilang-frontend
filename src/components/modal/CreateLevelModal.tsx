"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { toast } from "sonner";
import { useSettingModal } from "../../../contexts/modal-setting";
import { createChapter, type ChapterRecord } from "../../../api/levelsUnits";
import CustomTextInput from "../ui/customtextinput";
import CustomTextarea from "../ui/CustomTextarea";
import { cn } from "../../../lib/cn";

export interface CreateLevelFormValues {
  courseId: string;
  title: string;
  description: string;
  passingPercentage: number;
  createdChapter?: ChapterRecord;
}

export interface CreateLevelModalProps {
  courseId?: string;
  onCreateLevel?: (values: CreateLevelFormValues) => Promise<void> | void;
}

const CreateLevelModal: React.FC<CreateLevelModalProps> = ({
  courseId: propCourseId,
  onCreateLevel,
}) => {
  const { modals, modalData, closeModal, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.createLevelModal);

  const contextCourseId = modalData.createLevelModal?.courseId as string | undefined;
  const activeCourseId = contextCourseId ?? propCourseId ?? "";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [passingPercentage, setPassingPercentage] = useState("0");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle("");
    setDescription("");
    setPassingPercentage("0");
    setErrorMessage(null);
  }, [isOpen]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("createLevelModal");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      const msg = "Please enter a level title.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!activeCourseId) {
      const msg = "Missing course ID. Please select a course first.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    const trimmedPercentage = passingPercentage.trim();
    const parsedPercentage = Number(trimmedPercentage);
    if (
      trimmedPercentage === "" ||
      !Number.isInteger(parsedPercentage) ||
      parsedPercentage < 0 ||
      parsedPercentage > 100
    ) {
      const msg = "Passing percentage must be a whole number between 0 and 100.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const payload: CreateLevelFormValues = {
      courseId: activeCourseId,
      title: trimmedTitle,
      description: description.trim(),
      passingPercentage: parsedPercentage,
    };

    try {
      const response = await createChapter(activeCourseId, {
        title: payload.title,
        description: payload.description || undefined,
        passingPercentage: payload.passingPercentage,
      });

      const createdChapter = response?.data;

      if (onCreateLevel) {
        await onCreateLevel({
          ...payload,
          createdChapter,
        });
      } else {
        toggleModal("createLevelModal", {
          courseId: activeCourseId,
          submitted: true,
          createdChapter,
        });
      }

      toast.success(response?.message || "Level created successfully.");
      handleClose();
    } catch (error) {
      const msg =
        error instanceof Error && error.message
          ? error.message
          : "Unable to create level. Please try again.";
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
      } fixed inset-0 z-30 items-center justify-center p-4`}
    >
      <button
        type="button"
        aria-label="Close create level modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div>
            <p className="font-inter text-[10px] font-medium tracking-wider text-[#817B8D] uppercase">
              create Level
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Create Level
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
          className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#DFDCE5]/20"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <CustomTextInput
              id="create-level-title"
              label="Level title"
              type="text"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              placeholder="Enter Level title"
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
              placeholderColor="placeholder:text-[#817B8D]/70"
            />

            <CustomTextarea
              id="create-level-description"
              label="Level description"
              rows={4}
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setDescription(e.target.value)
              }
              placeholder="What will learners cover in this Level?"
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              textareaClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480]"
              inputClassName="h-auto leading-relaxed px-3.5 py-2.5 text-xs text-[#27232F] placeholder:text-[#817B8D]/70"
            />

            <CustomTextInput
              id="create-level-passing-percentage"
              label="Passing percentage"
              type="number"
              min={0}
              max={100}
              value={passingPercentage}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setPassingPercentage(e.target.value)
              }
              placeholder="0 - 100"
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
              placeholderColor="placeholder:text-[#817B8D]/70"
            />

            {errorMessage && (
              <p className="font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E1DDE7] bg-white px-6 py-4">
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
              {isSubmitting ? "Creating..." : "Create Level"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateLevelModal;
