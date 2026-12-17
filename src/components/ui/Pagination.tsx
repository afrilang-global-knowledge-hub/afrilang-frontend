"use client";

import React, { useMemo } from "react";
import { cn } from "../../../lib/cn";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  showingCount: number;
  totalCount: number;
  itemLabel?: string;
  maxVisiblePages?: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  showingCount,
  totalCount,
  itemLabel = "users",
  maxVisiblePages = 5,
  onPageChange,
  className,
}) => {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, currentPage), safeTotalPages);

  const pageNumbers = useMemo(() => {
    const visible = Math.min(safeTotalPages, maxVisiblePages);
    const half = Math.floor(visible / 2);

    let start = Math.max(1, safePage - half);
    const end = Math.min(safeTotalPages, start + visible - 1);
    start = Math.max(1, end - visible + 1);

    const pages: number[] = [];
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [safePage, safeTotalPages, maxVisiblePages]);

  return (
    <div
      className={cn(
        "mt-4 flex flex-col items-center justify-between gap-3 px-6 sm:flex-row",
        className,
      )}
    >
      <p className="font-inter text-[11px] text-[#817B8D]">
        Showing {showingCount} of {totalCount.toLocaleString()} {itemLabel}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          className="cursor-pointer rounded-[6px] border border-[#D3CCDF] bg-white px-3 py-1.5 font-inter text-[11px] font-medium text-[#4F3480] transition-colors hover:bg-[#FAF9FC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>

        {pageNumbers.map((page) => {
          const isCurrent = page === safePage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={cn(
                "h-7 min-w-7 cursor-pointer rounded-[6px] px-2 font-inter text-[11px] font-medium transition-colors",
                isCurrent
                  ? "bg-[#4F3480] text-white"
                  : "border border-[#D3CCDF] bg-white text-[#4F3480] hover:bg-[#FAF9FC]",
              )}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(Math.min(safeTotalPages, safePage + 1))}
          className="cursor-pointer rounded-[6px] border border-[#D3CCDF] bg-white px-3 py-1.5 font-inter text-[11px] font-medium text-[#4F3480] transition-colors hover:bg-[#FAF9FC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
