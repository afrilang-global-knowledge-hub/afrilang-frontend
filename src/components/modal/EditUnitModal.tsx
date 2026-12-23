"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { useSettingModal } from "../../../contexts/modal-setting";
import CustomTextInput from "../ui/customtextinput";
import CustomTextarea from "../ui/CustomTextarea";
import Dropdown, { DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../lib/cn";

export type EditUnitTypeOption = "Video" | "Interactive" | "Audio";

export interface EditUnitModalData {
  id: string;
  title: string;
  mediaType?: string;
  durationMinutes?: number;
  internalNotes?: string;
}

export interface EditUnitFormValues {
  levelId: string;
  unitId: string;
  title: string;
  unitType: EditUnitTypeOption;
  estimatedDurationMinutes: number;
  internalNotes: string;
}

export interface EditUnitModalProps {
  onSaveUnit?: (values: EditUnitFormValues) => Promise<void> | void;
}

const UNIT_TYPE_OPTIONS: DropdownOption[] = [
  { value: "Video", label: "Video" },
  { value: "Interactive", label: "Interactive" },
  { value: "Audio", label: "Audio" },
];

const EditUnitModal: React.FC<EditUnitModalProps> = ({ onSaveUnit }) => {
  const { modals, modalData, closeModal } = useSettingModal();
  const isOpen = Boolean(modals.editUnitModal);

  const activeLevelId = (modalData.editUnitModal?.levelId as string | undefined) ?? "";
  const activeUnit = modalData.editUnitModal?.unit as EditUnitModalData | undefined;

  const [title, setTitle] = useState("");
  const [unitType, setUnitType] = useState<string>("");
  const [duration, setDuration] = useState<string>("5");
  const [internalNotes, setInternalNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(activeUnit?.title ?? "");
    setUnitType(activeUnit?.mediaType ?? "");
    setDuration(String(activeUnit?.durationMinutes ?? 5));
    setInternalNotes(activeUnit?.internalNotes ?? "");
    setErrorMessage(null);
  }, [isOpen, activeUnit]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("editUnitModal");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!activeUnit) return;

    if (!title.trim()) {
      setErrorMessage("Please enter a unit title.");
      return;
    }

    if (!unitType) {
      setErrorMessage("Please select a unit type.");
      return;
    }

    const parsedDuration = Math.max(1, Number.parseInt(duration, 10) || 5);

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await onSaveUnit?.({
        levelId: activeLevelId,
        unitId: activeUnit.id,
        title: title.trim(),
        unitType: unitType as EditUnitTypeOption,
        estimatedDurationMinutes: parsedDuration,
        internalNotes: internalNotes.trim(),
      });
      handleClose();
    } catch {
      setErrorMessage("Unable to update unit. Please try again.");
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
        aria-label="Close edit unit modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex h-[96vh] max-h-[820px] w-full max-w-[600px] flex-col overflow-hidden rounded-[12px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-8 py-5">
          <div>
            <p className="font-inter text-[10px] font-medium text-[#817B8D]">edit Unit</p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Edit Unit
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
              <h3 className="text-sm font-semibold text-[#27232F]">Unit Details</h3>
              <p className="mt-0.5 text-xs text-[#817B8D]">
                Please provide the necessary information for the unit.
              </p>
            </div>

            <CustomTextInput
              id="edit-unit-title"
              label="Unit title"
              type="text"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              placeholder="Enter Unit title"
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
              placeholderColor="placeholder:text-[#817B8D]/70"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="[&_button]:h-10">
                <label
                  htmlFor="edit-unit-type"
                  className="mb-1 block text-xs font-medium text-[#27232F]"
                >
                  Unit type
                </label>
                <Dropdown
                  options={UNIT_TYPE_OPTIONS}
                  value={unitType}
                  onChange={setUnitType}
                  placeholder="Select an option"
                  bgColor="bg-white"
                  borderColor="border-[#D3CCDF]"
                  activeBorderColor="border-[#4F3480]"
                  textColor="text-[#27232F]"
                  chevronColor="text-[#4B5563]"
                />
              </div>

              <CustomTextInput
                id="edit-unit-duration"
                label="Estimated duration"
                type="number"
                min={1}
                value={duration}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setDuration(e.target.value)
                }
                placeholder="5"
                labelClassName="mb-1 text-xs font-medium text-[#27232F]"
                inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                rightChild={
                  <span className="mr-3.5 shrink-0 text-xs text-[#817B8D]">minutes</span>
                }
              />
            </div>

            <CustomTextarea
              id="edit-unit-internal-notes"
              label="Internal notes"
              rows={7}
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

export default EditUnitModal;
