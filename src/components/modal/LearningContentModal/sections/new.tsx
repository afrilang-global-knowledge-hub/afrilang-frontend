"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createUnitLearningContent,
  type CreateLearningContentDTO,
  type LearningContentRecord,
  type LearningContentStatusEnum,
} from "../../../../../api/levelsUnits";
import CustomTextInput from "../../../ui/customtextinput";
import CustomTextarea from "../../../ui/CustomTextarea";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import { cn } from "../../../../../lib/cn";

export interface NewLearningContentProps {
  unitId: string;
  levelId: string;
  nextDisplayOrder: number;
  onCancel: () => void;
  onCreated: (created: LearningContentRecord) => void;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const STATUS_OPTIONS: DropdownOption[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

const normalizeStatus = (value: unknown): LearningContentStatusEnum => {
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

const NewLearningContentSection: React.FC<NewLearningContentProps> = ({
  unitId,
  nextDisplayOrder,
  onCancel,
  onCreated,
}) => {
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [description, setDescription] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [status, setStatus] = useState<LearningContentStatusEnum>("DRAFT");
  const [displayOrder, setDisplayOrder] = useState(String(nextDisplayOrder));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setText("");
    setTranslation("");
    setDescription("");
    setAudioUrl("");
    setStatus("DRAFT");
    setDisplayOrder(String(nextDisplayOrder));
    setErrorMessage(null);
  }, [unitId, nextDisplayOrder]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedText = text.trim();
    if (!trimmedText) {
      const msg = "Please enter the word or phrase text.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (trimmedText.length > 255) {
      const msg = "Text must be 255 characters or fewer.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (!unitId || !UUID_REGEX.test(unitId)) {
      const msg = "Missing or invalid unit ID.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    const trimmedAudioUrl = audioUrl.trim();
    if (status === "PUBLISHED" && !trimmedAudioUrl) {
      const msg = "Audio URL is required to publish learning content.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    if (trimmedAudioUrl) {
      try {
        const parsed = new URL(trimmedAudioUrl);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          const msg = "Audio URL must start with http:// or https://.";
          setErrorMessage(msg);
          toast.error(msg);
          return;
        }
      } catch {
        const msg = "Please enter a valid audio URL.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }
    }

    let parsedOrder: number | undefined;
    const trimmedOrder = displayOrder.trim();
    if (trimmedOrder !== "") {
      const num = Number(trimmedOrder);
      if (!Number.isInteger(num) || num < 1) {
        const msg = "Display order must be a whole number starting from 1.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }
      parsedOrder = num;
    }

    const payload: CreateLearningContentDTO = {
      text: trimmedText,
      ...(translation.trim() ? { translation: translation.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(trimmedAudioUrl ? { audioUrl: trimmedAudioUrl } : {}),
      status,
      ...(parsedOrder !== undefined ? { displayOrder: parsedOrder } : {}),
    };

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await createUnitLearningContent(unitId, payload);
      const created: LearningContentRecord = response?.data ?? {
        id: `temp-${Date.now()}`,
        unitId,
        text: payload.text,
        translation: payload.translation ?? null,
        description: payload.description ?? null,
        audioUrl: payload.audioUrl ?? null,
        status: payload.status ?? "DRAFT",
        displayOrder: payload.displayOrder ?? nextDisplayOrder,
      };

      toast.success(response?.message || "Learning content added.");
      onCreated(created);
    } catch (error) {
      const msg = extractErrorMessage(
        error,
        "Unable to save learning content. Please try again.",
      );
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      id="new-learning-content-form"
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[12px] border border-[#E6E1F0] bg-white p-4"
    >
      <CustomTextInput
        id="learning-content-text"
        label="Word or phrase"
        type="text"
        maxLength={255}
        value={text}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setText(e.target.value)}
        placeholder="Ndewo!"
        labelClassName="mb-1 text-xs font-medium text-[#27232F]"
        inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
        placeholderColor="placeholder:text-[#817B8D]/70"
      />

      <CustomTextInput
        id="learning-content-translation"
        label="Translation"
        type="text"
        value={translation}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setTranslation(e.target.value)
        }
        placeholder="Hello!"
        labelClassName="mb-1 text-xs font-medium text-[#27232F]"
        inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
        placeholderColor="placeholder:text-[#817B8D]/70"
      />

      <CustomTextarea
        id="learning-content-description"
        label="Description"
        rows={3}
        value={description}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
          setDescription(e.target.value)
        }
        placeholder="A warm greeting you can use at any time of day."
        labelClassName="mb-1 text-xs font-medium text-[#27232F]"
        textareaClassName="rounded-[8px] border-[#D3CCDF] bg-white focus-within:border-[#4F3480]"
        inputClassName="h-auto px-3.5 py-2.5 text-xs leading-relaxed text-[#27232F] placeholder:text-[#817B8D]/70"
      />

      <CustomTextInput
        id="learning-content-audio-url"
        label="Audio URL"
        type="url"
        value={audioUrl}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAudioUrl(e.target.value)}
        placeholder="https://example.com/audio.mp3"
        labelClassName="mb-1 text-xs font-medium text-[#27232F]"
        inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
        placeholderColor="placeholder:text-[#817B8D]/70"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#27232F]">Status</label>
          <Dropdown
            options={STATUS_OPTIONS}
            value={status}
            onChange={(val) => setStatus(normalizeStatus(val))}
            bgColor="bg-white"
            borderColor="border-[#D3CCDF]"
            activeBorderColor="border-[#4F3480]"
            textColor="text-[#27232F]"
            chevronColor="text-[#4B5563]"
          />
        </div>

        <CustomTextInput
          id="learning-content-display-order"
          label="Display order"
          type="number"
          min={1}
          step={1}
          value={displayOrder}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setDisplayOrder(e.target.value)
          }
          placeholder="1"
          labelClassName="mb-1 text-xs font-medium text-[#27232F]"
          inputClassName="rounded-[8px] border-[#D3CCDF] focus-within:border-[#4F3480] focus-within:ring-[#4F3480] [&_input]:h-10 [&_input]:px-3.5 [&_input]:text-xs"
          placeholderColor="placeholder:text-[#817B8D]/70"
        />
      </div>

      {errorMessage && <p className="text-xs text-[#9E2D22]">{errorMessage}</p>}

      <div className="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onCancel}
          className={cn(
            "cursor-pointer rounded-[8px] border border-[#C6C1D0] bg-white px-4 py-2 text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]",
            isSubmitting && "cursor-not-allowed opacity-50",
          )}
        >
          Back to Content
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "cursor-pointer rounded-[8px] bg-[#4F3480] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3F2868]",
            isSubmitting && "cursor-not-allowed opacity-60",
          )}
        >
          {isSubmitting ? "Saving..." : "Save Content"}
        </button>
      </div>
    </form>
  );
};

export default NewLearningContentSection;
