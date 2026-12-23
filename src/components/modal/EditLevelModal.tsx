"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import CustomTextarea from "../ui/CustomTextarea";
import { cn } from "../../../lib/cn";

export interface EditLevelModalData {
  id: string;
  title: string;
  subtitle?: string;
}

export interface EditLevelFormValues {
  levelId: string;
  title: string;
  description: string;
  internalNotes: string;
}

export interface EditLevelModalProps {
  onSaveLevel?: (values: EditLevelFormValues) => Promise<void> | void;
}

const EditLevelModal: React.FC<EditLevelModalProps> = ({ onSaveLevel }) => {
  const { modals, modalData, closeModal } = useSettingModal();
  const isOpen = Boolean(modals.editLevelModal);

  const activeLevel = modalData.editLevelModal?.level as EditLevelModalData | undefined;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(activeLevel?.title ?? "");
    setDescription(activeLevel?.subtitle ?? "");
    setInternalNotes("");
    setErrorMessage(null);
  }, [isOpen, activeLevel]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("editLevelModal");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!activeLevel) return;

    if (!title.trim()) {
      setErrorMessage("Please enter a level title.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveLevel?.({
        levelId: activeLevel.id,
        title: title.trim(),
        description: description.trim(),
        internalNotes: internalNotes.trim(),
      });
      handleClose();
    } catch {
      setErrorMessage("Unable to save changes. Please try again.");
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
        aria-label="Close edit level modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div>
            <p className="font-inter text-[10px] font-medium text-[#817B8D]">
              edit Level
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Edit Level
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
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <CustomTextInput
              id="edit-level-title"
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
              id="edit-level-description"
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

            <CustomTextarea
              id="edit-level-internal-notes"
              label="Internal notes"
              rows={4}
              value={internalNotes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setInternalNotes(e.target.value)
              }
              placeholder="Optional production notes for your content team..."
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              textareaClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480]"
              inputClassName="h-auto leading-relaxed px-3.5 py-2.5 text-xs text-[#27232F] placeholder:text-[#817B8D]/70"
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
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditLevelModal;
