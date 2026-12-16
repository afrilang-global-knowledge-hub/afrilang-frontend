"use client";

import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { FiArrowRight } from "react-icons/fi";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../lib/cn";

export type CourseDifficultyLevel =
  "Beginner" | "Elementary" | "Intermediate" | "Upper Intermediate" | "Advanced";

export type CourseAccessOption =
  "Included in subscription" | "One-time purchase" | "Free / Trial";

export interface CreateCourseFormValues {
  title: string;
  description: string;
  language: string;
  difficulty: CourseDifficultyLevel;
  durationWeeks: string;
  access: CourseAccessOption;
  status: "Draft" | "Published";
}

export interface CreateCourseModalProps {
  languageOptions?: DropdownOption[];
  difficultyOptions?: DropdownOption[];
  accessOptions?: DropdownOption[];
  onSaveDraft?: (values: CreateCourseFormValues) => Promise<void> | void;
  onContinueToLevels?: (values: CreateCourseFormValues) => Promise<void> | void;
}

const DEFAULT_LANGUAGE_OPTIONS: DropdownOption[] = [
  { value: "", label: "Select language" },
  { value: "Hausa", label: "Hausa" },
  { value: "Yoruba", label: "Yoruba" },
  { value: "Igbo", label: "Igbo" },
  { value: "Swahili", label: "Swahili" },
  { value: "Amharic", label: "Amharic" },
  { value: "French", label: "French" },
  { value: "Italian", label: "Italian" },
  { value: "Spanish", label: "Spanish" },
  { value: "German", label: "German" },
  { value: "Pidgin", label: "Pidgin" },
];

const DEFAULT_DIFFICULTY_OPTIONS: DropdownOption[] = [
  { value: "Beginner", label: "Beginner" },
  { value: "Elementary", label: "Elementary" },
  { value: "Intermediate", label: "Intermediate" },
  { value: "Upper Intermediate", label: "Upper Intermediate" },
  { value: "Advanced", label: "Advanced" },
];

const DEFAULT_ACCESS_OPTIONS: DropdownOption[] = [
  { value: "Included in subscription", label: "Included in subscription" },
  { value: "One-time purchase", label: "One-time purchase" },
  { value: "Free / Trial", label: "Free / Trial" },
];

const CreateCourseModal: React.FC<CreateCourseModalProps> = ({
  languageOptions = DEFAULT_LANGUAGE_OPTIONS,
  difficultyOptions = DEFAULT_DIFFICULTY_OPTIONS,
  accessOptions = DEFAULT_ACCESS_OPTIONS,
  onSaveDraft,
  onContinueToLevels,
}) => {
  const { modals, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.createCourseModal);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("");
  const [difficulty, setDifficulty] = useState<CourseDifficultyLevel>("Beginner");
  const [durationWeeks, setDurationWeeks] = useState("8");
  const [access, setAccess] = useState<CourseAccessOption>("Included in subscription");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setLanguage("");
    setDifficulty("Beginner");
    setDurationWeeks("8");
    setAccess("Included in subscription");
    setErrorMessage(null);
  };

  const handleToggleModal = () => {
    if (isSubmitting) return;
    toggleModal("createCourseModal");
    resetForm();
  };

  const buildPayload = (status: "Draft" | "Published"): CreateCourseFormValues => ({
    title: title.trim(),
    description: description.trim(),
    language,
    difficulty,
    durationWeeks: durationWeeks.trim(),
    access,
    status,
  });

  const handleSaveDraft = async () => {
    if (!title.trim()) {
      setErrorMessage("Please enter a course title before saving a draft.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveDraft?.(buildPayload("Draft"));
      handleToggleModal();
    } catch {
      setErrorMessage("Unable to save draft. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinue = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim() || !language) {
      setErrorMessage("Please provide a course title and select a language.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onContinueToLevels?.(buildPayload("Published"));
      handleToggleModal();
    } catch {
      setErrorMessage("Unable to continue to levels. Please try again.");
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
        aria-label="Close create course modal"
        onClick={handleToggleModal}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex max-h-[92vh] w-full max-w-[640px] flex-col overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div>
            <p className="font-inter text-[10px] font-medium tracking-wider text-[#817B8D] uppercase">
              NEW COURSE
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Create a language course
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggleModal}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E0EE] text-[#4F3480] transition-colors hover:bg-[#FAF9FC]"
          >
            <IoClose size={16} />
          </button>
        </div>

        <form
          onSubmit={handleContinue}
          className="flex-1 space-y-4 overflow-y-auto bg-[#DFDCE5]/20 px-6 py-5"
        >
          <div>
            <h3 className="font-inter text-xs font-semibold text-[#27232F]">
              Course information
            </h3>
            <p className="mt-0.5 font-inter text-[11px] text-[#817B8D]">
              Define how this course appears to learners.
            </p>
          </div>

          <CustomTextInput
            id="create-course-title"
            label="Course title"
            type="text"
            value={title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setTitle(e.target.value)
            }
            placeholder="eg Hausa, Pidgin"
            labelClassName="mb-1 text-xs font-medium text-[#27232F]"
            inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
            placeholderColor="placeholder:text-[#817B8D]/70"
          />

          <div>
            <label
              htmlFor="create-course-description"
              className="mb-1 block font-inter text-xs font-medium text-[#27232F]"
            >
              Description
            </label>
            <textarea
              id="create-course-description"
              rows={4}
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setDescription(e.target.value)
              }
              placeholder="Describe the course and who it is for..."
              className="w-full resize-none rounded-[8px] border border-[#D3CCDF] bg-white px-3.5 py-2.5 font-inter text-xs text-[#27232F] placeholder:text-[#817B8D]/70 focus:border-[#4F3480] focus:outline-none"
            />
            <p className="mt-1 font-inter text-[11px] text-[#817B8D]">
              Shown to learners on the course page.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-inter text-xs font-medium text-[#27232F]">
                Course language
              </label>
              <Dropdown
                options={languageOptions}
                value={language}
                onChange={setLanguage}
                bgColor="bg-white"
                borderColor="border-[#D3CCDF]"
                activeBorderColor="border-[#4F3480]"
                textColor="text-[#27232F]"
                chevronColor="text-[#4B5563]"
              />
            </div>

            <div>
              <label className="mb-1 block font-inter text-xs font-medium text-[#27232F]">
                Difficulty level
              </label>
              <Dropdown
                options={difficultyOptions}
                value={difficulty}
                onChange={(nextLevel) =>
                  setDifficulty(nextLevel as CourseDifficultyLevel)
                }
                bgColor="bg-white"
                borderColor="border-[#D3CCDF]"
                activeBorderColor="border-[#4F3480]"
                textColor="text-[#27232F]"
                chevronColor="text-[#4B5563]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <CustomTextInput
                id="create-course-duration"
                label="Estimated duration (weeks)"
                type="number"
                min={1}
                value={durationWeeks}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setDurationWeeks(e.target.value)
                }
                placeholder="8"
                labelClassName="mb-1 text-xs font-medium text-[#27232F]"
                inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#817B8D]/70"
              />
              <p className="mt-1 font-inter text-[11px] text-[#817B8D]">
                Shown to learners on the course page.
              </p>
            </div>

            <div>
              <label className="mb-1 block font-inter text-xs font-medium text-[#27232F]">
                Course access
              </label>
              <Dropdown
                options={accessOptions}
                value={access}
                onChange={(nextAccess) => setAccess(nextAccess as CourseAccessOption)}
                bgColor="bg-white"
                borderColor="border-[#D3CCDF]"
                activeBorderColor="border-[#4F3480]"
                textColor="text-[#27232F]"
                chevronColor="text-[#4B5563]"
              />
            </div>
          </div>

          {errorMessage && (
            <p className="font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSaveDraft}
              className={cn(
                "cursor-pointer rounded-[8px] border border-[#C6C1D0] bg-white px-4 py-2 font-inter text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]",
                isSubmitting && "cursor-not-allowed opacity-50",
              )}
            >
              Save draft
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#4F3480] px-4 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#3F2868]",
                isSubmitting && "cursor-not-allowed opacity-60",
              )}
            >
              <span>{isSubmitting ? "Saving..." : "Continue to Levels"}</span>
              <FiArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCourseModal;
