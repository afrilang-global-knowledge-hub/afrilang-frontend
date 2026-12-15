import * as React from "react";
import Image from "next/image";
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

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  paddingClassName?: string;
}

const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, paddingClassName = "p-5 pb-2", ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5", paddingClassName, className)}
      {...props}
    />
  ),
);
CardHeader.displayName = "CardHeader";

export interface CardTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  textColor?: string;
}

const CardTitle = React.forwardRef<HTMLDivElement, CardTitleProps>(
  ({ className, textColor = "text-[#6B7280]", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "font-inter text-xs leading-none font-medium tracking-normal",
        textColor,
        className,
      )}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

export interface CardDescriptionProps extends React.HTMLAttributes<HTMLDivElement> {
  textColor?: string;
}

const CardDescription = React.forwardRef<HTMLDivElement, CardDescriptionProps>(
  ({ className, textColor = "text-[#8D867E]", ...props }, ref) => (
    <div ref={ref} className={cn("text-xs", textColor, className)} {...props} />
  ),
);
CardDescription.displayName = "CardDescription";

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  paddingClassName?: string;
}

const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, paddingClassName = "px-5 pt-1.5 pb-5", ...props }, ref) => (
    <div ref={ref} className={cn(paddingClassName, className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  paddingClassName?: string;
}

const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, paddingClassName = "px-5 pt-0 pb-5", ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center", paddingClassName, className)}
      {...props}
    />
  ),
);
CardFooter.displayName = "CardFooter";

export interface EnrollmentMetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string | React.ReactNode;
  iconWidth?: number;
  iconHeight?: number;
  iconClassName?: string;
  className?: string;
  bgColor?: string;
  borderColor?: string;
  titleColor?: string;
  valueColor?: string;
  subtitleColor?: string;
  watermarkClassName?: string;
}

const EnrollmentMetricCard: React.FC<EnrollmentMetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconWidth = 64,
  iconHeight = 64,
  iconClassName,
  className,
  bgColor = "bg-white",
  borderColor = "border-[#ECE8F3]",
  titleColor = "text-[#716B82]",
  valueColor = "text-[#4F3480]",
  subtitleColor = "text-[#98918A]",
  watermarkClassName = "text-[#DDD6EC]",
}) => (
  <Card bgColor={bgColor} borderColor={borderColor} className={className}>
    {icon && (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-0 bottom-0 flex items-end justify-end leading-none select-none",
          watermarkClassName,
        )}
      >
        {typeof icon === "string" ? (
          <Image
            src={icon}
            alt=""
            width={iconWidth}
            height={iconHeight}
            aria-hidden="true"
            className={cn("block object-contain object-right-bottom", iconClassName)}
          />
        ) : (
          icon
        )}
      </div>
    )}

    <CardHeader className="relative z-10 pb-2">
      <CardTitle textColor={titleColor}>{title}</CardTitle>
    </CardHeader>

    <CardContent className="relative z-10 pt-1">
      <p
        className={cn(
          "font-inter text-[28px] leading-tight font-bold tracking-tight",
          valueColor,
        )}
      >
        {value}
      </p>

      {subtitle && (
        <p className={cn("mt-2 font-inter text-xs", subtitleColor)}>{subtitle}</p>
      )}
    </CardContent>
  </Card>
);

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  EnrollmentMetricCard,
};
