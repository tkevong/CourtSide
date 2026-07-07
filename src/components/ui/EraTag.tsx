import { cn } from "@/lib/utils";

interface EraTagProps {
  era: string;
  className?: string;
}

export function EraTag({ era, className }: EraTagProps) {
  return (
    <span
      className={cn(
        "inline-block px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider bg-court-light text-court-mid",
        className
      )}
    >
      {era}
    </span>
  );
}
