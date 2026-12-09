import { Link, useLocation } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  isNavItemActive,
  primaryNav,
  secondaryNav,
  type NavItem,
} from "./navConfig";

function SideNavItem({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to={item.path}
          aria-label={item.label}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex min-h-[44px] items-center justify-center gap-3 rounded-xl px-2.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:justify-start lg:px-3",
            active
              ? "bg-primary/10 text-primary font-semibold"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="hidden min-w-0 truncate lg:inline">{item.label}</span>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right" className="lg:hidden">
        {item.label}
      </TooltipContent>
    </Tooltip>
  );
}

function SideNavGroup({
  items,
  pathname,
}: {
  items: NavItem[];
  pathname: string;
}) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.path}>
          <SideNavItem
            item={item}
            active={isNavItemActive(item.path, pathname)}
          />
        </li>
      ))}
    </ul>
  );
}

export function SideNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Primary"
      className="hidden md:flex md:h-dvh fixed inset-y-0 left-0 z-40 flex-col overflow-y-auto md:overflow-hidden border-r border-border bg-card w-[var(--shell-rail)] lg:w-[var(--shell-sidebar)]"
    >
      <div className="flex h-[var(--shell-topbar)] shrink-0 items-center justify-center border-b border-border px-2 lg:justify-start lg:px-5">
        <Link
          to="/app/dashboard"
          aria-label="NEETFORGE"
          className="nf-heading flex items-center rounded-lg px-2 py-1 text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="text-lg lg:hidden" aria-hidden="true">
            NF
          </span>
          <span className="hidden text-xl tracking-tight lg:inline">
            NEETFORGE
          </span>
        </Link>
      </div>

      <TooltipProvider delayDuration={150}>
        <div className="flex-1 md:min-h-0 overflow-y-auto px-2 py-3 md:pb-4 lg:px-3">
          <SideNavGroup items={primaryNav} pathname={pathname} />
          <Separator className="my-3" />
          <SideNavGroup items={secondaryNav} pathname={pathname} />
        </div>
      </TooltipProvider>
    </nav>
  );
}

export default SideNav;
