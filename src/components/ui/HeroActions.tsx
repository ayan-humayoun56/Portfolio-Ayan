import { cn } from "@/lib/utils";

type HeroActionsProps = {
  className?: string;
};

export function HeroActions({ className }: HeroActionsProps) {
  return (
    <div className={cn("hero-actions", className)}>
      <a href="#work" className="hero-cta-primary" data-hero-magnetic>
        <span>View my work</span>
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          className="hero-cta-arrow"
        >
          <path
            d="M1 7H13M13 7L7.5 1.5M13 7L7.5 12.5"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
      </a>
    </div>
  );
}
