import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardGridCols {
  base?: 1 | 2;
  md?: 1 | 2 | 3;
  lg?: 1 | 2 | 3 | 4;
  xl?: 1 | 2 | 3 | 4 | 5;
}

export type CardGridGap = "sm" | "md" | "lg";

export interface CardGridProps {
  cols?: CardGridCols;
  gap?: CardGridGap;
  className?: string;
  children: React.ReactNode;
}

const BASE_COLS: Record<1 | 2, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
};

const MD_COLS: Record<1 | 2 | 3, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
};

const LG_COLS: Record<1 | 2 | 3 | 4, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

const XL_COLS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "xl:grid-cols-1",
  2: "xl:grid-cols-2",
  3: "xl:grid-cols-3",
  4: "xl:grid-cols-4",
  5: "xl:grid-cols-5",
};

const GAP_CLASSES: Record<CardGridGap, string> = {
  sm: "gap-2.5 md:gap-3",
  md: "gap-3 md:gap-4 lg:gap-5",
  lg: "gap-4 md:gap-5 lg:gap-6",
};

export function CardGrid({
  cols,
  gap = "md",
  className,
  children,
}: CardGridProps) {
  const base = cols?.base ?? 1;

  return (
    <div
      className={cn(
        "grid",
        BASE_COLS[base],
        cols?.md && MD_COLS[cols.md],
        cols?.lg && LG_COLS[cols.lg],
        cols?.xl && XL_COLS[cols.xl],
        GAP_CLASSES[gap],
        className,
      )}
    >
      {children}
    </div>
  );
}
