import * as React from "react";
import { FiCheck } from "react-icons/fi";
import { cn } from "../../../../lib/cn";

export interface CardStyleProps {
  bgColor?: string;
  borderColor?: string;
}

export interface CardProps extends React.HTMLAttributes<HTMLDivElement>, CardStyleProps {}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    { className, bgColor = "bg-white", borderColor = "border-[#ECE8F3]", ...props },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-[14px] border shadow-[0_1px_2px_rgba(30,21,46,0.03)]",
        bgColor,
        borderColor,
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export interface RoleCardProps {
  code: string;
  title: string;
  description: string;
  badgeText: string;
  permissions: string[];
  footerText: string;
  isSelected?: boolean;
  onSelect?: () => void;
  className?: string;
  bgColor?: string;
  borderColor?: string;
  selectedBorderColor?: string;
  codeBadgeBg?: string;
  codeBadgeTextColor?: string;
}

const RoleCard: React.FC<RoleCardProps> = ({
  code,
  title,
  description,
  badgeText,
  permissions,
  footerText,
  isSelected = false,
  onSelect,
  className,
  bgColor = "bg-white",
  borderColor = "border-[#ECE8F3]",
  selectedBorderColor = "border-[#9C8BC0]",
  codeBadgeBg = "bg-[#4F3480]",
  codeBadgeTextColor = "text-white",
}) => (
  <Card
    bgColor={bgColor}
    borderColor={isSelected ? selectedBorderColor : borderColor}
    onClick={onSelect}
    className={cn(
      "flex flex-col justify-between p-6 transition-colors",
      onSelect && "cursor-pointer",
      className,
    )}
  >
    <div>
      <div className="flex items-center justify-between gap-4">
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] font-inter text-xs font-semibold",
            codeBadgeBg,
            codeBadgeTextColor,
          )}
        >
          {code}
        </div>

        <span className="inline-flex shrink-0 items-center rounded-full bg-[#EEE9F3] px-3 py-1 font-inter text-[11px] font-medium text-[#4F3480]">
          {badgeText}
        </span>
      </div>

      <h2 className="mt-4 font-inter text-[15px] font-semibold text-[#27232F]">
        {title}
      </h2>
      <p className="mt-1 font-inter text-xs text-[#817B8D]">{description}</p>

      <ul className="mt-4 space-y-2.5 border-t border-[#EFEBF5] pt-4">
        {permissions.map((permission) => (
          <li
            key={permission}
            className="flex items-center gap-2.5 font-inter text-xs text-[#5F586A]"
          >
            <FiCheck className="h-3.5 w-3.5 shrink-0 text-[#4F3480]" />
            <span>{permission}</span>
          </li>
        ))}
      </ul>
    </div>

    <div className="mt-5 border-t border-[#EFEBF5] pt-3.5">
      <p className="font-inter text-[11px] text-[#817B8D]">{footerText}</p>
    </div>
  </Card>
);

export { Card, RoleCard };
