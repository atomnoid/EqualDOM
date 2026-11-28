"use client";
import * as Accordion from "@radix-ui/react-accordion";
export function Faq({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <Accordion.Root type="multiple" className="faq">
      {items.map(([q, a]) => (
        <Accordion.Item key={q} value={q}>
          <Accordion.Header>
            <Accordion.Trigger>
              {q}
              <span aria-hidden="true">+</span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>
            <p>{a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
