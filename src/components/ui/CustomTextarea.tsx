"use client";

import { cn } from "../../../lib/cn";
import React from "react";

interface CustomTextareaProps {
  label?: string;
  placeholder: string;
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  className?: string;
  textareaClassName?: string;
  inputClassName?: string;
  error?: string | undefined | false;
  disabled?: boolean;
  maxLength?: number;
  minLength?: number;
  id: string;
  rows?: number;
  showCharCount?: boolean;
  labelBold?: boolean;
  labelClassName?: string;
}

const CustomTextarea: React.FC<CustomTextareaProps> = ({
  id,
  label,
  placeholder,
  value,
  error,
  onChange,
  onBlur,
  className,
  textareaClassName,
  inputClassName,
  labelClassName,
  disabled,
  maxLength,
  minLength,
  rows,
  labelBold,
  showCharCount = false,
}) => {
  const currentLength = value?.length || 0;
  const isOverLimit = maxLength && currentLength > maxLength;
  const isUnderMin = minLength && currentLength < minLength;

  return (
    <div className={`flex w-full flex-col ${className} ${disabled ? "opacity-50" : ""}`}>
      {label && (
        <label
          className={cn(
            "block text-start font-semibold text-black",
            labelBold && "font-bold",
            labelClassName,
          )}
          htmlFor={id}
        >
          {label}
        </label>
      )}
      <div
        className={`border-divider relative flex rounded-[10px] border ${textareaClassName}`}
      >
        <textarea
          id={id}
          className={cn(
            "h-[100px] w-full flex-1 resize-none bg-transparent p-4 focus:outline-none",
            inputClassName,
          )}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          maxLength={maxLength}
          rows={rows}
        />
        {showCharCount && (maxLength || minLength) && (
          <div className="pointer-events-none absolute right-3 bottom-2 text-xs">
            <span
              className={`${
                isOverLimit
                  ? "text-red-500"
                  : isUnderMin
                    ? "text-yellow-500"
                    : "text-gray-400"
              } rounded bg-white px-1`}
            >
              {maxLength
                ? `${currentLength}/${maxLength}`
                : minLength
                  ? `${currentLength}/${minLength} min`
                  : currentLength}
            </span>
          </div>
        )}
      </div>

      {error && <p className="text-negative mt-2 capitalize">{error}</p>}

      {showCharCount && minLength && !maxLength && (
        <p className="mt-1 text-xs text-gray-400">
          {currentLength}/{minLength} characters minimum
        </p>
      )}
    </div>
  );
};

export default CustomTextarea;
