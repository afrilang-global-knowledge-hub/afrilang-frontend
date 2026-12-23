"use client";

import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { FiTrash2 } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSettingModal } from "../../../contexts/modal-setting";
import { cn } from "../../../lib/cn";
import { deleteCourse } from "../../../api/course";
import type { CourseItem } from "../SidebarComponents/course/Foundations";

export interface DeleteCourseModalProps {
  course?: CourseItem | null;
  onConfirmDelete?: (course: CourseItem) => Promise<void> | void;
}

interface ApiValidationError {
  message?: string;
  errors?: Record<string, string[]>;
}

const extractApiErrorMessage = (error: unknown, fallback: string): string => {
  const axiosError = error as {
    message?: string;
    response?: { data?: ApiValidationError };
  };
  const data = axiosError?.response?.data;
  const fieldErrors = data?.errors;
  const firstFieldError = fieldErrors
    ? Object.values(fieldErrors).flat().find(Boolean)
    : undefined;

  return firstFieldError || data?.message || axiosError?.message || fallback;
};

const DeleteCourseModal: React.FC<DeleteCourseModalProps> = ({
  course: propCourse,
  onConfirmDelete,
}) => {
  const queryClient = useQueryClient();
  const { modals, modalData, toggleModal } = useSettingModal();
  const isOpen = Boolean(modals.deleteCourseModal);

  const contextCourse = modalData.deleteCourseModal?.course as CourseItem | undefined;
  const activeCourse = contextCourse || propCourse || null;

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const deleteCourseMutation = useMutation({
    mutationFn: (id: string) => deleteCourse(id),
    onSuccess: async (response) => {
      toast.success(response.message || "Course deleted successfully");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-courses"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-course-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-languages"] }),
      ]);
    },
    onError: (error: unknown) => {
      const msg = extractApiErrorMessage(
        error,
        "Unable to delete course. Please try again.",
      );
      setErrorMessage(msg);
      toast.error(msg);
    },
  });

  const isDeleting = deleteCourseMutation.isPending;

  const handleClose = () => {
    if (isDeleting) return;
    setErrorMessage(null);
    toggleModal("deleteCourseModal");
  };

  const handleDelete = async () => {
    if (!activeCourse) return;

    setErrorMessage(null);

    try {
      if (onConfirmDelete) {
        await onConfirmDelete(activeCourse);
      } else {
        await deleteCourseMutation.mutateAsync(activeCourse.id);
      }
      handleClose();
    } catch (error: unknown) {
      setErrorMessage(
        extractApiErrorMessage(error, "Unable to delete course. Please try again."),
      );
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
        aria-label="Close delete course modal"
        onClick={handleClose}
        className={`${
          isOpen ? "flex" : "hidden"
        } fixed inset-0 z-0 h-full w-full bg-black/50`}
      />

      <div className="relative z-20 w-full max-w-[440px] overflow-hidden rounded-[16px] border border-[#ECE8F3] bg-white font-inter shadow-xl transition-all duration-300">
        <div className="flex items-start justify-between gap-4 border-b border-[#E1DDE7] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FDECEC] text-[#9E2D22]">
              <FiTrash2 size={16} />
            </div>
            <div>
              <p className="text-[10px] font-medium tracking-wider text-[#817B8D] uppercase">
                DELETE COURSE
              </p>
              <h2 className="mt-0.5 text-base font-bold text-[#27232F]">
                Remove language course
              </h2>
            </div>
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

        <div className="space-y-3 bg-[#DFDCE5]/20 px-6 py-5 text-xs text-[#554F66]">
          <p>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#27232F]">
              {activeCourse?.title ?? "this course"}
            </span>
            {activeCourse?.language ? ` (${activeCourse.language})` : ""}? This action
            cannot be undone.
          </p>

          {errorMessage && <p className="font-medium text-[#9E2D22]">{errorMessage}</p>}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E1DDE7] bg-white px-6 py-4">
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleClose}
            className={cn(
              "cursor-pointer rounded-[8px] border border-[#C6C1D0] bg-white px-4 py-2 text-xs font-medium text-[#27232F] transition-colors hover:bg-[#FAF9FC]",
              isDeleting && "cursor-not-allowed opacity-50",
            )}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isDeleting || !activeCourse}
            onClick={handleDelete}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#9E2D22] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#82241A]",
              (isDeleting || !activeCourse) && "cursor-not-allowed opacity-60",
            )}
          >
            <FiTrash2 className="h-3.5 w-3.5" />
            <span>{isDeleting ? "Deleting..." : "Delete course"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteCourseModal;
