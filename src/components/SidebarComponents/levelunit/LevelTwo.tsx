"use client";

import React from "react";
import { FiArrowDown, FiArrowUp, FiCheck, FiPlus, FiX } from "react-icons/fi";
import { Card, DragGripSixDots, UnitGripSingleColumn } from "./Card";
import { cn } from "../../../../lib/cn";
import { PiDiamondFill } from "react-icons/pi";
import Image from "next/image";
import { useSettingModal } from "../../../../contexts/modal-setting";

export type LevelPublishStatus = "Published" | "Unpublished" | "Draft";

export interface UnitChecklistFlags {
  whatYoullLearn: boolean;
  unitGuide: boolean;
  drill: boolean;
}

export interface LevelUnitItem {
  id: string;
  indexLabel: string;
  title: string;
  mediaType: "Video" | "Interactive" | "Audio" | string;
  durationMinutes: number;
  status: "Published" | "Unpublished";
  checklist: UnitChecklistFlags;
}

export interface CulturalGemItem {
  title: string;
  quote: string;
  added: boolean;
}

export interface LevelBlockData {
  id: string;
  orderLabel: string;
  title: string;
  subtitle: string;
  status: LevelPublishStatus;
  culturalGem: CulturalGemItem;
  units: LevelUnitItem[];
}

export interface LevelCardProps {
  level: LevelBlockData;
  className?: string;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onMoveUp?: (levelId: string) => void;
  onMoveDown?: (levelId: string) => void;
  onEditLevel?: (level: LevelBlockData) => void;
  onDeleteLevel?: (level: LevelBlockData) => void;
  onEditCulturalGem?: (level: LevelBlockData) => void;
  onAddUnit?: (level: LevelBlockData) => void;
  onMoveUnitUp?: (levelId: string, unitId: string) => void;
  onMoveUnitDown?: (levelId: string, unitId: string) => void;
  onEditUnit?: (level: LevelBlockData, unit: LevelUnitItem) => void;
  onDeleteUnit?: (level: LevelBlockData, unit: LevelUnitItem) => void;
  onToggleUnitFlag?: (
    levelId: string,
    unitId: string,
    flag: keyof UnitChecklistFlags,
  ) => void;
}

export const LEVEL_TWO_DEFAULT: LevelBlockData = {
  id: "lvl-1",
  orderLabel: "01",
  title: "Greetings & Introductions",
  subtitle: "Essential greetings and introducing yourself.",
  status: "Published",
  culturalGem: {
    title: "Cultural gem",
    quote: "“Ndewo” is more than hello.",
    added: true,
  },
  units: [
    {
      id: "unit-1-1",
      indexLabel: "1.1",
      title: "Welcome to Hausa",
      mediaType: "Video",
      durationMinutes: 6,
      status: "Published",
      checklist: { whatYoullLearn: true, unitGuide: true, drill: true },
    },
    {
      id: "unit-1-2",
      indexLabel: "1.1",
      title: "Common Greetings",
      mediaType: "Interactive",
      durationMinutes: 12,
      status: "Published",
      checklist: { whatYoullLearn: false, unitGuide: false, drill: false },
    },
    {
      id: "unit-1-3",
      indexLabel: "1.1",
      title: "Introduce Yourself",
      mediaType: "Audio",
      durationMinutes: 9,
      status: "Published",
      checklist: { whatYoullLearn: false, unitGuide: false, drill: false },
    },
  ],
};

const statusBadgeClass = (status: string): string => {
  if (status.toLowerCase() === "published") {
    return "bg-[#DFF3E8] text-[#16623D]";
  }
  return "bg-[#ECE9F2] text-[#6E687D]";
};

export const LevelBlockCard: React.FC<LevelCardProps> = ({
  level,
  className,
  canMoveUp = true,
  canMoveDown = true,
  onMoveUp,
  onMoveDown,
  onEditLevel,
  onDeleteLevel,
  onEditCulturalGem,
  onAddUnit,
  onMoveUnitUp,
  onMoveUnitDown,
  onEditUnit,
  onDeleteUnit,
  onToggleUnitFlag,
}) => {
  const { toggleModal } = useSettingModal();

  const handleCulturalGemButtonClick = () => {
    onEditCulturalGem?.(level);
    toggleModal(level.culturalGem.added ? "editGemModal" : "createUnitModal", {
      levelId: level.id,
      culturalGem: level.culturalGem,
    });
  };

  const handleEditLevelClick = () => {
    onEditLevel?.(level);
    toggleModal("editLevelModal", { level });
  };

  return (
    <Card
      bgColor="bg-white"
      borderColor="border-[#E6E1F0]"
      className={cn("overflow-hidden font-inter", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3">
          <DragGripSixDots className="shrink-0 cursor-grab" />
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] bg-[#EFEBF7] text-xs font-semibold text-[#4F3480]">
            {level.orderLabel}
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-[#27232F]">{level.title}</h2>
            <p className="text-[10px] text-[#817B8D]">{level.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              toggleModal(
                level.status === "Published"
                  ? "unpublishLevelModal"
                  : "publishLevelModal",
                { level },
              )
            }
            className={cn(
              "mr-1 inline-flex cursor-pointer items-center rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-85",
              statusBadgeClass(level.status),
            )}
          >
            {level.status}
          </button>

          <button
            type="button"
            disabled={!canMoveUp}
            onClick={() => onMoveUp?.(level.id)}
            aria-label="Move level up"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-[#E5E0EE] bg-white text-[#6E687D] transition-colors hover:bg-[#FAF9FC] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiArrowUp className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            disabled={!canMoveDown}
            onClick={() => onMoveDown?.(level.id)}
            aria-label="Move level down"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-[#E5E0EE] bg-white text-[#6E687D] transition-colors hover:bg-[#FAF9FC] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiArrowDown className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleEditLevelClick}
            className="h-7 cursor-pointer rounded-[8px] border border-[#DDD7E8] bg-white px-3 text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]"
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => {
              onDeleteLevel?.(level);
              toggleModal("deleteLevelModal", { level });
            }}
            className="h-7 cursor-pointer rounded-[7px] bg-[#C93B2B] px-3 text-xs font-medium text-white transition-colors hover:bg-[#AE3123]"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="border-t border-[#EFEBF5] px-5 py-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#27232F]">Level learning content</p>
            <p className="text-[10px] text-[#817B8D]">
              Add learner guidance that appears alongside this Level.
            </p>
          </div>

          <span
            className={cn(
              "rounded-[6px] px-2 py-0.5 font-inter text-[10px] font-normal",
              level.culturalGem.added
                ? "bg-[#F7F5F9] text-[#4F3480]"
                : "bg-[#F0EDF4] text-[#705B98]",
            )}
          >
            {level.culturalGem.added ? "Added" : "Not Added"}
          </span>
        </div>

        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-[10px] border px-4 py-3",
            level.culturalGem.added
              ? "border-[#9281B0] bg-[#F7F5F9]"
              : "border-[#DFDCE5] bg-[#FFFFFF]",
          )}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#4F3480] text-white">
              <PiDiamondFill className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#27232F]">
                {level.culturalGem.title}
              </p>
              <p className="text-[11px] text-[#7D768C]">{level.culturalGem.quote}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCulturalGemButtonClick}
            className="cursor-pointer text-xs font-medium text-[#4F3480] hover:underline"
          >
            {level.culturalGem.added ? "Edit" : "Add"}
          </button>
        </div>
      </div>

      <div className="divide-y divide-[#EFEBF5] border-t border-[#EFEBF5] bg-[#FAF9FB]">
        {level.units.map((unit, unitIndex) => (
          <div
            key={unit.id}
            className="flex flex-wrap items-center justify-between gap-4 py-3.5 pr-5 pl-12 sm:flex-nowrap"
          >
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex items-center gap-3 pt-1">
                <UnitGripSingleColumn className="shrink-0 cursor-grab" />
                <span className="w-6 text-[11px] text-[#9A93A8]">{unit.indexLabel}</span>
              </div>

              <div className="min-w-0">
                <h3 className="text-[13px] font-semibold text-[#27232F]">{unit.title}</h3>
                <p className="mt-0.5 text-[11px] text-[#817B8D]">
                  {unit.mediaType} · {unit.durationMinutes} min
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ["whatYoullLearn", "What you'll learn"],
                      ["unitGuide", "Unit guide"],
                      ["drill", "Drill"],
                    ] as const
                  ).map(([key, label]) => {
                    const active = unit.checklist[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          onToggleUnitFlag?.(level.id, unit.id, key);
                          if (key === "whatYoullLearn") {
                            toggleModal("unitLearnModal", {
                              levelId: level.id,
                              levelTitle: level.title,
                              unit,
                            });
                          } else if (key === "unitGuide") {
                            toggleModal("unitGuideModal", {
                              levelId: level.id,
                              levelTitle: level.title,
                              unit,
                            });
                          } else if (key === "drill") {
                            toggleModal("unitDrillModal", {
                              levelId: level.id,
                              levelTitle: level.title,
                              unit,
                            });
                          }
                        }}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-[6px] border px-2 py-0.5 text-[11px] transition-colors",
                          active
                            ? "border-[#D5CCE8] bg-[#F4F0FA] font-medium text-[#4F3480]"
                            : "border-[#E5E0EE] bg-white text-[#6E687D] hover:bg-[#FAF9FC]",
                        )}
                      >
                        {active ? (
                          <FiCheck className="h-3 w-3" />
                        ) : (
                          <FiPlus className="h-3 w-3" />
                        )}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  toggleModal(
                    unit.status === "Published"
                      ? "unpublishUnitModal"
                      : "publishUnitModal",
                    { levelId: level.id, unit },
                  )
                }
                className={cn(
                  "mr-2 inline-flex cursor-pointer items-center rounded-[6px] px-3 py-1.5 text-[11px] font-medium transition-opacity hover:opacity-85",
                  statusBadgeClass(unit.status),
                )}
              >
                {unit.status}
              </button>

              <button
                type="button"
                disabled={unitIndex === 0}
                onClick={() => onMoveUnitUp?.(level.id, unit.id)}
                aria-label="Move unit up"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[#E5E0EE] bg-white text-[#6E687D] hover:bg-[#FAF9FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiArrowUp className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                disabled={unitIndex === level.units.length - 1}
                onClick={() => onMoveUnitDown?.(level.id, unit.id)}
                aria-label="Move unit down"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[#E5E0EE] bg-white text-[#6E687D] hover:bg-[#FAF9FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onEditUnit?.(level, unit);
                  toggleModal("editUnitModal", { levelId: level.id, unit });
                }}
                aria-label={`Edit ${unit.title}`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[5px] border border-[#E5E0EE] bg-white text-[#4F3480] hover:bg-[#FAF9FC]"
              >
                <Image
                  src="/sidebar/pen.svg"
                  alt="pen logo"
                  width={12}
                  height={12}
                  priority
                  className="h-3.5 w-3.5 object-contain"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  onDeleteUnit?.(level, unit);
                  toggleModal("deleteUnitModal", { levelId: level.id, unit });
                }}
                aria-label={`Delete ${unit.title}`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] bg-[#C93B2B] text-white hover:bg-[#AE3123]"
              >
                <FiX className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-[#EFEBF5] px-5 py-3.5 text-center">
        <button
          type="button"
          onClick={() => onAddUnit?.(level)}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#4F3480] hover:underline"
        >
          <FiPlus className="h-3.5 w-3.5" />
          <span>Add Unit to this Level</span>
        </button>
      </div>
    </Card>
  );
};

const LevelTwo: React.FC<Omit<LevelCardProps, "level"> & { level?: LevelBlockData }> = ({
  level = LEVEL_TWO_DEFAULT,
  ...props
}) => {
  return <LevelBlockCard level={level} {...props} />;
};

export default LevelTwo;
