"use client";

import { cn } from "@/lib/cn";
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
  step,
  isEmailInput = false,
  onEmailVerifyClick,
}) => {
  const [hide, setHide] = useState<boolean>(true);

  const resolvedType =
    type === "password" ? (hide ? "password" : "text") : type;

  return (
    <div
      className={cn("flex flex-col w-full", className, disabled && "opacity-50")}
    >
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "block text-start text-[13px] font-medium text-[#17141D] mb-1.5",
            labelClassName
          )}
        >
          {label}
          {showStar && <span className="text-red-600 ml-0.5">*</span>}
        </label>
      )}

      <div
        className={cn(
          "flex items-center border rounded-[10px] border-[#D1D5DB] bg-white overflow-hidden relative transition-colors focus-within:border-[#482C7A] focus-within:ring-1 focus-within:ring-[#482C7A]",
          error &&
            "border-red-500 focus-within:border-red-500 focus-within:ring-red-500",
          inputClassName
        )}
      >
        {LeftIcon && <div className="pl-3.5 text-gray-400">{LeftIcon}</div>}

        <input
          id={id}
          name={name ?? id}
          className={cn(
            "px-4 flex-1 w-full h-[46px] text-sm text-[#111827] placeholder:text-[#716B82] focus:outline-none bg-transparent disabled:cursor-not-allowed",
            textColor,
            placeholderColor,
            type === "date" && "date-input"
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
          step={step}
        />

        {rightChild ? (
          rightChild
        ) : (
          <>
            {isEmailInput && (
              <>
                {verified ? (
                  <IoMdCheckmarkCircle className="mr-3.5 text-green-500 w-5 h-5 pointer-events-none shrink-0" />
                ) : (
                  <button
                    type="button"
                    onClick={onEmailVerifyClick}
                    className="mr-3.5 text-[#482C7A] underline text-xs font-medium cursor-pointer shrink-0"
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
                  "px-4 h-[46px] flex items-center justify-center bg-gray-100 text-xs font-medium transition-colors shrink-0",
                  verified
                    ? "text-green-600"
                    : "text-red-600 hover:text-red-700",
                  isVerifing && "text-gray-400 cursor-wait"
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
                className="px-3.5 text-[#6B7280] hover:text-[#111827] transition-colors cursor-pointer shrink-0"
                onClick={() => setHide((prev) => !prev)}
                disabled={disabled}
              >
                {hide ? <FiEye size={18} /> : <FiEyeOff size={18} />}
              </button>
            )}
          </>
        )}
      </div>

      {error && (
        <p className="text-red-600 text-xs mt-1.5 font-medium">{error}</p>
      )}
    </div>
  );
};

export default CustomTextInput;