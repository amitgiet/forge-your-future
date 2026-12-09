import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import {
  commandOnlyNav,
  primaryNav,
  secondaryNav,
  type NavItem,
} from "./navConfig";

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NAV_GROUPS: ReadonlyArray<{ heading: string; items: NavItem[] }> = [
  { heading: "Go to", items: primaryNav },
  { heading: "Learn", items: commandOnlyNav },
  { heading: "More", items: secondaryNav },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();
  const breakpoint = useBreakpoint();

  React.useEffect(() => {
    if (breakpoint === "mobile") {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [breakpoint, open, onOpenChange]);

  const handleSelect = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <DialogTitle className="sr-only">Quick navigation</DialogTitle>
      <DialogDescription className="sr-only">
        Search or jump to any section in NEETFORGE
      </DialogDescription>
      <CommandInput placeholder="Search or jump to..." />
      <CommandList>
        <CommandEmpty>No matching pages found.</CommandEmpty>
        {NAV_GROUPS.map((group, index) => (
          <React.Fragment key={group.heading}>
            {index > 0 && <CommandSeparator />}
            <CommandGroup heading={group.heading}>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <CommandItem
                    key={item.path}
                    value={`${item.label} ${item.path}`}
                    onSelect={() => handleSelect(item.path)}
                    className="cursor-pointer gap-2.5"
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </React.Fragment>
        ))}
      </CommandList>
    </CommandDialog>
  );
}

export default CommandPalette;
