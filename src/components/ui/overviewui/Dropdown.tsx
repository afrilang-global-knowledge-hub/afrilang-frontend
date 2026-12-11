"use client";

import React, { useState, useRef, useEffect } from "react";
import { FiChevronDown } from "react-icons/fi";
import { cn } from "../../../../lib/cn";

export interface DropdownOption {
  value: string;
  label: string;
}

export interface DropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
  optionClassName?: string;
  activeOptionClassName?: string;
  bgColor?: string;
  borderColor?: string;
  activeBorderColor?: string;
  textColor?: string;
  placeholderColor?: string;
  chevronColor?: string;
  disabled?: boolean;
}

const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select",
  className = "",
  buttonClassName,
  menuClassName,
  optionClassName,
  activeOptionClassName = "bg-[#F5F2FA] font-medium text-[#4F3480]",
  bgColor = "bg-white",
  borderColor = "border-[#E5E0EE]",
  activeBorderColor = "border-[#4F3480]",
  textColor = "text-[#1E152E]",
  placeholderColor = "text-[#716B82]",
  chevronColor = "text-[#4B5563]",
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOptionClick = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-60",
          bgColor,
          isOpen ? activeBorderColor : borderColor,
          buttonClassName,
        )}
      >
        <span
          className={cn(
            "truncate text-left",
            selectedOption ? textColor : placeholderColor,
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <FiChevronDown
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-200",
            chevronColor,
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && !disabled && (
        <div
          className={cn(
            "hide-scrollbar absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-lg border border-[#ECE8F3] bg-white py-1 shadow-lg",
            menuClassName,
          )}
        >
          {options.map((option) => {
            const isSelected = value === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleOptionClick(option.value)}
                className={cn(
                  "w-full cursor-pointer px-3.5 py-2 text-left text-xs text-[#1E152E] transition-colors outline-none hover:bg-[#F7F5FA]",
                  isSelected && activeOptionClassName,
                  optionClassName,
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
