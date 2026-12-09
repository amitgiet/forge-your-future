import * as React from "react";

export type Breakpoint = "mobile" | "tablet" | "desktop";

const TABLET_QUERY = "(min-width: 768px)";
const DESKTOP_QUERY = "(min-width: 1024px)";

function getSnapshot(): Breakpoint {
  if (typeof window === "undefined") {
    return "mobile";
  }
  if (window.matchMedia(DESKTOP_QUERY).matches) {
    return "desktop";
  }
  if (window.matchMedia(TABLET_QUERY).matches) {
    return "tablet";
  }
  return "mobile";
}

function getServerSnapshot(): Breakpoint {
  return "mobile";
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const tabletMql = window.matchMedia(TABLET_QUERY);
  const desktopMql = window.matchMedia(DESKTOP_QUERY);

  tabletMql.addEventListener("change", callback);
  desktopMql.addEventListener("change", callback);

  return () => {
    tabletMql.removeEventListener("change", callback);
    desktopMql.removeEventListener("change", callback);
  };
}

export function useBreakpoint(): Breakpoint {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
