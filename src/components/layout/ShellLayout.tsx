import * as React from "react";
import { Outlet } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import { CommandPalette } from "./CommandPalette";
import { SideNav } from "./SideNav";
import { TopBar } from "./TopBar";

export default function ShellLayout() {
  const [commandOpen, setCommandOpen] = React.useState(false);

  return (
    <ProtectedRoute>
      <a
        href="#main-content"
        className="hidden md:inline-flex md:sr-only md:focus:not-sr-only md:focus:fixed md:focus:left-4 md:focus:top-4 md:focus:z-50 md:focus:rounded-lg md:focus:bg-card md:focus:px-4 md:focus:py-2 md:focus:text-sm md:focus:font-semibold md:focus:text-foreground md:focus:shadow-lg md:focus:outline-none md:focus:ring-2 md:focus:ring-ring"
      >
        Skip to content
      </a>
      <SideNav />
      <div className="contents md:block md:pl-[var(--shell-rail)] lg:pl-[var(--shell-sidebar)]">
        <TopBar onOpenCommand={() => setCommandOpen(true)} />
        <div
          id="main-content"
          tabIndex={-1}
          className="contents md:block md:outline-none"
        >
          <Outlet />
        </div>
      </div>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </ProtectedRoute>
  );
}
