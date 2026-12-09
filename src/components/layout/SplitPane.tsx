import * as React from "react";
import { cn } from "@/lib/utils";

export interface SplitPaneProps {
  list: React.ReactNode;
  detail: React.ReactNode;
  showDetailOnMobile?: boolean;
  className?: string;
}

export function SplitPane({
  list,
  detail,
  showDetailOnMobile = false,
  className,
}: SplitPaneProps) {
  return (
    <div
      className={cn(
        "lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6",
        className,
      )}
    >
      <div className={cn(showDetailOnMobile ? "hidden lg:block" : "block", "min-w-0")}>
        {list}
      </div>
      <div className={cn(showDetailOnMobile ? "block" : "hidden lg:block", "min-w-0")}>
        {detail}
      </div>
    </div>
  );
}
