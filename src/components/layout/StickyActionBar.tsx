import * as React from "react";
import { cn } from "@/lib/utils";

export interface StickyActionBarProps {
  mobileClassName: string;
  className?: string;
  children: React.ReactNode;
}

export function StickyActionBar({
  mobileClassName,
  className,
  children,
}: StickyActionBarProps) {
  return (
    <div
      className={cn(
        mobileClassName,
        "md:sticky md:inset-x-auto md:bottom-0 md:z-10",
        className,
      )}
    >
      {children}
    </div>
  );
}
