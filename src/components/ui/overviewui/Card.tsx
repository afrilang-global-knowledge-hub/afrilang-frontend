import * as React from "react";
import { cn } from "../../../../lib/cn";
import Image from "next/image";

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
  ({ className, textColor = "text-[#77716B]", ...props }, ref) => (
    <div ref={ref} className={cn("text-xs", textColor, className)} {...props} />
  ),
);
CardDescription.displayName = "CardDescription";

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  paddingClassName?: string;
}

const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, paddingClassName = "px-5 pt-2 pb-5", ...props }, ref) => (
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

export interface MetricCardProps {
  title: string;
  value: string | number;
  delta?: string;
  deltaSuffix?: string;
  icon?: string | React.ReactNode;
  iconClassName?: string;
  className?: string;
  bgColor?: string;
  borderColor?: string;
  titleColor?: string;
  valueColor?: string;
  deltaColor?: string;
  deltaSuffixColor?: string;
  watermarkClassName?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  delta,
  deltaSuffix,
  icon,
  iconClassName,
  className,
  bgColor = "bg-white",
  borderColor = "border-[#ECE8F3]",
  titleColor = "text-[#716B82]",
  valueColor = "text-[#4F3480]",
  deltaColor = "text-[#16A34A]",
  deltaSuffixColor = "text-[#6B7280]",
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
            aria-hidden="true"
            width={64}
            height={64}
            className={cn(
              "block h-16 w-16 object-contain object-right-bottom",
              iconClassName,
            )}
          />
        ) : (
          icon
        )}
      </div>
    )}

    <CardHeader className="relative z-10 pb-2">
      <CardTitle textColor={titleColor} className="font-inter text-[#716B82]">
        {title}
      </CardTitle>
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

      {(delta || deltaSuffix) && (
        <p className="mt-2.5 flex items-center gap-1 text-xs text-[#716B82]">
          {delta && <span className={cn("font-semibold", deltaColor)}>{delta}</span>}
          {deltaSuffix && <span className={cn(deltaSuffixColor)}>{deltaSuffix}</span>}
        </p>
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
  MetricCard,
};
