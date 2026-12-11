"use client";

import React, { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { cn } from "../../../lib/cn";

type SearchbarProps = {
  addFilter: (key: string, value: string) => void;
  removeFilter: (key: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  textColor?: string;
  placeholderColor?: string;
  activeBorderColor?: string;
  searchIconClassName?: string;
  searchIconColor?: string;
  searchIconSize?: number;
  closeIconClassName?: string;
  closeIconColor?: string;
  closeIconSize?: number;
  clearButtonClassName?: string;
};

const Searchbar: React.FC<SearchbarProps> = ({
  addFilter,
  removeFilter,
  placeholder,
  className,
  inputClassName,
  textColor = "text-text2",
  placeholderColor = "placeholder:text-gray-400",
  activeBorderColor = "focus-within:border-[#4F3480]",
  searchIconClassName,
  searchIconColor = "text-gray-500",
  searchIconSize = 16,
  closeIconClassName,
  closeIconColor = "text-gray-400",
  closeIconSize = 16,
  clearButtonClassName,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const timeOut = setTimeout(() => {
      addFilter("search", searchQuery.trim());
    }, 500);
    return () => clearTimeout(timeOut);
  }, [searchQuery, addFilter]);

  return (
    <div
      className={cn(
        "border-divider-light relative flex h-12 w-full items-center gap-2 rounded-md border px-6 py-3 focus:outline-none",
        activeBorderColor,
        className,
      )}
    >
      <FiSearch
        size={searchIconSize}
        className={cn("shrink-0", searchIconColor, searchIconClassName)}
      />
      <input
        type="text"
        className={cn(
          "w-full bg-transparent text-sm focus:ring-0 focus:outline-none",
          textColor,
          placeholderColor,
          inputClassName,
        )}
        placeholder={placeholder || "Search users by first name, last name, or email.."}
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
        }}
      />
      {searchQuery.length > 0 && (
        <Button
          variant="outline"
          type="button"
          aria-label="clear"
          onClick={() => {
            setSearchQuery("");
            removeFilter("search");
          }}
          className={cn(
            "h-8 shrink-0 border-0 px-2 shadow-none hover:bg-gray-100",
            clearButtonClassName,
          )}
        >
          <IoClose
            size={closeIconSize}
            className={cn(closeIconColor, closeIconClassName)}
          />
        </Button>
      )}
    </div>
  );
};

export default Searchbar;
