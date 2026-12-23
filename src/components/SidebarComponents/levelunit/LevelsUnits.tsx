"use client";

import React, { useCallback, useMemo, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useSettingModal } from "../../../../contexts/modal-setting";
import LevelOne, { CourseOptionItem } from "./LevelOne";
import LevelTwo, {
  LEVEL_TWO_DEFAULT,
  LevelBlockData,
  LevelUnitItem,
  UnitChecklistFlags,
} from "./LevelTwo";
import LevelThree, { LEVEL_THREE_DEFAULT } from "./LevelThree";
import { cn } from "../../../../lib/cn";

export interface LevelsUnitsCourse extends CourseOptionItem {
  levels?: LevelBlockData[];
}

export interface LevelsUnitsProps {
  courses?: LevelsUnitsCourse[];
  selectedCourseId?: string;
  onCourseChange?: (courseId: string) => void;
  onCreateLevelClick?: (courseId: string) => void;
  onEditLevel?: (level: LevelBlockData) => void;
  onDeleteLevel?: (level: LevelBlockData) => void;
  onEditCulturalGem?: (level: LevelBlockData) => void;
  onAddUnit?: (level: LevelBlockData) => void;
  onEditUnit?: (level: LevelBlockData, unit: LevelUnitItem) => void;
  onDeleteUnit?: (level: LevelBlockData, unit: LevelUnitItem) => void;
  className?: string;
}

const DEFAULT_COURSES: LevelsUnitsCourse[] = [
  {
    id: "crs-hausa",
    code: "HA",
    title: "Hausa Foundations",
    levels: [LEVEL_TWO_DEFAULT, LEVEL_THREE_DEFAULT],
  },
  {
    id: "crs-yoruba",
    code: "YO",
    title: "Yoruba Foundations",
    levels: [LEVEL_TWO_DEFAULT, LEVEL_THREE_DEFAULT],
  },
];

const LevelsUnits: React.FC<LevelsUnitsProps> = ({
  courses = DEFAULT_COURSES,
  selectedCourseId,
  onCourseChange,
  onCreateLevelClick,
  onEditLevel,
  onDeleteLevel,
  onEditCulturalGem,
  onAddUnit,
  onEditUnit,
  onDeleteUnit,
  className,
}) => {
  const { toggleModal } = useSettingModal();

  const [activeCourseId, setActiveCourseId] = useState<string>(
    selectedCourseId ?? courses[0]?.id ?? "",
  );

  const currentCourse = useMemo(
    () => courses.find((c) => c.id === activeCourseId) ?? courses[0],
    [courses, activeCourseId],
  );

  const [levels, setLevels] = useState<LevelBlockData[]>(
    currentCourse?.levels ?? [LEVEL_TWO_DEFAULT, LEVEL_THREE_DEFAULT],
  );

  const handleSelectCourse = (nextId: string) => {
    setActiveCourseId(nextId);
    onCourseChange?.(nextId);
    const found = courses.find((c) => c.id === nextId);
    if (found?.levels) {
      setLevels(found.levels);
    }
  };

  const handleOpenCreateLevel = useCallback(() => {
    const courseId = currentCourse?.id ?? "";
    onCreateLevelClick?.(courseId);
    toggleModal("createLevelModal", { courseId });
  }, [currentCourse?.id, onCreateLevelClick, toggleModal]);

  const moveLevel = (levelId: string, direction: -1 | 1) => {
    setLevels((prev) => {
      const idx = prev.findIndex((l) => l.id === levelId);
      const target = idx + direction;
      if (idx === -1 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      if (!item) return prev;
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const moveUnit = (levelId: string, unitId: string, direction: -1 | 1) => {
    setLevels((prev) =>
      prev.map((lvl) => {
        if (lvl.id !== levelId) return lvl;
        const idx = lvl.units.findIndex((u) => u.id === unitId);
        const target = idx + direction;
        if (idx === -1 || target < 0 || target >= lvl.units.length) return lvl;
        const copy = [...lvl.units];
        const [item] = copy.splice(idx, 1);
        if (!item) return lvl;
        copy.splice(target, 0, item);
        return { ...lvl, units: copy };
      }),
    );
  };

  const toggleUnitFlag = (
    levelId: string,
    unitId: string,
    flag: keyof UnitChecklistFlags,
  ) => {
    setLevels((prev) =>
      prev.map((lvl) => {
        if (lvl.id !== levelId) return lvl;
        return {
          ...lvl,
          units: lvl.units.map((u) =>
            u.id === unitId
              ? {
                  ...u,
                  checklist: { ...u.checklist, [flag]: !u.checklist[flag] },
                }
              : u,
          ),
        };
      }),
    );
  };

  const summaryCounts = useMemo(() => {
    const levelCount = levels.length;
    const unitCount = levels.reduce((acc, lvl) => acc + lvl.units.length, 0);
    const publishedCount = levels.reduce((acc, lvl) => {
      const lvlPub = lvl.status === "Published" ? 1 : 0;
      const unitPub = lvl.units.filter((u) => u.status === "Published").length;
      return acc + lvlPub + unitPub;
    }, 0);

    return { levelCount, unitCount, publishedCount };
  }, [levels]);

  const [firstLevel, secondLevel] = levels;

  return (
    <section className={cn("w-full font-inter", className)}>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-inter text-[11px] font-medium tracking-wider text-[#3F2A66] uppercase">
            LEARNING MANAGEMENT
          </p>
          <h1 className="mt-1 font-fraunces text-[32px] leading-tight font-bold text-[#211D19]">
            Levels &amp; Units
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Structure course content and control what learners can access.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateLevel}
          className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#4F3480] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#3F2868]"
        >
          <FiPlus className="h-3.5 w-3.5" />
          <span>Create Level</span>
        </button>
      </div>

      <div className="space-y-5">
        <LevelOne
          courses={courses}
          selectedCourseId={currentCourse?.id ?? ""}
          levelsCount={summaryCounts.levelCount}
          unitsCount={summaryCounts.unitCount}
          publishedCount={summaryCounts.publishedCount}
          onCourseChange={handleSelectCourse}
        />

        {firstLevel && (
          <LevelTwo
            level={firstLevel}
            canMoveUp={false}
            canMoveDown={levels.length > 1}
            onMoveUp={(id) => moveLevel(id, -1)}
            onMoveDown={(id) => moveLevel(id, 1)}
            onEditLevel={onEditLevel}
            onDeleteLevel={onDeleteLevel}
            onEditCulturalGem={onEditCulturalGem}
            onAddUnit={onAddUnit}
            onMoveUnitUp={(lvlId, uId) => moveUnit(lvlId, uId, -1)}
            onMoveUnitDown={(lvlId, uId) => moveUnit(lvlId, uId, 1)}
            onEditUnit={onEditUnit}
            onDeleteUnit={onDeleteUnit}
            onToggleUnitFlag={toggleUnitFlag}
          />
        )}

        {secondLevel && (
          <LevelThree
            level={secondLevel}
            canMoveUp={true}
            canMoveDown={false}
            onMoveUp={(id) => moveLevel(id, -1)}
            onMoveDown={(id) => moveLevel(id, 1)}
            onEditLevel={onEditLevel}
            onDeleteLevel={onDeleteLevel}
            onEditCulturalGem={onEditCulturalGem}
            onAddUnit={onAddUnit}
            onMoveUnitUp={(lvlId, uId) => moveUnit(lvlId, uId, -1)}
            onMoveUnitDown={(lvlId, uId) => moveUnit(lvlId, uId, 1)}
            onEditUnit={onEditUnit}
            onDeleteUnit={onDeleteUnit}
            onToggleUnitFlag={toggleUnitFlag}
          />
        )}
      </div>
    </section>
  );
};

export default LevelsUnits;
