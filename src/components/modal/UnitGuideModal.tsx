"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import CustomTextarea from "../ui/CustomTextarea";
import { cn } from "../../../lib/cn";

export interface UnitGuideFormValues {
  levelId: string;
  unitId: string;
  guideTitle: string;
  examplePhrase: string;
  pronunciation: string;
  pronunciationGuidance: string;
  pronunciationAudio: string;
}

export interface UnitGuideModalProps {
  onSaveGuide?: (values: UnitGuideFormValues) => Promise<void> | void;
  onRemoveGuide?: (levelId: string, unitId: string) => Promise<void> | void;
}

const UnitGuideModal: React.FC<UnitGuideModalProps> = ({
  onSaveGuide,
  onRemoveGuide,
}) => {
  const { modals, modalData, closeModal } = useSettingModal();
  const isOpen = Boolean(modals.unitGuideModal);

  const modalPayload = modalData.unitGuideModal as
    | {
        levelId?: string;
        unit?: { id?: string; title?: string };
        guide?: Partial<UnitGuideFormValues>;
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? "";
  const activeUnitId = modalPayload?.unit?.id ?? "";
  const activeUnitTitle = modalPayload?.unit?.title ?? "Welcome to Hausa";

  const [guideTitle, setGuideTitle] = useState("Yoruba for Beginners");
  const [examplePhrase, setExamplePhrase] = useState("Yoruba for Beginners");
  const [pronunciation, setPronunciation] = useState("Yoruba for Beginners");
  const [pronunciationGuidance, setPronunciationGuidance] = useState(
    'Lift your tone slightly at the end—it turns the phrase into a friendly "How are you?"',
  );
  const [pronunciationAudio, setPronunciationAudio] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setGuideTitle(modalPayload?.guide?.guideTitle ?? "Yoruba for Beginners");
    setExamplePhrase(modalPayload?.guide?.examplePhrase ?? "Yoruba for Beginners");
    setPronunciation(modalPayload?.guide?.pronunciation ?? "Yoruba for Beginners");
    setPronunciationGuidance(
      modalPayload?.guide?.pronunciationGuidance ??
        'Lift your tone slightly at the end—it turns the phrase into a friendly "How are you?"',
    );
    setPronunciationAudio(modalPayload?.guide?.pronunciationAudio ?? "");
    setErrorMessage(null);
  }, [isOpen, activeUnitId, modalPayload?.guide]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("unitGuideModal");
  };

  const handleRemove = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await onRemoveGuide?.(activeLevelId, activeUnitId);
      handleClose();
    } catch {
      setErrorMessage("Unable to remove guide. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!guideTitle.trim()) {
      setErrorMessage("Please enter a guide title.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveGuide?.({
        levelId: activeLevelId,
        unitId: activeUnitId,
        guideTitle: guideTitle.trim(),
        examplePhrase: examplePhrase.trim(),
        pronunciation: pronunciation.trim(),
        pronunciationGuidance: pronunciationGuidance.trim(),
        pronunciationAudio: pronunciationAudio.trim(),
      });
      handleClose();
    } catch {
      setErrorMessage("Unable to save guide. Please try again.");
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
        aria-label="Close unit guide modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex h-[96vh] max-h-[820px] w-full max-w-[600px] flex-col overflow-hidden rounded-[12px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-8 py-5">
          <div>
            <p className="font-inter text-[11px] text-[#817B8D]">
              {activeUnitTitle} · learner content
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Unit guide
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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#4F3480] text-xs font-semibold text-white">
                U
              </div>
              <div>
                <p className="text-xs font-semibold text-[#27232F]">
                  Guide pronunciation with a focused example
                </p>
                <p className="mt-0.5 text-[11px] text-[#817B8D]">
                  This content is shown to learners as part of the lesson experience.
                </p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[520px] space-y-4 px-6 py-6">
              <CustomTextInput
                id="unit-guide-title"
                label="Guide title"
                type="text"
                value={guideTitle}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setGuideTitle(e.target.value)
                }
                placeholder="Enter guide title"
                labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#817B8D]/70"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CustomTextInput
                  id="unit-guide-example-phrase"
                  label="Example phrase"
                  type="text"
                  value={examplePhrase}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setExamplePhrase(e.target.value)
                  }
                  placeholder="Enter example phrase"
                  labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                  inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                  placeholderColor="placeholder:text-[#817B8D]/70"
                />

                <CustomTextInput
                  id="unit-guide-pronunciation"
                  label="Pronunciation"
                  type="text"
                  value={pronunciation}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPronunciation(e.target.value)
                  }
                  placeholder="Enter pronunciation"
                  labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                  inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                  placeholderColor="placeholder:text-[#817B8D]/70"
                />
              </div>

              <CustomTextarea
                id="unit-guide-pronunciation-guidance"
                label="Pronunciation guidance"
                rows={4}
                value={pronunciationGuidance}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setPronunciationGuidance(e.target.value)
                }
                placeholder="Add tone or pronunciation notes..."
                labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                textareaClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480]"
                inputClassName="h-auto leading-relaxed px-3.5 py-2.5 text-xs text-[#27232F] placeholder:text-[#817B8D]/70"
              />

              <div className="space-y-1">
                <CustomTextInput
                  id="unit-guide-pronunciation-audio"
                  label="Pronunciation audio"
                  type="text"
                  value={pronunciationAudio}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPronunciationAudio(e.target.value)
                  }
                  placeholder=""
                  labelClassName="mb-1 text-xs font-semibold text-[#27232F]"
                  inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                />
                <p className="text-[10px] text-[#817B8D]">
                  Current file: kedu-pronunciation.mp3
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

export default UnitGuideModal;
