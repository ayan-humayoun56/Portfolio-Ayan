import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Theme = "dark" | "light";

type ThemeSectionProps = {
  id?: string;
  theme: Theme;
  tone?: "base" | "raised";
  labelledBy?: string;
  className?: string;
  children: ReactNode;
};

export function ThemeSection({
  id,
  theme,
  tone = "base",
  labelledBy,
  className,
  children,
}: ThemeSectionProps) {
  return (
    <section
      id={id}
      data-theme={theme}
      aria-labelledby={labelledBy}
      className={cn("section-shell", tone === "raised" && "tone-raised", className)}
    >
      {children}
    </section>
  );
}
