"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FiArrowLeft, FiPlus } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { useSettingModal } from "../../../../contexts/modal-setting";
import {
  getUnitLearningContent,
  type LearningContentRecord,
} from "../../../../api/levelsUnits";

import ContentSection from "./sections/content";
import NewLearningContentSection from "./sections/new";
import { cn } from "../../../../lib/cn";

export type LearningContentTab = "content" | "new";

export interface LearningContentModalProps {
  unitId?: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const LearningContentModal: React.FC<LearningContentModalProps> = ({
  unitId: propUnitId,
}) => {
  const { modals, modalData, closeModal, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.learningContentModal);

  const modalPayload = modalData.learningContentModal as
    | {
        levelId?: string;
        levelTitle?: string;
        unit?: { id?: string; title?: string };
        unitId?: string;
        nextDisplayOrder?: number;
      }
    | null
    | undefined;

  const activeLevelId = modalPayload?.levelId ?? "";
  const activeUnitId = modalPayload?.unit?.id ?? modalPayload?.unitId ?? propUnitId ?? "";
  const activeUnitTitle = modalPayload?.unit?.title ?? "";
  const activeLevelTitle = modalPayload?.levelTitle ?? "";

  const [activeTab, setActiveTab] = useState<LearningContentTab>("content");
  const [items, setItems] = useState<LearningContentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchItems = useCallback(async (targetUnitId: string) => {
    if (!targetUnitId || !UUID_REGEX.test(targetUnitId)) {
      setItems([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await getUnitLearningContent(targetUnitId, {
        page: 1,
        limit: 50,
      });
      const list = Array.isArray(res?.data) ? res.data : [];
      setItems([...list].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)));
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab("content");
    void fetchItems(activeUnitId);
  }, [isOpen, activeUnitId, fetchItems]);

  const handleClose = () => {
    setActiveTab("content");
    closeModal("learningContentModal");
  };

  const handleCreated = (created: LearningContentRecord) => {
    setItems((prev) =>
      [...prev, created].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    );
    toggleModal("learningContentModal", {
      unitId: activeUnitId,
      levelId: activeLevelId,
      submitted: true,
      createdContent: created,
    });
    setActiveTab("content");
  };

  const handleStatusUpdated = (updated: LearningContentRecord) => {
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
    );
  };

  const nextDisplayOrder =
    typeof modalPayload?.nextDisplayOrder === "number" &&
    modalPayload.nextDisplayOrder >= 1
      ? modalPayload.nextDisplayOrder
      : items.length + 1;

  return (
    <div
      className={`${
        isOpen ? "flex" : "hidden"
      } fixed inset-0 z-50 items-center justify-center p-4`}
    >
      <button
        type="button"
        aria-label="Close learning content modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 flex h-[88vh] w-full max-w-[490px] flex-col overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#DFDCE5] px-6 py-4">
          <div className="min-w-0">
            <p className="text-[11px] text-[#817B8D]">Learning content</p>
            <h2 className="mt-0.5 truncate text-lg font-bold text-[#27232F]">
              {activeUnitTitle || "Unit Content"}
            </h2>
            {activeLevelTitle && (
              <p className="mt-0.5 truncate text-xs text-[#6E687D]">{activeLevelTitle}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeTab === "content" ? (
              <button
                type="button"
                onClick={() => setActiveTab("new")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] bg-[#4F3480] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#3F2868]"
              >
                <FiPlus className="h-3.5 w-3.5" />
                <span>New</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab("content")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[#D8D3E3] bg-white px-3 py-1.5 text-xs font-medium text-[#4F3480] transition-colors hover:bg-[#FAF9FC]"
              >
                <FiArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E0EE] text-[#4F3480] transition-colors hover:bg-[#FAF9FC]"
            >
              <IoClose size={16} />
            </button>
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-2 border-b border-[#DFDCE5] px-6">
          {(
            [
              ["content", `Content (${items.length})`],
              ["new", "New content"],
            ] as const
          ).map(([tabKey, label]) => {
            const isActive = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                className={cn(
                  "cursor-pointer border-b-2 py-2.5 text-center text-xs font-medium transition-colors",
                  isActive
                    ? "border-[#4F3480] text-[#4F3480]"
                    : "border-transparent text-[#716B82] hover:text-[#27232F]",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto bg-[#DFDCE5]/45 px-6 py-5">
          {activeTab === "content" ? (
            <ContentSection
              items={items}
              isLoading={isLoading}
              onAddNewClick={() => setActiveTab("new")}
              onStatusUpdated={handleStatusUpdated}
            />
          ) : (
            <NewLearningContentSection
              unitId={activeUnitId}
              levelId={activeLevelId}
              nextDisplayOrder={nextDisplayOrder}
              onCancel={() => setActiveTab("content")}
              onCreated={handleCreated}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default LearningContentModal;
