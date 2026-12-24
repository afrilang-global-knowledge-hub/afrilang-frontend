"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useSettingModal } from "../../../../contexts/modal-setting";
import { getCourses, type CourseRecord } from "../../../../api/course";
import {
  createChapter,
  getChapters,
  getChapterUnits,
  type ChapterRecord,
  type ChapterUnitRecord,
} from "../../../../api/levelsUnits";
import LevelOne, { CourseOptionItem } from "./LevelOne";
import LevelTwo, { LEVEL_TWO_DEFAULT } from "./LevelTwo";
import LevelThree, { LEVEL_THREE_DEFAULT } from "./LevelThree";
import {
  LevelBlockCard,
  type LevelBlockData,
  type LevelUnitItem,
  type UnitChecklistFlags,
} from "./LevelBlockCard";
import { cn } from "../../../../lib/cn";

const SELECTED_COURSE_STORAGE_KEY = "levelsUnits:selectedCourseId";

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

const ShimmerSurface: React.FC<{
  className?: string;
  children?: React.ReactNode;
}> = ({ className, children }) => (
  <div
    className={cn(
      "relative overflow-hidden rounded-[12px] border border-[#E6E1F0] bg-[#F4F1F9]",
      className,
    )}
  >
    {children}
    <div className="shimmer-sweep pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/75 to-transparent" />
  </div>
);

const LevelsUnitsSkeleton: React.FC = () => (
  <div className="space-y-5" aria-busy="true" aria-label="Loading levels and units">
    <ShimmerSurface className="h-[76px] px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-[8px] bg-[#E5DFEF]" />
          <div className="space-y-2">
            <div className="h-2.5 w-20 rounded bg-[#E5DFEF]" />
            <div className="h-3.5 w-40 rounded bg-[#DDD5EC]" />
          </div>
        </div>
        <div className="hidden h-9 w-[210px] rounded-[8px] bg-[#E5DFEF] sm:block" />
      </div>
    </ShimmerSurface>

    {[0, 1].map((cardIdx) => (
      <ShimmerSurface key={cardIdx} className="p-5">
        <div className="flex items-center justify-between gap-4 border-b border-[#E6E1F0]/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-[7px] bg-[#E5DFEF]" />
            <div className="space-y-2">
              <div className="h-4 w-48 rounded bg-[#DDD5EC]" />
              <div className="h-2.5 w-72 rounded bg-[#E5DFEF]" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-16 rounded-[6px] bg-[#E5DFEF]" />
            <div className="h-7 w-14 rounded-[8px] bg-[#E5DFEF]" />
          </div>
        </div>

        <div className="mt-4 h-[62px] rounded-[10px] bg-[#EAE5F3]" />

        <div className="mt-4 space-y-3">
          <div className="h-14 rounded-[8px] bg-[#EAE5F3]/80" />
          <div className="h-14 rounded-[8px] bg-[#EAE5F3]/80" />
        </div>
      </ShimmerSurface>
    ))}
  </div>
);

const toCourseCode = (course: CourseRecord): string => {
  if (typeof course.language === "object" && course.language?.code) {
    return course.language.code.slice(0, 2).toUpperCase();
  }
  return course.title.slice(0, 2).toUpperCase();
};

const toUnitUiStatus = (status: unknown): "Published" | "Unpublished" =>
  String(status ?? "").toUpperCase() === "PUBLISHED" ? "Published" : "Unpublished";

const mapUnitToLevelUnitItem = (
  unit: ChapterUnitRecord,
  chapterOrder: number,
  index: number,
): LevelUnitItem => {
  const unitOrder = unit.displayOrder ?? index + 1;
  const mediaType =
    String(unit.unitType ?? "LESSON").toUpperCase() === "REVIEW" ? "Review" : "Lesson";

  return {
    id: unit.id,
    indexLabel: `${chapterOrder}.${unitOrder}`,
    title: unit.title,
    mediaType,
    durationMinutes: unit.estimatedDuration ?? 5,
    displayOrder: unitOrder,
    status: toUnitUiStatus(unit.status),
    checklist: {
      whatYoullLearn: Boolean(unit.learnTitle || unit.learnText),
      unitGuide: Boolean(
        unit.guideTitle || unit.guideText || unit.guidePhrase || unit.guideAudioUrl,
      ),
      drill: false,
    },
  };
};

const mapChapterToLevelBlock = (
  chapter: ChapterRecord,
  index: number,
  units: LevelUnitItem[] = [],
): LevelBlockData => {
  const orderNum = chapter.displayOrder ?? index + 1;
  const order = String(orderNum).padStart(2, "0");
  const status = chapter.status?.toUpperCase() === "PUBLISHED" ? "Published" : "Draft";
  const hasGem = Boolean(chapter.gemTitle || chapter.gemText);

  return {
    id: chapter.id,
    orderLabel: order,
    title: chapter.title,
    subtitle: chapter.description ?? "",
    passingPercentage: chapter.passingPercentage ?? 0,
    status,
    culturalGem: {
      title: "Cultural gem",
      quote: chapter.gemTitle ?? "",
      gemTitle: chapter.gemTitle,
      added: hasGem,
    },
    units,
  };
};

const readStoredCourseId = (): string => {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(SELECTED_COURSE_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
};

const writeStoredCourseId = (courseId: string): void => {
  if (typeof window === "undefined" || !courseId) return;
  try {
    window.localStorage.setItem(SELECTED_COURSE_STORAGE_KEY, courseId);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
};

const LevelsUnits: React.FC<LevelsUnitsProps> = ({
  courses,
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
  const { modals, modalData, closeModal, toggleModal } = useSettingModal();

  const [courseList, setCourseList] = useState<LevelsUnitsCourse[]>(courses ?? []);
  const [isLoadingCourses, setIsLoadingCourses] = useState<boolean>(!courses?.length);

  const [activeCourseId, setActiveCourseId] = useState<string>(
    () => selectedCourseId ?? courses?.[0]?.id ?? readStoredCourseId(),
  );

  useEffect(() => {
    if (selectedCourseId) {
      setActiveCourseId(selectedCourseId);
      writeStoredCourseId(selectedCourseId);
    }
  }, [selectedCourseId]);

  const currentCourse = useMemo(
    () =>
      courseList.find((c) => c.id === activeCourseId) ??
      (isLoadingCourses ? undefined : courseList[0]),
    [courseList, activeCourseId, isLoadingCourses],
  );

  const [levels, setLevels] = useState<LevelBlockData[]>(courses?.[0]?.levels ?? []);
  const [isLoadingChapters, setIsLoadingChapters] = useState<boolean>(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(false);

  const handledCreateRef = useRef<string | null>(null);
  const handledUnitCreateRef = useRef<string | null>(null);

  const fetchUnitsForChapters = useCallback(
    async (chapters: ChapterRecord[]): Promise<LevelBlockData[]> => {
      return Promise.all(
        chapters.map(async (chapter, idx) => {
          const chapterOrder = chapter.displayOrder ?? idx + 1;
          try {
            const unitsRes = await getChapterUnits(chapter.id, { page: 1, limit: 50 });
            const rawUnits = Array.isArray(unitsRes?.data) ? unitsRes.data : [];
            const sortedUnits = [...rawUnits].sort(
              (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
            );
            const mappedUnits = sortedUnits.map((unit, uIdx) =>
              mapUnitToLevelUnitItem(unit, chapterOrder, uIdx),
            );
            return mapChapterToLevelBlock(chapter, idx, mappedUnits);
          } catch {
            return mapChapterToLevelBlock(chapter, idx, []);
          }
        }),
      );
    },
    [],
  );

  const fetchChaptersForCourse = useCallback(
    async (courseId: string) => {
      if (!courseId || courseId.startsWith("crs-")) {
        setIsLoadingChapters(false);
        setHasLoadedOnce(true);
        return;
      }
      setIsLoadingChapters(true);
      try {
        const res = await getChapters(courseId, { page: 1, limit: 50 });
        const chapters = Array.isArray(res?.data) ? res.data : [];
        if (chapters.length === 0) {
          setLevels([]);
          return;
        }
        const blocksWithUnits = await fetchUnitsForChapters(chapters);
        setLevels(blocksWithUnits);
      } finally {
        setIsLoadingChapters(false);
        setHasLoadedOnce(true);
      }
    },
    [fetchUnitsForChapters],
  );

  useEffect(() => {
    if (courses?.length) {
      setCourseList(courses);
      setIsLoadingCourses(false);
      return;
    }

    let cancelled = false;
    setIsLoadingCourses(true);

    (async () => {
      try {
        const res = await getCourses({ page: 1, limit: 50 });
        if (cancelled) return;
        const apiCourses = Array.isArray(res?.data)
          ? (res.data as Array<
              CourseRecord & {
                counts?: { chapters: number; units: number; exercises: number };
              }
            >)
          : [];

        if (apiCourses.length === 0) {
          setCourseList(DEFAULT_COURSES);
          setActiveCourseId((prev) => prev || DEFAULT_COURSES[0]?.id || "");
          return;
        }

        const mapped: LevelsUnitsCourse[] = apiCourses.map((course) => ({
          id: course.id,
          code: toCourseCode(course),
          title: course.title,
          counts: course.counts,
          levels: [LEVEL_TWO_DEFAULT, LEVEL_THREE_DEFAULT],
        }));

        setCourseList(mapped);

        const storedId = readStoredCourseId();
        setActiveCourseId((prev) => {
          const preferred = selectedCourseId || prev || storedId;
          const exists = mapped.some((c) => c.id === preferred);
          const nextId = exists ? preferred : (mapped[0]?.id ?? "");
          if (nextId) writeStoredCourseId(nextId);
          return nextId;
        });
      } catch {
        if (!cancelled) {
          setCourseList(DEFAULT_COURSES);
          setActiveCourseId((prev) => prev || DEFAULT_COURSES[0]?.id || "");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingCourses(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courses, selectedCourseId]);

  useEffect(() => {
    if (isLoadingCourses) return;
    const courseId = activeCourseId || currentCourse?.id;
    if (!courseId) {
      setIsLoadingChapters(false);
      setHasLoadedOnce(true);
      return;
    }

    if (courseId.startsWith("crs-")) {
      const found = courseList.find((c) => c.id === courseId);
      setLevels(found?.levels ?? []);
      setIsLoadingChapters(false);
      setHasLoadedOnce(true);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        await fetchChaptersForCourse(courseId);
      } catch {
        if (!cancelled) {
          setIsLoadingChapters(false);
          setHasLoadedOnce(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isLoadingCourses,
    activeCourseId,
    currentCourse?.id,
    courseList,
    fetchChaptersForCourse,
  ]);

  const handleSelectCourse = (nextId: string) => {
    setActiveCourseId(nextId);
    writeStoredCourseId(nextId);
    onCourseChange?.(nextId);
    const found = courseList.find((c) => c.id === nextId);
    if (found?.levels?.length && nextId.startsWith("crs-")) {
      setLevels(found.levels);
    }
  };

  const handleOpenCreateLevel = useCallback(() => {
    const courseId = currentCourse?.id ?? "";
    onCreateLevelClick?.(courseId);
    toggleModal("createLevelModal", { courseId });
  }, [currentCourse?.id, onCreateLevelClick, toggleModal]);

  useEffect(() => {
    const payload = modalData.addUnitModal as
      | {
          submitted?: boolean;
          levelId?: string;
          createdUnit?: ChapterUnitRecord;
          unitPayload?: {
            levelId: string;
            title: string;
            description: string;
            coverImage: string | null;
            duration: number;
            type: "LESSON" | "REVIEW";
            status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
            displayOrder: number;
          };
        }
      | null
      | undefined;

    if (!payload?.submitted) return;

    const targetLevelId = payload.createdUnit?.chapterId ?? payload.levelId ?? "";
    if (!targetLevelId) return;

    const unitKey =
      payload.createdUnit?.id ??
      `${targetLevelId}:${payload.unitPayload?.title ?? ""}:${payload.unitPayload?.displayOrder ?? ""}`;

    if (handledUnitCreateRef.current === unitKey) return;
    handledUnitCreateRef.current = unitKey;

    setLevels((prev) =>
      prev.map((lvl, idx) => {
        if (lvl.id !== targetLevelId) return lvl;
        const chapterOrder = Number(lvl.orderLabel) || idx + 1;
        const nextUnit = payload.createdUnit
          ? mapUnitToLevelUnitItem(payload.createdUnit, chapterOrder, lvl.units.length)
          : payload.unitPayload
            ? mapUnitToLevelUnitItem(
                {
                  id: `temp-${Date.now()}`,
                  chapterId: targetLevelId,
                  title: payload.unitPayload.title,
                  description: payload.unitPayload.description || null,
                  coverImage: payload.unitPayload.coverImage,
                  estimatedDuration: payload.unitPayload.duration,
                  unitType: payload.unitPayload.type,
                  status: payload.unitPayload.status,
                  displayOrder: payload.unitPayload.displayOrder,
                },
                chapterOrder,
                lvl.units.length,
              )
            : null;

        if (!nextUnit) return lvl;
        if (lvl.units.some((u) => u.id === nextUnit.id)) return lvl;
        return {
          ...lvl,
          units: [...lvl.units, nextUnit].sort(
            (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
          ),
        };
      }),
    );

    const courseId = currentCourse?.id;
    if (courseId && !courseId.startsWith("crs-")) {
      void fetchChaptersForCourse(courseId);
    }
  }, [modalData.addUnitModal, currentCourse?.id, fetchChaptersForCourse]);

  // Sync unit publish / unpublish status immediately without requiring a page refresh
  useEffect(() => {
    const applyUnitStatus = (
      payload:
        | {
            submitted?: boolean;
            levelId?: string;
            unit?: { id?: string };
            updatedUnit?: ChapterUnitRecord;
          }
        | null
        | undefined,
      fallbackStatus: "Published" | "Unpublished",
    ) => {
      if (!payload?.submitted) return;

      const targetUnitId = payload.updatedUnit?.id ?? payload.unit?.id;
      if (!targetUnitId) return;

      const targetChapterId = payload.updatedUnit?.chapterId ?? payload.levelId;
      const nextStatus = payload.updatedUnit?.status
        ? toUnitUiStatus(payload.updatedUnit.status)
        : fallbackStatus;

      setLevels((prev) =>
        prev.map((lvl) => {
          if (targetChapterId && lvl.id !== targetChapterId) return lvl;
          return {
            ...lvl,
            units: lvl.units.map((u) =>
              u.id === targetUnitId ? { ...u, status: nextStatus } : u,
            ),
          };
        }),
      );
    };

    applyUnitStatus(
      modalData.publishUnitModal as
        | {
            submitted?: boolean;
            levelId?: string;
            unit?: { id?: string };
            updatedUnit?: ChapterUnitRecord;
          }
        | null
        | undefined,
      "Published",
    );

    applyUnitStatus(
      modalData.unpublishUnitModal as
        | {
            submitted?: boolean;
            levelId?: string;
            unit?: { id?: string };
            updatedUnit?: ChapterUnitRecord;
          }
        | null
        | undefined,
      "Unpublished",
    );
  }, [modalData.publishUnitModal, modalData.unpublishUnitModal]);

  useEffect(() => {
    const payload = modalData.createLevelModal as
      | {
          courseId?: string;
          title?: string;
          description?: string;
          passingPercentage?: number;
          displayOrder?: number;
          status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
          submitted?: boolean;
          createdChapter?: ChapterRecord;
        }
      | null
      | undefined;

    if (!payload?.submitted) return;

    const targetCourseId =
      payload.createdChapter?.courseId || payload.courseId || currentCourse?.id || "";

    if (payload.createdChapter) {
      const createdId = payload.createdChapter.id;
      if (handledCreateRef.current === createdId) return;
      handledCreateRef.current = createdId;

      setLevels((prev) => {
        if (prev.some((l) => l.id === createdId)) return prev;
        return [
          ...prev,
          mapChapterToLevelBlock(payload.createdChapter!, prev.length, []),
        ];
      });

      if (modals.createLevelModal) {
        closeModal("createLevelModal");
      }

      if (targetCourseId && !targetCourseId.startsWith("crs-")) {
        void fetchChaptersForCourse(targetCourseId);
      }
      return;
    }

    if (!modals.createLevelModal || !payload.title || !targetCourseId) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await createChapter(targetCourseId, {
          title: payload.title!,
          description: payload.description,
          passingPercentage: payload.passingPercentage ?? 0,
          displayOrder: payload.displayOrder ?? levels.length + 1,
          status: payload.status ?? "DRAFT",
        });
        if (cancelled || !res?.data) return;
        handledCreateRef.current = res.data.id;
        await fetchChaptersForCourse(targetCourseId);
        closeModal("createLevelModal");
      } catch {
        // Error handling stays in modal if needed
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    modals.createLevelModal,
    modalData.createLevelModal,
    currentCourse?.id,
    levels.length,
    closeModal,
    fetchChaptersForCourse,
  ]);

  useEffect(() => {
    const payload = modalData.editLevelModal as
      | {
          submitted?: boolean;
          updatedChapter?: ChapterRecord;
        }
      | null
      | undefined;

    if (!payload?.submitted || !payload.updatedChapter) return;

    const updated = payload.updatedChapter;
    setLevels((prev) =>
      prev.map((lvl, idx) =>
        lvl.id === updated.id ? mapChapterToLevelBlock(updated, idx, lvl.units) : lvl,
      ),
    );
  }, [modalData.editLevelModal]);

  useEffect(() => {
    const publishPayload = modalData.publishLevelModal as
      | {
          submitted?: boolean;
          level?: { id?: string };
          updatedChapter?: ChapterRecord;
        }
      | null
      | undefined;

    if (publishPayload?.submitted) {
      const targetId = publishPayload.updatedChapter?.id ?? publishPayload.level?.id;
      if (targetId) {
        setLevels((prev) =>
          prev.map((lvl, idx) =>
            lvl.id === targetId
              ? publishPayload.updatedChapter
                ? mapChapterToLevelBlock(publishPayload.updatedChapter, idx, lvl.units)
                : { ...lvl, status: "Published" }
              : lvl,
          ),
        );
      }
    }

    const unpublishPayload = modalData.unpublishLevelModal as
      | {
          submitted?: boolean;
          level?: { id?: string };
          updatedChapter?: ChapterRecord;
        }
      | null
      | undefined;

    if (unpublishPayload?.submitted) {
      const targetId = unpublishPayload.updatedChapter?.id ?? unpublishPayload.level?.id;
      if (targetId) {
        setLevels((prev) =>
          prev.map((lvl, idx) =>
            lvl.id === targetId
              ? unpublishPayload.updatedChapter
                ? mapChapterToLevelBlock(unpublishPayload.updatedChapter, idx, lvl.units)
                : { ...lvl, status: "Draft" }
              : lvl,
          ),
        );
      }
    }
  }, [modalData.publishLevelModal, modalData.unpublishLevelModal]);

  useEffect(() => {
    const deletePayload = modalData.deleteLevelModal as
      | {
          submitted?: boolean;
          deletedLevelId?: string;
          level?: { id?: string };
        }
      | null
      | undefined;

    if (!deletePayload?.submitted) return;

    const deletedId = deletePayload.deletedLevelId ?? deletePayload.level?.id;
    if (!deletedId) return;

    setLevels((prev) =>
      prev
        .filter((lvl) => lvl.id !== deletedId)
        .map((lvl, idx) => ({
          ...lvl,
          orderLabel: String(idx + 1).padStart(2, "0"),
        })),
    );
  }, [modalData.deleteLevelModal]);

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

  const isInitialLoading = isLoadingCourses || (!hasLoadedOnce && isLoadingChapters);

  return (
    <section className={cn("w-full font-inter", className)}>
      <style jsx>{`
        @keyframes shimmerSweep {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }
        .shimmer-sweep {
          animation: shimmerSweep 1.6s ease-in-out infinite;
        }
      `}</style>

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

      {isInitialLoading ? (
        <LevelsUnitsSkeleton />
      ) : (
        <div className="space-y-5">
          <LevelOne
            courses={courseList}
            selectedCourseId={currentCourse?.id ?? ""}
            levelsCount={currentCourse?.counts?.chapters ?? summaryCounts.levelCount}
            unitsCount={currentCourse?.counts?.units ?? summaryCounts.unitCount}
            publishedCount={
              currentCourse?.counts?.exercises ?? summaryCounts.publishedCount
            }
            onCourseChange={handleSelectCourse}
          />

          {isLoadingChapters ? (
            <div className="space-y-4">
              <ShimmerSurface className="h-[220px] bg-[#EAE5F3]/70" />
              <ShimmerSurface className="h-[220px] bg-[#EAE5F3]/70" />
            </div>
          ) : (
            levels.map((lvl, idx) => {
              const commonProps = {
                level: lvl,
                canMoveUp: idx > 0,
                canMoveDown: idx < levels.length - 1,
                onMoveUp: (id: string) => moveLevel(id, -1),
                onMoveDown: (id: string) => moveLevel(id, 1),
                onEditLevel,
                onDeleteLevel,
                onEditCulturalGem,
                onAddUnit,
                onMoveUnitUp: (lvlId: string, uId: string) => moveUnit(lvlId, uId, -1),
                onMoveUnitDown: (lvlId: string, uId: string) => moveUnit(lvlId, uId, 1),
                onEditUnit,
                onDeleteUnit,
                onToggleUnitFlag: toggleUnitFlag,
              };

              if (idx === 0) return <LevelTwo key={lvl.id || idx} {...commonProps} />;
              if (idx === 1) return <LevelThree key={lvl.id || idx} {...commonProps} />;
              return <LevelBlockCard key={lvl.id || idx} {...commonProps} />;
            })
          )}
        </div>
      )}
    </section>
  );
};

export default LevelsUnits;
