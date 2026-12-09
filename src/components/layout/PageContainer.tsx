import * as React from "react";
import { cn } from "@/lib/utils";

export type PageContainerSize = "narrow" | "default" | "wide";
export type MobileMaxWidth = "sm" | "md" | "lg" | "2xl" | "4xl" | "none";

export interface PageContainerProps {
  size?: PageContainerSize;
  mobileMax?: MobileMaxWidth;
  noPadding?: boolean;
  as?: React.ElementType;
  className?: string;
  children: React.ReactNode;
}

const MOBILE_MAX_CLASSES: Record<MobileMaxWidth, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  "2xl": "max-w-2xl",
  "4xl": "max-w-4xl",
  none: "max-w-none",
};

const DESKTOP_MAX_CLASSES: Record<PageContainerSize, string> = {
  narrow: "md:max-w-[var(--content-narrow)]",
  default: "md:max-w-[var(--content-default)]",
  wide: "md:max-w-[var(--content-wide)]",
};

export function PageContainer({
  size = "default",
  mobileMax = "md",
  noPadding = false,
  as: Component = "div",
  className,
  children,
}: PageContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full",
        !noPadding && "px-4 md:px-6 lg:px-8",
        MOBILE_MAX_CLASSES[mobileMax],
        DESKTOP_MAX_CLASSES[size],
        className,
      )}
    >
      {children}
    </Component>
  );
}
