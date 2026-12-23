"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { FiPlus } from "react-icons/fi";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../lib/cn";

export type DrillQuestionType = "Multiple choice" | "Single answer";

export interface DrillOptionItem {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface DrillQuestionItem {
  id: string;
  type: DrillQuestionType;
  prompt: string;
  points: number;
  options: DrillOptionItem[];
}

export interface UnitDrillFormValues {
  levelId: string;
  unitId: string;
  passingScore: number;
  attemptsAllowed: string;
  questions: DrillQuestionItem[];
}

export interface UnitDrillModalProps {
  onSaveDrill?: (values: UnitDrillFormValues) => Promise<void> | void;
}

const ATTEMPTS_OPTIONS: DropdownOption[] = [
  { value: "Unlimited", label: "Unlimited" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "5", label: "5" },
];

const QUESTION_TYPE_OPTIONS: DropdownOption[] = [
  { value: "Multiple choice", label: "Multiple choice" },
  { value: "Single answer", label: "Single answer" },
];

const DEFAULT_QUESTIONS: DrillQuestionItem[] = [
  {
    id: "q-1",
    type: "Multiple choice",
    prompt: "How do you greet someone in the morning?",
    points: 10,
    options: [
      { id: "q-1-a", text: "Ina kwana?", isCorrect: true },
      { id: "q-1-b", text: "Sai anjima", isCorrect: false },
    ],
  },
  {
    id: "q-2",
    type: "Single answer",
    prompt: 'Choose the correct response to "Sannu".',
    points: 10,
    options: [
      { id: "q-2-a", text: "Lafiya lau", isCorrect: true },
      { id: "q-2-b", text: "Nagode", isCorrect: false },
    ],
  },
];

const UnitDrillModal: React.FC<UnitDrillModalProps> = ({ onSaveDrill }) => {
  const { modals, modalData, closeModal } = useSettingModal();
  const isOpen = Boolean(modals.unitDrillModal);

  const modalPayload = modalData.unitDrillModal as
    | {
        levelId?: string;
        levelTitle?: string;
        unit?: { id?: string; title?: string };
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? "";
  const activeLevelTitle = modalPayload?.levelTitle ?? "Greetings & Introductions";
  const activeUnitId = modalPayload?.unit?.id ?? "";

  const [passingScore, setPassingScore] = useState<string>("80");
  const [attemptsAllowed, setAttemptsAllowed] = useState<string>("Unlimited");
  const [questions, setQuestions] = useState<DrillQuestionItem[]>(DEFAULT_QUESTIONS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPassingScore("80");
    setAttemptsAllowed("Unlimited");
    setQuestions(DEFAULT_QUESTIONS);
    setErrorMessage(null);
  }, [isOpen, activeUnitId]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("unitDrillModal");
  };

  const totalPoints = questions.reduce((sum, q) => sum + (q.points || 10), 0);

  const handleAddQuestion = () => {
    const nextIndex = questions.length + 1;
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${nextIndex}`,
        type: "Multiple choice",
        prompt: "",
        points: 10,
        options: [
          { id: `opt-${Date.now()}-1`, text: "", isCorrect: true },
          { id: `opt-${Date.now()}-2`, text: "", isCorrect: false },
        ],
      },
    ]);
  };

  const handleQuestionTypeChange = (questionId: string, nextType: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId ? { ...q, type: nextType as DrillQuestionType } : q,
      ),
    );
  };

  const handleQuestionPromptChange = (questionId: string, prompt: string) => {
    setQuestions((prev) => prev.map((q) => (q.id === questionId ? { ...q, prompt } : q)));
  };

  const handleOptionTextChange = (questionId: string, optionId: string, text: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          options: q.options.map((opt) => (opt.id === optionId ? { ...opt, text } : opt)),
        };
      }),
    );
  };

  const handleSelectCorrectOption = (questionId: string, optionId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        return {
          ...q,
          options: q.options.map((opt) => ({
            ...opt,
            isCorrect: opt.id === optionId,
          })),
        };
      }),
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsedScore = Math.min(
      100,
      Math.max(0, Number.parseInt(passingScore, 10) || 80),
    );

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveDrill?.({
        levelId: activeLevelId,
        unitId: activeUnitId,
        passingScore: parsedScore,
        attemptsAllowed,
        questions,
      });
      handleClose();
    } catch {
      setErrorMessage("Unable to publish course drill. Please try again.");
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
        aria-label="Close create unit drill modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex h-[96vh] max-h-[820px] w-full max-w-[600px] flex-col overflow-hidden rounded-[12px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-8 py-5">
          <div>
            <p className="font-inter text-[10px] font-medium tracking-wider text-[#817B8D] uppercase">
              DRILL
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Create a unit drill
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
          <div className="mx-auto w-full max-w-[500px] flex-1 space-y-5 overflow-y-auto px-6 py-7">
            <div>
              <h3 className="text-sm font-semibold text-[#27232F]">Unit drill</h3>
              <p className="mt-0.5 text-xs text-[#817B8D]">
                Create a scored knowledge check for {activeLevelTitle}.
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E5E0EE] bg-white p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CustomTextInput
                  id="unit-drill-passing-score"
                  label="Passing score (%)"
                  type="number"
                  min={0}
                  max={100}
                  value={passingScore}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setPassingScore(e.target.value)
                  }
                  placeholder="80"
                  labelClassName="mb-1 text-xs font-medium text-[#27232F]"
                  inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                />

                <div className="[&_button]:h-10">
                  <label
                    htmlFor="unit-drill-attempts"
                    className="mb-1 block text-xs font-medium text-[#27232F]"
                  >
                    Attempts allowed
                  </label>
                  <Dropdown
                    options={ATTEMPTS_OPTIONS}
                    value={attemptsAllowed}
                    onChange={setAttemptsAllowed}
                    placeholder="Select an option"
                    bgColor="bg-white"
                    borderColor="border-[#D3CCDF]"
                    activeBorderColor="border-[#4F3480]"
                    textColor="text-[#27232F]"
                    chevronColor="text-[#4B5563]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#27232F]">Questions</h3>
                <p className="mt-0.5 text-[11px] text-[#817B8D]">
                  {questions.length} questions · {totalPoints} total points
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddQuestion}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#D3CCDF] bg-white px-3 py-1.5 text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]"
              >
                <FiPlus className="h-3.5 w-3.5" />
                <span>Add question</span>
              </button>
            </div>

            <div className="space-y-4">
              {questions.map((question, index) => (
                <div
                  key={question.id}
                  className="space-y-3 rounded-[12px] border border-[#E5E0EE] bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#4F3480]">
                      Question {index + 1}
                    </span>

                    <div className="w-[150px] [&_button]:h-8 [&_button]:text-xs">
                      <Dropdown
                        options={QUESTION_TYPE_OPTIONS}
                        value={question.type}
                        onChange={(val) => handleQuestionTypeChange(question.id, val)}
                        placeholder="Type"
                        bgColor="bg-white"
                        borderColor="border-[#D3CCDF]"
                        activeBorderColor="border-[#4F3480]"
                        textColor="text-[#27232F]"
                        chevronColor="text-[#4B5563]"
                      />
                    </div>
                  </div>

                  <CustomTextInput
                    id={`drill-question-${question.id}`}
                    placeholder="Enter question prompt"
                    value={question.prompt}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      handleQuestionPromptChange(question.id, e.target.value)
                    }
                    inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                    placeholderColor="placeholder:text-[#817B8D]/70"
                  />

                  <div className="space-y-2.5">
                    {question.options.map((opt) => (
                      <div key={opt.id} className="flex items-center gap-3">
                        <div className="flex-1">
                          <CustomTextInput
                            id={`drill-option-${opt.id}`}
                            placeholder="Enter answer choice"
                            value={opt.text}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              handleOptionTextChange(question.id, opt.id, e.target.value)
                            }
                            inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                            placeholderColor="placeholder:text-[#817B8D]/70"
                          />
                        </div>

                        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] text-[#6E687D]">
                          <input
                            type="radio"
                            name={`correct-${question.id}`}
                            checked={opt.isCorrect}
                            onChange={() =>
                              handleSelectCorrectOption(question.id, opt.id)
                            }
                            className="h-3.5 w-3.5 accent-[#4F3480]"
                          />
                          <span
                            className={cn(opt.isCorrect && "font-medium text-[#27232F]")}
                          >
                            Correct answer
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {errorMessage && (
              <p className="font-inter text-xs text-[#9E2D22]">{errorMessage}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#E1DDE7] bg-white px-8 py-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleClose}
              className={cn(
                "cursor-pointer rounded-[8px] border border-[#C6C1D0] bg-white px-4 py-2 font-inter text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]",
                isSubmitting && "cursor-not-allowed opacity-50",
              )}
            >
              Back
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "cursor-pointer rounded-[8px] bg-[#4F3480] px-4 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#3F2868]",
                isSubmitting && "cursor-not-allowed opacity-60",
              )}
            >
              {isSubmitting ? "Publishing..." : "Publish course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UnitDrillModal;
