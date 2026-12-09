import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";

export interface TopBarProps {
  onOpenCommand: () => void;
}

export function TopBar({ onOpenCommand }: TopBarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const initial = user?.name?.trim().charAt(0).toUpperCase() || "N";

  return (
    <header className="hidden md:flex h-[var(--shell-topbar)] items-center justify-between gap-4 border-b border-border bg-background/80 px-6 backdrop-blur lg:px-8">
      <button
        type="button"
        onClick={onOpenCommand}
        className="flex h-10 w-full max-w-sm md:max-w-md lg:max-w-lg items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Search or jump to...</span>
        </span>
        <kbd className="hidden shrink-0 items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground lg:inline-flex">
          Ctrl K
        </kbd>
      </button>

      <div className="flex shrink-0 items-center gap-3">
        <ThemeToggle />
        <button
          type="button"
          onClick={() => navigate("/app/profile")}
          aria-label="Profile"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary/10 text-sm font-bold text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {initial}
        </button>
      </div>
    </header>
  );
}

export default TopBar;
