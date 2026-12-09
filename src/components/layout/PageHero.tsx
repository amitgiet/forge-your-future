import * as React from "react";
import { cn } from "@/lib/utils";
import {
  PageContainer,
  type MobileMaxWidth,
  type PageContainerSize,
} from "./PageContainer";

export type PageHeroVariant = "overlap" | "sticky";

export const heroOverlapClass = "-mt-11";

export interface PageHeroProps {
  variant: PageHeroVariant;
  containerSize?: PageContainerSize;
  mobileMax?: MobileMaxWidth;
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<PageHeroVariant, string> = {
  overlap: "pt-4 pb-16 px-4",
  sticky: "sticky top-0 z-30",
};

export function PageHero({
  variant,
  containerSize,
  mobileMax,
  className,
  children,
}: PageHeroProps) {
  const Tag = variant === "sticky" ? "header" : "div";

  return (
    <Tag
      className={cn(
        "bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white shadow-sm md:px-6 lg:px-8",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      <PageContainer size={containerSize} mobileMax={mobileMax} noPadding>
        {children}
      </PageContainer>
    </Tag>
  );
}
