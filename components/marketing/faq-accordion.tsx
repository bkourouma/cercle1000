import { Accordion } from "@/components/ui/accordion";

type FAQAccordionProps = {
  items: Array<{
    content: string;
    title: string;
    value: string;
  }>;
};

export function FAQAccordion({ items }: FAQAccordionProps) {
  return <Accordion items={items} />;
}
