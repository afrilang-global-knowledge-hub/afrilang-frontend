"use client";

import React, { useEffect, useState } from "react";
import { IoClose } from "react-icons/io5";
import { toast } from "sonner";
import { useSettingModal } from "../../../contexts/modal-setting";
import {
  createChapterUnit,
  type ChapterUnitRecord,
  type CreateChapterUnitDTO,
  type UnitContentType,
  type UnitStatusEnum,
} from "../../../api/levelsUnits";
import CustomTextInput from "../ui/customtextinput";
import CustomTextarea from "../ui/CustomTextarea";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../lib/cn";

export interface AddUnitFormValues {
  levelId: string;
  title: string;
  description: string;
  coverImage: string | null;
  duration: number;
  type: UnitContentType;
  status: UnitStatusEnum;
  displayOrder: number;
  createdUnit?: ChapterUnitRecord;
}

export interface AddUnitModalProps {
  levelId?: string;
  onAddUnit?: (values: AddUnitFormValues) => Promise<void> | void;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const CLOUDINARY_IMAGE_REGEX =
  /^https:\/\/res\.cloudinary\.com\/[^/\s]+\/image\/upload\/.+$/i;

const UNIT_TYPE_OPTIONS: DropdownOption[] = [
  { value: "LESSON", label: "Lesson" },
  { value: "REVIEW", label: "Review" },
];

const UNIT_STATUS_OPTIONS: DropdownOption[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

const normalizeUnitType = (value: unknown): UnitContentType => {
  const upper = String(value ?? "LESSON").toUpperCase();
  return upper === "REVIEW" ? "REVIEW" : "LESSON";
};

const normalizeUnitStatus = (value: unknown): UnitStatusEnum => {
  const upper = String(value ?? "DRAFT").toUpperCase();
  if (upper === "PUBLISHED") return "PUBLISHED";
  if (upper === "ARCHIVED") return "ARCHIVED";
  return "DRAFT";
};

const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === "object" && error !== null) {
    const axiosLike = error as {
      response?: {
        status?: number;
        data?: { message?: string; errors?: Record<string, string[] | string> };
      };
      message?: string;
    };

    const fieldErrors = axiosLike.response?.data?.errors;
    if (fieldErrors && typeof fieldErrors === "object") {
      const flattened = Object.entries(fieldErrors)
        .map(([field, msgs]) =>
          Array.isArray(msgs) ? `${field}: ${msgs.join(", ")}` : `${field}: ${msgs}`,
        )
        .join(" | ");
      if (flattened) return flattened;
    }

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

const AddUnitModal: React.FC<AddUnitModalProps> = ({
  levelId: propLevelId,
  onAddUnit,
}) => {
  const { modals, modalData, closeModal, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.addUnitModal);

  const modalPayload = modalData.addUnitModal as
    | {
        levelId?: string;
        levelTitle?: string;
        unitsCount?: number;
        existingDisplayOrders?: number[];
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? propLevelId ?? "";
  const activeLevelTitle = modalPayload?.levelTitle;

  const existingOrders = new Set<number>(
    Array.isArray(modalPayload?.existingDisplayOrders)
      ? modalPayload.existingDisplayOrders
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && n >= 1)
      : [],
  );

  const computeNextOrder = (): number => {
    let candidate =
      typeof modalPayload?.unitsCount === "number" ? modalPayload.unitsCount + 1 : 1;
    if (candidate < 1) candidate = 1;
    while (existingOrders.has(candidate)) {
      candidate += 1;
    }
    return candidate;
  };

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [duration, setDuration] = useState("5");
  const [displayOrder, setDisplayOrder] = useState("2");
  const [type, setType] = useState<UnitContentType>("LESSON");
  const [status, setStatus] = useState<UnitStatusEnum>("DRAFT");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle("");
    setDescription("");
    setCoverImage("");
    setDuration("5");
    setDisplayOrder(String(computeNextOrder()));
    setType("LESSON");
    setStatus("DRAFT");
    setErrorMessage(null);
  }, [isOpen, activeLevelId, modalPayload?.unitsCount]);

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    closeModal("addUnitModal");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      const msg = "Please enter a unit title.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!activeLevelId || !UUID_REGEX.test(activeLevelId)) {
      const msg = "Missing or invalid chapter/level ID. Please select a level first.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    const trimmedCoverImage = coverImage.trim();
    if (trimmedCoverImage && !CLOUDINARY_IMAGE_REGEX.test(trimmedCoverImage)) {
      const msg =
        "Cover image must be a valid Cloudinary URL (e.g. https://res.cloudinary.com/<cloud>/image/upload/v1/afrilang/images/asking-how.png).";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    const trimmedDuration = duration.trim();
    const parsedDuration = Number(trimmedDuration);
    if (
      trimmedDuration === "" ||
      !Number.isFinite(parsedDuration) ||
      parsedDuration <= 0
    ) {
      const msg = "Duration must be a number greater than 0.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    const trimmedOrder = displayOrder.trim();
    const parsedOrder = Number(trimmedOrder);
    if (trimmedOrder === "" || !Number.isInteger(parsedOrder) || parsedOrder < 1) {
      const msg = "Display order must be a whole number starting from 1.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (existingOrders.has(parsedOrder)) {
      const msg = `Display order ${parsedOrder} is already used by another unit in this level.`;
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    const normalizedType = normalizeUnitType(type);
    const normalizedStatus = normalizeUnitStatus(status);

    setIsSubmitting(true);
    setErrorMessage(null);

    const requestBody: CreateChapterUnitDTO = {
      title: trimmedTitle,
      description: description.trim(),
      ...(trimmedCoverImage ? { coverImage: trimmedCoverImage } : {}),
      estimatedDuration: parsedDuration,
      unitType: normalizedType,
      status: normalizedStatus,
      displayOrder: parsedOrder,
    };

    const formValues: AddUnitFormValues = {
      levelId: activeLevelId,
      title: trimmedTitle,
      description: description.trim(),
      coverImage: trimmedCoverImage || null,
      duration: parsedDuration,
      type: normalizedType,
      status: normalizedStatus,
      displayOrder: parsedOrder,
    };

    try {
      const response = await createChapterUnit(activeLevelId, requestBody);
      const createdUnit = response?.data;

      if (onAddUnit) {
        await onAddUnit({ ...formValues, createdUnit });
      } else {
        toggleModal("addUnitModal", {
          levelId: activeLevelId,
          submitted: true,
          createdUnit,
          unitPayload: formValues,
        });
      }

      toast.success(response?.message || "Unit added successfully.");
      handleClose();
    } catch (error) {
      const msg = extractErrorMessage(error, "Unable to add unit. Please try again.");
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
        aria-label="Close add unit modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div>
            <p className="font-inter text-[10px] font-medium tracking-wider text-[#817B8D] uppercase">
              Add Unit
            </p>
            <h2 className="mt-0.5 font-inter text-lg font-bold text-[#27232F]">
              Add Unit to Level
            </h2>
            {activeLevelTitle && (
              <p className="mt-0.5 text-xs text-[#6E687D]">{activeLevelTitle}</p>
            )}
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
              id="add-unit-title"
              label="Unit title"
              type="text"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              placeholder="Enter unit title"
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
              placeholderColor="placeholder:text-[#817B8D]/70"
            />

            <CustomTextarea
              id="add-unit-description"
              label="Description"
              rows={3}
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setDescription(e.target.value)
              }
              placeholder="Describe what learners will practice in this unit"
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              textareaClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480]"
              inputClassName="h-auto leading-relaxed px-3.5 py-2.5 text-xs text-[#27232F] placeholder:text-[#817B8D]/70"
            />

            <CustomTextInput
              id="add-unit-cover-image"
              label="Cover image (optional)"
              type="url"
              value={coverImage}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCoverImage(e.target.value)
              }
              placeholder="https://res.cloudinary.com/<cloud>/image/upload/v1/afrilang/images/asking-how.png"
              labelClassName="mb-1 text-xs font-medium text-[#27232F]"
              inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
              placeholderColor="placeholder:text-[#817B8D]/70"
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <CustomTextInput
                id="add-unit-duration"
                label="Duration (min)"
                type="number"
                min={1}
                step="any"
                value={duration}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setDuration(e.target.value)
                }
                placeholder="5"
                labelClassName="mb-1 text-xs font-medium text-[#27232F]"
                inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#817B8D]/70"
              />

              <CustomTextInput
                id="add-unit-display-order"
                label="Display order"
                type="number"
                min={1}
                step={1}
                value={displayOrder}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setDisplayOrder(e.target.value)
                }
                placeholder="2"
                labelClassName="mb-1 text-xs font-medium text-[#27232F]"
                inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
                placeholderColor="placeholder:text-[#817B8D]/70"
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-[#27232F]">
                  Type
                </label>
                <Dropdown
                  options={UNIT_TYPE_OPTIONS}
                  value={type}
                  onChange={(val) => setType(normalizeUnitType(val))}
                  bgColor="bg-white"
                  borderColor="border-[#D3CCDF]"
                  activeBorderColor="border-[#4F3480]"
                  textColor="text-[#27232F]"
                  chevronColor="text-[#4B5563]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#27232F]">
                  Status
                </label>
                <Dropdown
                  options={UNIT_STATUS_OPTIONS}
                  value={status}
                  onChange={(val) => setStatus(normalizeUnitStatus(val))}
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
              {isSubmitting ? "Adding..." : "Add Unit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUnitModal;
