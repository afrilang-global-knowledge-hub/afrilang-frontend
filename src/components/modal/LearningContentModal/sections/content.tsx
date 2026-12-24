"use client";

import React, { useState } from "react";
import { FiPlus } from "react-icons/fi";
import { toast } from "sonner";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import {
  updateLearningContent,
  type LearningContentRecord,
  type LearningContentStatusEnum,
} from "../../../../../api/levelsUnits";
import { cn } from "../../../../../lib/cn";

export interface LearningContentListProps {
  items: LearningContentRecord[];
  isLoading: boolean;
  onAddNewClick: () => void;
  onStatusUpdated?: (updated: LearningContentRecord) => void;
}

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

const isValidHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

const contentStatusBadge = (status: string): string => {
  switch (String(status).toUpperCase()) {
    case "PUBLISHED":
      return "bg-[#DFF3E8] text-[#16623D]";
    case "ARCHIVED":
      return "bg-[#FBE3E0] text-[#9E2D22]";
    default:
      return "bg-[#F0EDF4] text-[#4F3480]";
  }
};

const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === "object" && error !== null) {
    const axiosLike = error as {
      response?: { status?: number; data?: { message?: string } };
      message?: string;
    };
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

const ContentSection: React.FC<LearningContentListProps> = ({
  items,
  isLoading,
  onAddNewClick,
  onStatusUpdated,
}) => {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [audioDraftById, setAudioDraftById] = useState<Record<string, string>>({});
  const [audioPromptId, setAudioPromptId] = useState<string | null>(null);

  const commitStatusUpdate = async (
    item: LearningContentRecord,
    nextStatus: LearningContentStatusEnum,
    audioUrlOverride?: string,
  ) => {
    const trimmedAudio = (audioUrlOverride ?? item.audioUrl ?? "").trim();

    if (nextStatus === "PUBLISHED" && !trimmedAudio) {
      setAudioPromptId(item.id);
      setAudioDraftById((prev) => ({
        ...prev,
        [item.id]: prev[item.id] ?? "",
      }));
      toast.error("Add an audio URL before publishing this content.");
      return;
    }

    if (trimmedAudio && !isValidHttpUrl(trimmedAudio)) {
      toast.error("Audio URL must start with http:// or https://.");
      return;
    }

    setUpdatingId(item.id);
    try {
      const payload =
        nextStatus === "PUBLISHED" && trimmedAudio !== (item.audioUrl ?? "")
          ? { status: nextStatus, audioUrl: trimmedAudio }
          : { status: nextStatus };

      const response = await updateLearningContent(item.id, payload);
      const updatedRecord: LearningContentRecord = response?.data ?? {
        ...item,
        status: nextStatus,
        ...(trimmedAudio ? { audioUrl: trimmedAudio } : {}),
      };

      onStatusUpdated?.(updatedRecord);
      setAudioPromptId((prev) => (prev === item.id ? null : prev));
      toast.success(response?.message || "Status updated.");
    } catch (error) {
      toast.error(
        extractErrorMessage(error, "Unable to update learning content status."),
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = async (
    item: LearningContentRecord,
    nextStatusValue: string,
  ) => {
    const nextStatus = normalizeStatus(nextStatusValue);
    const currentStatus = normalizeStatus(item.status);
    if (nextStatus === currentStatus) return;

    await commitStatusUpdate(item, nextStatus);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="h-24 animate-pulse rounded-[12px] border border-[#E6E1F0] bg-white/80 p-4"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-[12px] border border-dashed border-[#CFC7DF] bg-white px-5 py-8 text-center">
        <p className="text-sm font-semibold text-[#27232F]">No learning content yet</p>
        <p className="mt-1 text-xs text-[#6E687D]">
          Add words, phrases, translations, or audio for this unit.
        </p>
        <button
          type="button"
          onClick={onAddNewClick}
          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#4F3480] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3F2868]"
        >
          <FiPlus className="h-3.5 w-3.5" />
          <span>New learning content</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const currentStatus = normalizeStatus(item.status);
        const isUpdating = updatingId === item.id;
        const needsAudioPrompt = audioPromptId === item.id && !item.audioUrl;

        return (
          <div
            key={item.id}
            className="rounded-[12px] border border-[#E6E1F0] bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EFEBF7] text-[11px] font-semibold text-[#4F3480]">
                  {String(item.displayOrder ?? idx + 1).padStart(2, "0")}
                </span>
                <p className="truncate text-sm font-semibold text-[#27232F]">
                  {item.text}
                </p>
              </div>

              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium",
                  contentStatusBadge(currentStatus),
                )}
              >
                {currentStatus}
              </span>
            </div>

            {item.translation && (
              <p className="mt-2 text-xs font-medium text-[#4F3480]">
                {item.translation}
              </p>
            )}

            {item.description && (
              <p className="mt-1 text-xs leading-relaxed text-[#6E687D]">
                {item.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1EDF7] pt-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <p className="truncate text-[11px] text-[#817B8D]">
                  {item.audioUrl || "No audio attached"}
                </p>
                {!item.audioUrl && (
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() =>
                      setAudioPromptId((prev) => (prev === item.id ? null : item.id))
                    }
                    className="shrink-0 cursor-pointer text-[11px] font-medium text-[#4F3480] hover:underline"
                  >
                    {needsAudioPrompt ? "Hide" : "Add audio"}
                  </button>
                )}
              </div>

              <div className="w-[132px] shrink-0">
                <Dropdown
                  options={STATUS_OPTIONS}
                  value={currentStatus}
                  disabled={isUpdating}
                  onChange={(val) => void handleStatusChange(item, val)}
                  bgColor="bg-white"
                  borderColor="border-[#D3CCDF]"
                  activeBorderColor="border-[#4F3480]"
                  textColor="text-[#27232F]"
                  chevronColor="text-[#4B5563]"
                />
              </div>
            </div>

            {needsAudioPrompt && (
              <div className="mt-3 rounded-[10px] border border-[#E5DDF2] bg-[#FAF8FD] p-3">
                <label
                  htmlFor={`audio-url-${item.id}`}
                  className="block text-[11px] font-medium text-[#27232F]"
                >
                  Audio URL required to publish
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id={`audio-url-${item.id}`}
                    type="url"
                    value={audioDraftById[item.id] ?? ""}
                    onChange={(e) =>
                      setAudioDraftById((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    placeholder="https://example.com/audio.mp3"
                    className="h-9 min-w-0 flex-1 rounded-[8px] border border-[#D3CCDF] bg-white px-3 text-xs text-[#27232F] placeholder:text-[#817B8D]/70 focus:border-[#4F3480] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() =>
                      void commitStatusUpdate(
                        item,
                        "PUBLISHED",
                        audioDraftById[item.id] ?? "",
                      )
                    }
                    className="h-9 shrink-0 cursor-pointer rounded-[8px] bg-[#4F3480] px-3 text-xs font-medium text-white transition-colors hover:bg-[#3F2868] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isUpdating ? "Saving..." : "Save & Publish"}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ContentSection;
