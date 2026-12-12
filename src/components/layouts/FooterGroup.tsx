import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
export default function FooterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="compact:hidden">
        <h3 className="mb-2 text-white">{title}</h3>
        {children}
      </div>
      <Accordion
        type="single"
        collapsible
        className="hidden compact:block [&_h3]:mb-2 [&_h3]:text-white"
      >
        <AccordionItem className="compact:border-[#444]" value="links">
          <AccordionTrigger className="compact:text-white">
            {title}
          </AccordionTrigger>
          <AccordionContent>{children}</AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
