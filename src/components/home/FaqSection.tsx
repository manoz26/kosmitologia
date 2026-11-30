"use client";

/* ══════════════════════════════════════════════════════════════════════════
   FaqSection
   ──────────────────────────────────────────────────────────────────────────
   Frequently asked questions as a plain list (Βήμα 6): no cards, no green
   circles — one hairline between questions and a thin «+» that turns into
   «×» when open. The heading and the way to the Secretariat hold the left
   four columns (sticky on desktop). Live data from @/data/faq; the questions
   keep the polite plural (a tone exception).
   ══════════════════════════════════════════════════════════════════════════ */

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { useHashTarget } from "@/lib/use-hash-target";
import { faqItems } from "@/data/faq";
import { ArrowLink, SectionHeading } from "./lib/primitives";

function FaqRow({
  id,
  question,
  answer,
  open,
  onToggle,
}: {
  id: string;
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div id={id} className="scroll-mt-28 border-b border-ihu-green-dark/15">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          className="flex min-h-11 w-full items-start justify-between gap-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-expanded={open}
          aria-controls={`${id}-answer`}
        >
          <span className="font-display text-[1.2rem] leading-snug text-text-primary sm:text-[1.35rem]">{question}</span>
          <Plus
            aria-hidden
            size={22}
            strokeWidth={1.5}
            className={cn(
              "mt-1 shrink-0 text-ihu-green-dark transition-transform duration-300 motion-reduce:transition-none",
              open && "rotate-45",
            )}
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-answer`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-6 pr-10 text-body text-text-secondary">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  /* A link to #faq-<n> opens that answer (the site search links here). */
  useHashTarget("faq-", (n) => {
    const i = Number(n);
    if (Number.isInteger(i) && i >= 0 && i < faqItems.length) setOpen(i);
  });

  return (
    <section id="faq" className="relative w-full py-16 md:py-24">
      <div className="section-container relative z-10 grid gap-10 px-4 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              align="left"
              label="Συχνές ερωτήσεις"
              title="Ό,τι χρειάζεται να ξέρετε"
              description="Από τη διάρκεια και τα δίδακτρα μέχρι τα δικαιολογητικά και τη διαδικασία επιλογής."
            />

            <div className="mt-8">
              <p className="font-display text-title text-text-primary">Έχετε άλλη ερώτηση;</p>
              <p className="mt-2 text-small text-text-secondary">Η Γραμματεία του ΠΜΣ είναι στη διάθεσή σας.</p>
              <ArrowLink href="/epikoinonia" className="mt-4">
                Επικοινωνία
              </ArrowLink>
            </div>
          </div>
        </div>

        <div className="border-t border-ihu-green-dark/15 lg:col-span-8">
          {faqItems.map((item, i) => (
            <FaqRow
              key={item.question}
              id={`faq-${i}`}
              question={item.question}
              answer={item.answer}
              open={open === i}
              onToggle={() => setOpen((cur) => (cur === i ? null : i))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
