"use client";

import { cn } from "../../../lib/cn";
import React, { ReactNode, useState } from "react";
import { FiEyeOff, FiEye } from "react-icons/fi";
import { IoMdCheckmarkCircle } from "react-icons/io";

interface CustomTextInputProps {
  id: string;
  name?: string;
  label?: React.ReactNode;
  placeholder: string;
  value: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  type?: React.HTMLInputTypeAttribute;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  textColor?: string;
  placeholderColor?: string;
  error?: string | false;
  showStar?: boolean;
  disabled?: boolean;
  LeftIcon?: React.ReactNode;
  verifyButton?: boolean;
  verifyButtonHandler?: () => void;
  verified?: boolean;
  isVerifing?: boolean;
  rightChild?: ReactNode;
  max?: string | number;
  min?: string | number;
  maxLength?: number;
  step?: string | number;
  isEmailInput?: boolean;
  onEmailVerifyClick?: () => void;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
  id,
  name,
  type = "text",
  label,
  placeholder,
  value,
  error,
  onChange,
  onFocus,
  onKeyDown,
  onBlur,
  className,
  inputClassName,
  labelClassName,
  textColor,
  placeholderColor,
  showStar = false,
  disabled = false,
  LeftIcon,
  verifyButton = false,
  verifyButtonHandler = () => {},
  verified = false,
  isVerifing = false,
  rightChild,
  max,
  min,
  maxLength,
  step,
  isEmailInput = false,
  onEmailVerifyClick,
}) => {
  const [hide, setHide] = useState<boolean>(true);

  const resolvedType = type === "password" ? (hide ? "password" : "text") : type;

  return (
    <div className={cn("flex w-full flex-col", className, disabled && "opacity-50")}>
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "mb-1.5 block text-start text-[13px] font-medium text-[#17141D]",
            labelClassName,
          )}
        >
          {label}
          {showStar && <span className="ml-0.5 text-red-600">*</span>}
        </label>
      )}

      <div
        className={cn(
          "relative flex items-center overflow-hidden rounded-[10px] border border-[#D1D5DB] bg-white transition-colors focus-within:border-[#482C7A] focus-within:ring-1 focus-within:ring-[#482C7A]",
          error && "border-red-500 focus-within:border-red-500 focus-within:ring-red-500",
          inputClassName,
        )}
      >
        {LeftIcon && <div className="pl-3.5 text-gray-400">{LeftIcon}</div>}

        <input
          id={id}
          name={name ?? id}
          className={cn(
            "h-[46px] w-full flex-1 bg-transparent px-4 text-sm text-[#111827] placeholder:text-[#716B82] focus:outline-none disabled:cursor-not-allowed",
            textColor,
            placeholderColor,
            type === "date" && "date-input",
          )}
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          disabled={disabled}
          readOnly={!onChange}
          min={min}
          max={max}
          maxLength={maxLength}
          step={step}
        />

        {rightChild ? (
          rightChild
        ) : (
          <>
            {isEmailInput && (
              <>
                {verified ? (
                  <IoMdCheckmarkCircle className="pointer-events-none mr-3.5 h-5 w-5 shrink-0 text-green-500" />
                ) : (
                  <button
                    type="button"
                    onClick={onEmailVerifyClick}
                    className="mr-3.5 shrink-0 cursor-pointer text-xs font-medium text-[#482C7A] underline"
                  >
                    Verify
                  </button>
                )}
              </>
            )}

            {!isEmailInput && verifyButton && (
              <button
                type="button"
                className={cn(
                  "flex h-[46px] shrink-0 items-center justify-center bg-gray-100 px-4 text-xs font-medium transition-colors",
                  verified ? "text-green-600" : "text-red-600 hover:text-red-700",
                  isVerifing && "cursor-wait text-gray-400",
                )}
                onClick={verifyButtonHandler}
                disabled={disabled || isVerifing}
              >
                {isVerifing ? "Verifying..." : verified ? "Verified" : "Verify"}
              </button>
            )}

            {!isEmailInput && type === "password" && (
              <button
                type="button"
                aria-label={hide ? "Show password" : "Hide password"}
                className="shrink-0 cursor-pointer px-3.5 text-[#6B7280] transition-colors hover:text-[#111827]"
                onClick={() => setHide((prev) => !prev)}
                disabled={disabled}
              >
                {hide ? <FiEye size={18} /> : <FiEyeOff size={18} />}
              </button>
            )}
          </>
        )}
      </div>

      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
};

export default CustomTextInput;
