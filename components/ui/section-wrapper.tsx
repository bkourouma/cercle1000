import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Reveal } from "./reveal";

type SectionWrapperProps = {
  bg?: "dark" | "darker" | "accent" | "transparent";
  children: ReactNode;
  className?: string;
  id?: string;
};

export function SectionWrapper({
  bg = "transparent",
  children,
  className,
  id
}: SectionWrapperProps) {
  return (
    <Reveal className={cn("section-wrapper", `is-${bg}`, className)}>
      <section id={id}>
        <div className="section-inner">{children}</div>
      </section>
    </Reveal>
  );
}
