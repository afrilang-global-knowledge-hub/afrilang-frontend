import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../../lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
};

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors",
        "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none",
        "disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" && "bg-brand text-brand-foreground hover:bg-brand/90",
        variant === "outline" && "border border-neutral-300 hover:bg-neutral-100",
        className,
      )}
      {...props}
    />
  );
}
