"use client";

import React from "react";
import { cn } from "../../../../lib/cn";

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  bgColor?: string;
  borderColor?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  bgColor = "bg-white",
  borderColor = "border-[#ECE8F3]",
}) => {
  return (
    <div
      className={cn(
        "rounded-xl border shadow-2xs transition-colors",
        bgColor,
        borderColor,
        className,
      )}
    >
      {children}
    </div>
  );
};

export const DragGripSixDots: React.FC<{ className?: string }> = ({ className }) => (
  <span
    aria-hidden="true"
    className={cn("grid grid-cols-2 gap-[2.5px] text-[#B7B0C6]", className)}
  >
    {Array.from({ length: 6 }).map((_, idx) => (
      <span key={idx} className="h-[3px] w-[3px] rounded-full bg-current" />
    ))}
  </span>
);

export const UnitGripSingleColumn: React.FC<{ className?: string }> = ({ className }) => (
  <span
    aria-hidden="true"
    className={cn("flex flex-col gap-[2.5px] text-[#C6C0D4]", className)}
  >
    <span className="h-[2.5px] w-[2.5px] rounded-full bg-current" />
    <span className="h-[2.5px] w-[2.5px] rounded-full bg-current" />
    <span className="h-[2.5px] w-[2.5px] rounded-full bg-current" />
  </span>
);

export default Card;
