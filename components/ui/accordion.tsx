"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

type AccordionProps = {
  items: Array<{
    content: ReactNode;
    title: string;
    value: string;
  }>;
};

export function Accordion({ items }: AccordionProps) {
  return (
    <AccordionPrimitive.Root className="accordion-root" collapsible type="single">
      {items.map((item) => (
        <AccordionPrimitive.Item key={item.value} className="accordion-item" value={item.value}>
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className="accordion-trigger">
              <span>{item.title}</span>
              <ChevronDown size={18} />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="accordion-content">
            {item.content}
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
