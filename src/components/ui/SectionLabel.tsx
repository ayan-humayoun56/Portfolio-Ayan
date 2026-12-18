import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionLabelProps = {
  index: string;
  children: ReactNode;
  className?: string;
};

export function SectionLabel({
  index,
  children,
  className,
}: SectionLabelProps) {
  return (
    <div
      className={cn(
        "label-mono flex items-center gap-3 text-[color:var(--text-secondary)]",
        className,
      )}
    >
      <span aria-hidden className="text-[color:var(--accent-strong)]">
        {index}
      </span>
      <span aria-hidden className="h-px w-8 bg-current opacity-40" />
      <span>{children}</span>
    </div>
  );
}
