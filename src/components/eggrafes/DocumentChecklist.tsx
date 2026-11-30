"use client";

/* ══════════════════════════════════════════════════════════════════════════
   DocumentChecklist — the signature of /eggrafes (Βήμα 6)
   ──────────────────────────────────────────────────────────────────────────
   The required documents as a real checklist: a native checkbox and label
   per document, what it is and how to get it, «Προαιρετικό» as plain text.
   The ticks stay in this browser only (localStorage, every access guarded),
   with «x από y έτοιμα», «Καθαρισμός» and «Εκτύπωση λίστας».
   The list itself lives in src/data/program.ts (requiredDocuments).
   ══════════════════════════════════════════════════════════════════════════ */

import { useCallback, useSyncExternalStore } from "react";
import { Check, Printer, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { contact, requiredDocuments, submission } from "@/data/program";

const KEY = "kosmitologia:dikaiologitika:v1";
const EVENT = "dikaiologitika-change";
const required = requiredDocuments.filter((d) => !d.optional);

/* ── storage: a tiny external store over localStorage ── */
function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}
function write(ids: string[]) {
  try {
    if (ids.length) window.localStorage.setItem(KEY, ids.join(","));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* private window or blocked storage: the ticks just don't persist */
  }
  window.dispatchEvent(new Event(EVENT));
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/* A fallback for when storage throws: ticks still work for this visit. */
let memory = "";

export function useChecklist() {
  const raw = useSyncExternalStore(subscribe, () => read() || memory, () => "");
  const checked = new Set(raw ? raw.split(",") : []);
  const toggle = useCallback(
    (id: string) => {
      const next = new Set(checked);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      memory = [...next].join(",");
      write([...next]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [raw],
  );
  const clear = useCallback(() => {
    memory = "";
    write([]);
  }, []);
  const done = required.filter((d) => checked.has(d.id)).length;
  return { checked, toggle, clear, done, total: required.length };
}

function Box({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none flex size-7 shrink-0 items-center justify-center border-2 transition-colors",
        on ? "border-ihu-green-dark bg-ihu-green-dark text-white" : "border-ihu-green-dark/55 bg-white",
      )}
    >
      {on && <Check size={18} strokeWidth={3} />}
    </span>
  );
}

function Row({
  doc,
  on,
  onToggle,
}: {
  doc: (typeof requiredDocuments)[number];
  on: boolean;
  onToggle: () => void;
}) {
  const id = `doc-${doc.id}`;
  return (
    <li>
      <label
        htmlFor={id}
        className="flex min-h-11 cursor-pointer items-start gap-4 py-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring sm:gap-5 sm:py-5"
      >
        <input id={id} type="checkbox" checked={on} onChange={onToggle} className="sr-only" />
        <Box on={on} />
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block font-display text-[1.3rem] leading-snug transition-colors sm:text-title",
              on ? "text-text-secondary" : "text-text-primary",
            )}
          >
            {doc.title}
          </span>
          <span className="mt-1 block text-small text-text-secondary">{doc.description}</span>
        </span>
      </label>
    </li>
  );
}

function Toolbar() {
  const { done, total, clear, checked } = useChecklist();
  const btn =
    "inline-flex min-h-11 items-center gap-2 text-small font-semibold text-ihu-green-dark underline decoration-ihu-green-dark/35 underline-offset-4 transition-colors hover:decoration-ihu-green-dark";
  return (
    <div className="print:hidden">
      <p aria-live="polite" className="font-display font-light leading-none text-text-primary">
        <span className="text-[3.25rem] tabular-nums lg:text-[3.75rem]">{done}</span>{" "}
        <span className="ml-1 text-title text-text-secondary">από {total}</span>
      </p>
      <p className="mt-2 text-small text-text-secondary">
        υποχρεωτικά δικαιολογητικά έτοιμα. Τα τικ μένουν μόνο σε αυτή τη συσκευή.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-6">
        <button type="button" onClick={() => window.print()} className={btn}>
          <Printer size={16} aria-hidden /> Εκτύπωση λίστας
        </button>
        {checked.size > 0 && (
          <button type="button" onClick={clear} className={btn}>
            <RotateCcw size={16} aria-hidden /> Καθαρισμός
          </button>
        )}
      </div>
    </div>
  );
}

function Rows({ docs }: { docs: typeof requiredDocuments }) {
  const { checked, toggle } = useChecklist();
  return (
    <ul className="checklist">
      {docs.map((d) => (
        <Row key={d.id} doc={d} on={checked.has(d.id)} onToggle={() => toggle(d.id)} />
      ))}
    </ul>
  );
}

const TITLE = "Δικαιολογητικά";
const INTRO = "Ό,τι κατατίθεται μαζί με το έντυπο αίτησης, όπως το ορίζουν το έντυπο και ο Οδηγός Σπουδών.";

function Heading() {
  return (
    <div>
      <h2 className="font-display text-[2.4rem] font-light leading-[1.06] tracking-[-0.01em] text-text-primary lg:text-headline">
        {TITLE}
      </h2>
      <p className="mt-4 max-w-md text-body text-text-secondary">{INTRO}</p>
      {/* Only on paper: whose list it is and where it goes */}
      <p className="mt-3 hidden max-w-xl text-small text-text-secondary print:block">
        ΠΜΣ «Κοσμητολογία», Διεθνές Πανεπιστήμιο της Ελλάδος. {submission.full.value} Τηλ. {contact.phone.value} ·{" "}
        {contact.email.value}
      </p>
    </div>
  );
}

/* Βήμα 6, «3»: two groups, the required seven (2/3) and the ones that count
   when they exist (1/3); the counter and actions beside the title. */
export function DocumentChecklist() {
  const opt = requiredDocuments.filter((d) => d.optional);
  return (
    <section id="dikaiologitika" className="checklist-print relative z-10 scroll-mt-28 py-16 md:py-24">
      <div className="section-container px-4">
        <div className="grid gap-8 lg:grid-cols-3 lg:items-end lg:gap-12">
          <div className="lg:col-span-2">
            <Heading />
          </div>
          <Toolbar />
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-12">
          <div className="rule-card pt-4 lg:col-span-2">
            <h3 className="text-label font-semibold text-ihu-green-dark">Υποχρεωτικά</h3>
            <Rows docs={required} />
          </div>
          <div className="rule-card pt-4">
            <h3 className="text-label font-semibold text-ihu-green-dark">Εάν υπάρχουν</h3>
            <Rows docs={opt} />
          </div>
        </div>
      </div>
    </section>
  );
}
