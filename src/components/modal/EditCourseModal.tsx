"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../lib/cn";

export type CourseDifficultyLevel =
  "Beginner" | "Elementary" | "Intermediate" | "Upper Intermediate" | "Advanced";

export type CourseAccessOption =
  "Included in subscription" | "One-time purchase" | "Free / Trial";

export interface EditableCoursePayload {
  id?: string;
  title: string;
  description?: string;
  language: string;
  level?: CourseDifficultyLevel;
  difficulty?: CourseDifficultyLevel;
  duration?: string;
  durationWeeks?: string | number;
  accessType?: string;
  access?: CourseAccessOption;
  learningGoals?: string;
  status?: "Draft" | "Published" | "Archived";
}

export interface EditCourseFormValues {
  id?: string;
  title: string;
  description: string;
  language: string;
  difficulty: CourseDifficultyLevel;
  durationWeeks: string;
  access: CourseAccessOption;
  learningGoals: string;
  status: "Draft" | "Published" | "Archived";
}

export interface EditCourseModalProps {
  course?: EditableCoursePayload | null;
  languageOptions?: DropdownOption[];
  difficultyOptions?: DropdownOption[];
  accessOptions?: DropdownOption[];
  onSaveDraft?: (values: EditCourseFormValues) => Promise<void> | void;
  onSaveChanges?: (values: EditCourseFormValues) => Promise<void> | void;
}

const DEFAULT_LANGUAGE_OPTIONS: DropdownOption[] = [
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

const DEFAULT_COURSE: EditableCoursePayload = {
  id: "crs-1",
  title: "Hausa Foundations",
  description:
    'This course, titled "Hausa Foundations," is designed for beginners eager to learn the basics of Hausa. It covers essential vocabulary, pronunciation, and cultural insights, making it perfect for travelers, students, and anyone interested in the rich heritage of the Hausa-speaking regions.',
  language: "Hausa",
  difficulty: "Beginner",
  durationWeeks: "8",
  access: "Included in subscription",
  learningGoals:
    "Introduce yourself confidently\nUse common greetings\nRecognize the Hausa alphabet\nHold a simple market conversation",
  status: "Published",
};

const normalizeAccess = (
  access?: CourseAccessOption,
  accessType?: string,
): CourseAccessOption => {
  if (access) return access;
  if (accessType === "One-time purchase") return "One-time purchase";
  if (accessType === "Free / Trial") return "Free / Trial";
  return "Included in subscription";
};

const normalizeDuration = (
  durationWeeks?: string | number,
  duration?: string,
): string => {
  if (durationWeeks !== undefined && durationWeeks !== "") {
    return String(durationWeeks);
  }
  if (duration) {
    const match = duration.match(/\d+/);
    if (match) return match[0];
  }
  return "8";
};

const EditCourseModal: React.FC<EditCourseModalProps> = ({
  course: propCourse,
  languageOptions = DEFAULT_LANGUAGE_OPTIONS,
  difficultyOptions = DEFAULT_DIFFICULTY_OPTIONS,
  accessOptions = DEFAULT_ACCESS_OPTIONS,
  onSaveDraft,
  onSaveChanges,
}) => {
  const { modals, modalData, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.editCourseModal);

  const contextCourse = modalData.editCourseModal?.course as
    EditableCoursePayload | undefined;
  const activeCourse = contextCourse || propCourse || DEFAULT_COURSE;

  const [title, setTitle] = useState(activeCourse.title);
  const [description, setDescription] = useState(
    activeCourse.description ?? DEFAULT_COURSE.description ?? "",
  );
  const [language, setLanguage] = useState(activeCourse.language || "Hausa");
  const [difficulty, setDifficulty] = useState<CourseDifficultyLevel>(
    activeCourse.difficulty || activeCourse.level || "Beginner",
  );
  const [durationWeeks, setDurationWeeks] = useState(
    normalizeDuration(activeCourse.durationWeeks, activeCourse.duration),
  );
  const [access, setAccess] = useState<CourseAccessOption>(
    normalizeAccess(activeCourse.access, activeCourse.accessType),
  );
  const [learningGoals, setLearningGoals] = useState(
    activeCourse.learningGoals ?? DEFAULT_COURSE.learningGoals ?? "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(activeCourse.title);
    setDescription(activeCourse.description ?? "");
    setLanguage(activeCourse.language || "Hausa");
    setDifficulty(activeCourse.difficulty || activeCourse.level || "Beginner");
    setDurationWeeks(
      normalizeDuration(activeCourse.durationWeeks, activeCourse.duration),
    );
    setAccess(normalizeAccess(activeCourse.access, activeCourse.accessType));
    setLearningGoals(activeCourse.learningGoals ?? "");
    setErrorMessage(null);
  }, [isOpen, activeCourse]);

  const handleToggleModal = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    toggleModal("editCourseModal");
  };

  const buildPayload = (
    status: "Draft" | "Published" | "Archived",
  ): EditCourseFormValues => ({
    id: activeCourse.id,
    title: title.trim(),
    description: description.trim(),
    language,
    difficulty,
    durationWeeks: durationWeeks.trim(),
    access,
    learningGoals: learningGoals.trim(),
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim() || !language) {
      setErrorMessage("Please provide a course title and select a language.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveChanges?.(buildPayload(activeCourse.status || "Published"));
      handleToggleModal();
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
      } fixed inset-0 z-30 items-center justify-center p-4`}
    >
      <button
        type="button"
        aria-label="Close edit course modal"
        onClick={handleToggleModal}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex max-h-[92vh] w-full max-w-[640px] flex-col overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div>
            <p className="font-inter text-[10px] font-medium tracking-wider text-[#817B8D] uppercase">
              EDIT COURSE
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              {activeCourse.title}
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
          onSubmit={handleSubmit}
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
            id="edit-course-title"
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
              htmlFor="edit-course-description"
              className="mb-1 block font-inter text-xs font-medium text-[#27232F]"
            >
              Description
            </label>
            <textarea
              id="edit-course-description"
              rows={4}
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setDescription(e.target.value)
              }
              placeholder="Describe the course and who it is for..."
              className="w-full resize-none rounded-[8px] border border-[#D3CCDF] bg-white px-3.5 py-2.5 font-inter text-xs leading-relaxed text-[#27232F] placeholder:text-[#817B8D]/70 focus:border-[#4F3480] focus:outline-none"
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
                id="edit-course-duration"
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

          <div className="border-b border-[#E1DDE7] pb-4">
            <label
              htmlFor="edit-course-learning-goals"
              className="mb-1 block font-inter text-xs font-medium text-[#27232F]"
            >
              Learning goals
            </label>
            <textarea
              id="edit-course-learning-goals"
              rows={4}
              value={learningGoals}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setLearningGoals(e.target.value)
              }
              placeholder="List key learning outcomes..."
              className="w-full resize-none rounded-[8px] border border-[#D3CCDF] bg-white px-3.5 py-2.5 font-inter text-xs leading-relaxed text-[#27232F] placeholder:text-[#817B8D]/70 focus:border-[#4F3480] focus:outline-none"
            />
            <p className="mt-1 font-inter text-[11px] text-[#716B82]">
              Examples: Greetings, Alphabet, Introductions, Market Conversations, Travel.
            </p>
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
                "cursor-pointer rounded-[8px] border border-[#D3CCDF] bg-white px-4 py-2 font-inter text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]",
                isSubmitting && "cursor-not-allowed opacity-50",
              )}
            >
              Save draft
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

export default EditCourseModal;
