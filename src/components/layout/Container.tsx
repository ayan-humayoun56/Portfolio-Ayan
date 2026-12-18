import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ContainerElement = "div" | "section" | "header" | "footer" | "nav";

type ContainerProps = {
  as?: ContainerElement;
  className?: string;
  children: ReactNode;
};

export function Container({
  as: Component = "div",
  className,
  children,
}: ContainerProps) {
  return (
    <Component className={cn("container-editorial", className)}>
      {children}
    </Component>
  );
}
