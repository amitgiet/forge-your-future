import { useMemo, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

export interface TaxonomyItem {
  value: string;
  label: string;
  badge?: string;
  group?: string;
  keywords?: string[];
}

export interface TaxonomyPopoverOrSheetProps {
  items: TaxonomyItem[];
  value: string;
  onSelect: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  title?: string;
  className?: string;
  disabled?: boolean;
}

export const TaxonomyPopoverOrSheet = ({
  items,
  value,
  onSelect,
  placeholder = 'Select option...',
  searchPlaceholder = 'Search...',
  emptyText = 'No matches found.',
  title,
  className,
  disabled = false,
}: TaxonomyPopoverOrSheetProps) => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const selectedItem = useMemo(
    () => items.find((item) => item.value === value) ?? null,
    [items, value],
  );

  const groupedItems = useMemo(() => {
    const groups = new Map<string, TaxonomyItem[]>();
    for (const item of items) {
      const key = item.group ?? '';
      const existing = groups.get(key);
      if (existing) {
        existing.push(item);
      } else {
        groups.set(key, [item]);
      }
    }
    return Array.from(groups.entries());
  }, [items]);

  const handleSelect = (selectedValue: string) => {
    onSelect(selectedValue);
    setOpen(false);
  };

  const triggerButton = (
    <button
      type="button"
      role="combobox"
      aria-expanded={open}
      disabled={disabled}
      className={cn(
        'flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-sm text-foreground shadow-sm transition-colors hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span className={cn('truncate', !selectedItem && 'text-muted-foreground')}>
          {selectedItem ? selectedItem.label : placeholder}
        </span>
        {selectedItem?.badge && (
          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {selectedItem.badge}
          </span>
        )}
      </span>
      <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
    </button>
  );

  const commandContent = (
    <Command className="bg-popover">
      <CommandInput placeholder={searchPlaceholder} />
      <CommandList className={cn(isMobile ? 'max-h-[60vh]' : 'max-h-[300px] md:max-h-[360px] md:overflow-y-auto')}>
        <CommandEmpty>{emptyText}</CommandEmpty>
        {groupedItems.map(([groupName, groupItems]) => (
          <CommandGroup
            key={groupName || '__ungrouped__'}
            heading={groupName || undefined}
          >
            {groupItems.map((item) => {
              const isSelected = item.value === value;
              const searchKeywords = [
                item.value,
                item.label,
                ...(item.badge ? [item.badge] : []),
                ...(item.group ? [item.group] : []),
                ...(item.keywords ?? []),
              ];

              return (
                <CommandItem
                  key={item.value}
                  value={`${item.label}::${item.value}`}
                  keywords={searchKeywords}
                  onSelect={() => handleSelect(item.value)}
                  className="flex items-center gap-2 py-2.5 cursor-pointer"
                >
                  <Check
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isSelected ? 'opacity-100 text-primary' : 'opacity-0',
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {item.badge}
                    </span>
                  )}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={(nextOpen) => !disabled && setOpen(nextOpen)}>
        <SheetTrigger asChild>{triggerButton}</SheetTrigger>
        <SheetContent
          side="bottom"
          className="rounded-t-2xl p-0 pb-4 max-h-[85vh] overflow-hidden"
        >
          <SheetHeader className="border-b border-border px-4 pt-4 pb-3 pr-10 text-left">
            <SheetTitle className="text-base font-semibold">
              {title || placeholder}
            </SheetTitle>
          </SheetHeader>
          {commandContent}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Popover open={open} onOpenChange={(nextOpen) => !disabled && setOpen(nextOpen)}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[260px] p-0 md:w-[360px] md:max-w-[90vw] md:max-h-[70vh] md:overflow-hidden"
      >
        {commandContent}
      </PopoverContent>
    </Popover>
  );
};

export default TaxonomyPopoverOrSheet;
