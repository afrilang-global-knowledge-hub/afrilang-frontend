"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { PiDiamondFill } from "react-icons/pi";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import CustomTextarea from "../ui/CustomTextarea";
import { cn } from "../../../lib/cn";

export interface EditGemFormValues {
  levelId: string;
  headline: string;
  culturalContext: string;
  tryItPhrase: string;
  translation: string;
}

export interface EditGemModalProps {
  onSaveGem?: (values: EditGemFormValues) => Promise<void> | void;
  onRemoveGem?: (levelId: string) => Promise<void> | void;
}

const DEFAULT_HEADLINE = '"Ndewo" is more than hello.';
const DEFAULT_CONTEXT =
  "In Igbo culture, a warm greeting shows you see and respect the person before you. When entering a home, greet the elders first and pause for their reply.";
const DEFAULT_PHRASE = "Ndewo, nwanne m.";
const DEFAULT_TRANSLATION = "Hello, my sibling / friend.";

const EditGemModal: React.FC<EditGemModalProps> = ({ onSaveGem, onRemoveGem }) => {
  const { modals, modalData, closeModal } = useSettingModal();
  const isOpen = Boolean(modals.editGemModal);

  const modalPayload = modalData.editGemModal as
    | {
        levelId?: string;
        levelTitle?: string;
        culturalGem?: {
          title?: string;
          quote?: string;
          context?: string;
          phrase?: string;
          translation?: string;
          added?: boolean;
        };
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? "";
  const activeLevelTitle = modalPayload?.levelTitle ?? "Greetings & Introductions";

  const [headline, setHeadline] = useState(DEFAULT_HEADLINE);
  const [culturalContext, setCulturalContext] = useState(DEFAULT_CONTEXT);
  const [tryItPhrase, setTryItPhrase] = useState(DEFAULT_PHRASE);
  const [translation, setTranslation] = useState(DEFAULT_TRANSLATION);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const gem = modalPayload?.culturalGem;
    setHeadline(gem?.quote ?? DEFAULT_HEADLINE);
    setCulturalContext(gem?.context ?? DEFAULT_CONTEXT);
    setTryItPhrase(gem?.phrase ?? DEFAULT_PHRASE);
    setTranslation(gem?.translation ?? DEFAULT_TRANSLATION);
    setErrorMessage(null);
  }, [isOpen, activeLevelId, modalPayload?.culturalGem]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("editGemModal");
  };

  const handleRemove = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onRemoveGem?.(activeLevelId);
      handleClose();
    } catch {
      setErrorMessage("Unable to remove cultural gem. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!headline.trim()) {
      setErrorMessage("Please enter a gem headline.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveGem?.({
        levelId: activeLevelId,
        headline: headline.trim(),
        culturalContext: culturalContext.trim(),
        tryItPhrase: tryItPhrase.trim(),
        translation: translation.trim(),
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
        aria-label="Close cultural gem modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex h-[86vh] max-h-[820px] w-full max-w-[600px] flex-col overflow-hidden rounded-[12px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-8 py-5">
          <div>
            <p className="font-inter text-[11px] text-[#817B8D]">
              {activeLevelTitle} · learner content
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Cultural gem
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
            {/* Full-bleed strip matching UnitGuide / UnitLearn */}
            <div className="flex w-full items-center gap-3.5 border-b border-[#ECE8F3] bg-[#F3F0F8] px-8 py-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#4F3480] text-white">
                <PiDiamondFill className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#27232F]">
                  Connect language with everyday culture
                </p>
                <p className="mt-0.5 text-[11px] text-[#817B8D]">
                  This content is shown to learners as part of the module experience.
                </p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[520px] space-y-4 px-6 py-6">
              <CustomTextInput
                id="edit-gem-headline"
                label="Gem headline"
                type="text"
                value={headline}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setHeadline(e.target.value)
                }
                placeholder='Enter headline (e.g. "Ndewo" is more than hello.)'
                labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#817B8D]/70"
              />

              <CustomTextarea
                id="edit-gem-cultural-context"
                label="Cultural context"
                rows={4}
                value={culturalContext}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setCulturalContext(e.target.value)
                }
                placeholder="Add cultural context for learners..."
                labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                textareaClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480]"
                inputClassName="h-auto leading-relaxed px-3.5 py-2.5 text-xs text-[#27232F] placeholder:text-[#817B8D]/70"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CustomTextInput
                  id="edit-gem-try-it-phrase"
                  label="Try-it phrase"
                  type="text"
                  value={tryItPhrase}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setTryItPhrase(e.target.value)
                  }
                  placeholder="Enter phrase"
                  labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                  inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                  placeholderColor="placeholder:text-[#817B8D]/70"
                />

                <CustomTextInput
                  id="edit-gem-translation"
                  label="Translation"
                  type="text"
                  value={translation}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setTranslation(e.target.value)
                  }
                  placeholder="Enter translation"
                  labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                  inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                  placeholderColor="placeholder:text-[#817B8D]/70"
                />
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
                {isSubmitting ? "Saving..." : "Save Content"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditGemModal;
