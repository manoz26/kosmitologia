"use client";

/* ══════════════════════════════════════════════════════════════════════════
   SpecializationTracks3D — "Ένα πρόγραμμα, δύο ειδικεύσεις"
   ──────────────────────────────────────────────────────────────────────────
   The flagship, scroll-driven view of the curriculum that makes the TWO
   specialisations unmistakable. A central rail fills with scroll: shared
   (core) courses sit centred on it, while at each semester the path forks
   left (Παρασκευή & Αξιολόγηση) and right (Εφαρμογές στη Δερματολογία) into a
   pair of specialisation-only courses, then merges again for the thesis.

   Every course is a button → opens a modal with the full, verified record from
   the official study guide: περίληψη, περιεχόμενο, διδάσκοντες, βιβλιογραφία,
   μαθησιακά αποτελέσματα και τρόπος αξιολόγησης.
   ══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, X } from "lucide-react";

import {
  courses,
  curriculum,
  specializations,
  getSpecializationCourses,
  getSpecializationEcts,
  type Course,
} from "@/data/courses";
import { useHashTarget } from "@/lib/use-hash-target";
import { cn } from "@/lib/utils";
import { PhotoSlot } from "@/components/ui/PhotoSlot";
import type { PhotoKey } from "@/data/photos";
import { Icon, Reveal, SectionHeading } from "./lib/primitives";

import { useReduced } from "./lib/hooks";

/* #mathima-<code> opens that course (the site search links here). */
const COURSE_HASH = "mathima-";

const SEM_LABEL: Record<number, string> = { 1: "Α' Εξάμηνο", 2: "Β' Εξάμηνο", 3: "Γ' Εξάμηνο" };
const SEM_NUMERAL: Record<number, string> = { 1: "Α", 2: "Β", 3: "Γ" };

const CORE_ACCENT = "#5F712A";

/* Βήμα 5 (29/11/2026): ο Μάνος κράτησε τη μορφή που είχε ήδη («απλά δεν έχει
   φωτογραφίες… κάν' του απλά ένα φινίρισμα»). The layout stays (white object
   cards on the rail); gone are the gradient heads, the sheen, the lime bands
   and the glows. Each specialisation gets one photo at the head of its card. */
const SPEC_PHOTO: Record<"preparation" | "dermatology", PhotoKey> = {
  preparation: "specPrep",
  dermatology: "specDerm",
};

/* «COSM1001 · 8 ECTS · κοινό»: one quiet line instead of three pills. */
function metaLine(course: Course, core: boolean) {
  return [course.code, `${course.ects} ECTS`, core ? "κοινό" : null].filter(Boolean).join(" · ");
}

function specMeta(id: "preparation" | "dermatology") {
  return specializations.find((s) => s.id === id)!;
}

const CARD =
  "rounded-3xl bg-white text-left transition-shadow duration-300 hover:ring-1 hover:ring-ihu-green/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ihu-green-dark focus-visible:ring-offset-4 focus-visible:ring-offset-page";

/* ────────────────────────────────────────────
   Shared (core) course card — centred on the rail
   ──────────────────────────────────────────── */

function SharedCard({ course, onOpen }: { course: Course; onOpen: (c: Course) => void }) {
  return (
    <Reveal direction="up" className="relative mx-auto w-full max-w-xl">
      <button
        id={`${COURSE_HASH}${course.code}`}
        onClick={() => onOpen(course)}
        className={cn(CARD, "group relative flex w-full items-center gap-4 px-5 py-4 md:px-6")}
      >
        <div className="min-w-0 flex-1">
          <p className="text-label font-normal text-text-secondary">{metaLine(course, true)}</p>
          <h4 className="mt-1 text-body font-semibold leading-snug text-text-primary">{course.nameGr}</h4>
        </div>
        <ArrowRight size={18} aria-hidden className="shrink-0 text-ihu-green-dark transition-transform duration-300 group-hover:translate-x-0.5" />
      </button>
    </Reveal>
  );
}

/* ────────────────────────────────────────────
   Specialisation (fork) course card — offset lane
   ──────────────────────────────────────────── */

function ForkCard({
  course,
  side,
  onOpen,
}: {
  course: Course;
  side: "preparation" | "dermatology";
  onOpen: (c: Course) => void;
}) {
  const meta = specMeta(side);
  return (
    <Reveal direction={side === "preparation" ? "left" : "right"} className="h-full">
      <button
        id={`${COURSE_HASH}${course.code}`}
        onClick={() => onOpen(course)}
        className={cn(CARD, "group relative flex h-full w-full flex-col p-5 md:p-6")}
      >
        <p className="text-label font-semibold text-ihu-green-dark">Μόνο στην Ειδίκευση {meta.numeral}</p>
        <p className="mt-1 text-label font-normal text-text-secondary">{metaLine(course, false)}</p>
        <h4 className="mt-2 text-body font-semibold leading-snug text-text-primary">{course.nameGr}</h4>
        <p className="mt-2 line-clamp-3 text-small text-text-secondary">{course.description}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-label font-semibold text-ihu-green-dark">
          Στοιχεία μαθήματος
          <ArrowRight size={14} aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </button>
    </Reveal>
  );
}

/* ────────────────────────────────────────────
   Fork block — the moment the two paths diverge
   ──────────────────────────────────────────── */

function ForkBlock({
  prep,
  derm,
  onOpen,
}: {
  prep: Course;
  derm: Course;
  onOpen: (c: Course) => void;
}) {
  /* the two short elbows that carry the rail into each lane */
  const elbow = "pointer-events-none absolute -top-8 hidden h-8 w-16 border-t-2 border-ihu-green-dark/40 md:block";
  return (
    <div className="relative">
      {/* divergence label + splitter */}
      <Reveal direction="up" className="relative z-10 mx-auto mb-6 flex w-fit flex-col items-center">
        <span className="flex h-8 w-8 items-center justify-center bg-page text-ihu-green-dark">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 20V12" />
            <path d="M12 12C12 8 9 6 5 5" />
            <path d="M12 12C12 8 15 6 19 5" />
          </svg>
        </span>
        <span className="mt-1 bg-page px-3 py-1 text-label font-semibold text-ihu-green-dark">Εδώ διαφοροποιείται η ειδίκευση</span>
      </Reveal>

      {/* the two diverging lanes */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
        <div className="relative">
          <div aria-hidden className={cn(elbow, "right-3 rounded-tr-[14px] border-r-2")} />
          <ForkCard course={prep} side="preparation" onOpen={onOpen} />
        </div>
        <div className="relative">
          <div aria-hidden className={cn(elbow, "left-3 rounded-tl-[14px] border-l-2")} />
          <ForkCard course={derm} side="dermatology" onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Semester marker
   ──────────────────────────────────────────── */

function SemesterMarker({ semester, ects }: { semester: number; ects: number }) {
  return (
    <Reveal direction="up" className="relative z-10 mx-auto flex w-fit items-center gap-4">
      <span className="flex h-16 w-16 items-center justify-center bg-ihu-green-dark font-display text-title font-light text-white">
        {SEM_NUMERAL[semester]}
      </span>
      <div className="bg-page pr-3">
        <h3 className="font-display text-title font-normal text-text-primary">{SEM_LABEL[semester]}</h3>
        <p className="text-small font-semibold text-ihu-green-dark">{ects} ECTS</p>
      </div>
    </Reveal>
  );
}

/* ────────────────────────────────────────────
   The two specialisations, side by side — one photo each
   ──────────────────────────────────────────── */

function SplitBanner() {
  return (
    <div className="relative mx-auto mt-10 max-w-6xl md:mt-12">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {specializations.map((s, i) => {
          const count = getSpecializationCourses(s.id).length;
          const ects = getSpecializationEcts(s.id);
          return (
            <Reveal key={s.id} direction={i === 0 ? "left" : "right"} className="h-full">
              <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-white">
                <PhotoSlot photo={SPEC_PHOTO[s.id]} drift={false} sizes="(min-width: 768px) 45vw, 100vw" className="aspect-[16/7] w-full" />
                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <p className="text-label font-semibold text-ihu-green-dark">Ειδίκευση {s.numeral}</p>
                  <h3 className="mt-1 font-display text-title font-normal leading-snug text-text-primary">{s.nameGr}</h3>
                  <p className="mt-3 text-small text-text-secondary">{s.tagline}</p>
                  <p className="mt-auto pt-4 text-small font-semibold text-ihu-green-dark">
                    {count} μαθήματα, {ects} ECTS
                  </p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Course detail modal
   Rendered through a portal into <body>: inside the section it sat under
   3D-transformed ancestors, so `position: fixed` was relative to them (not
   the viewport) and the navbar covered its top. A compact header + a body
   that scrolls on its own keep the whole card on screen at any height.
   ──────────────────────────────────────────── */

function CourseModal({ course, onClose }: { course: Course; onClose: () => void }) {
  const meta = course.stream === "core" ? null : specMeta(course.stream);
  const accent = meta?.accent ?? CORE_ACCENT;

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  /* The parent passes a new arrow on every render; keep the latest one so the
     effect below runs once per opening (focus must not jump back). */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  /* Esc closes; focus moves into the card, Tab stays inside it, and on close
     it returns to the course that opened it (Βήμα 9, keyboard). */
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onCloseRef.current();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <div aria-hidden className="absolute inset-0 bg-ihu-green-dark/30 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={course.nameGr}
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 30, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[min(80dvh,680px)] sm:rounded-3xl"
      >
        {/* header band */}
        <div className="relative shrink-0 bg-night px-5 pb-5 pt-5 md:px-6">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Κλείσιμο"
            className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-md text-night-ink transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero-lime"
          >
            <X size={18} aria-hidden />
          </button>
          <p className="pr-10 text-label font-normal text-night-ink/75">
            {[course.code, SEM_LABEL[course.semester], `${course.ects} ECTS`, course.type].join(" · ")}
          </p>
          <h3 className="mt-3 font-display text-[1.4rem] font-normal leading-snug text-white sm:text-title">{course.nameGr}</h3>
          <p className="mt-0.5 text-small italic text-night-ink/70">{course.nameEn}</p>
          <p className="mt-3 text-label font-semibold text-hero-lime">
            {course.stream === "core" ? "Κοινό και στις δύο ειδικεύσεις" : `Ειδίκευση ${meta!.numeral}: ${meta!.nameGr}`}
          </p>
        </div>

        {/* scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 md:p-6">
          <p className="text-sm leading-relaxed text-text-secondary">{course.description}</p>

          {course.content && course.content.length > 0 && (
            <Block title="Περιεχόμενο μαθήματος" accent={accent}>
              <ul className="space-y-1.5">
                {course.content.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-sm text-text-primary/90">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: accent }} />
                    {c}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {course.outcomes && course.outcomes.length > 0 && (
            <Block title="Μαθησιακά αποτελέσματα" accent={accent}>
              <ul className="space-y-1.5">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-sm text-text-primary/90">
                    <Icon name="check" size={15} className="mt-0.5 shrink-0 text-ihu-green" />
                    {o}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {course.skills && course.skills.length > 0 && (
            <Block title="Δεξιότητες" accent={accent}>
              <p className="text-small text-text-primary/90">{course.skills.join(", ")}</p>
            </Block>
          )}

          {course.professors && course.professors.length > 0 && (
            <Block title="Διδάσκοντες" accent={accent}>
              <p className="text-small text-text-primary/90">{course.professors.join(", ")}</p>
            </Block>
          )}

          {course.books && course.books.length > 0 && (
            <Block title="Ενδεικτική βιβλιογραφία" accent={accent}>
              <ul className="space-y-1.5">
                {course.books.map((b) => (
                  <li key={b} className="text-sm text-text-secondary">
                    {b}
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {course.assessment && (
            <Block title="Τρόπος αξιολόγησης" accent={accent}>
              <p className="text-sm text-text-primary/90">{course.assessment}</p>
            </Block>
          )}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

function Block({
  title,
  accent,
  children,
}: {
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5 border-t border-ihu-green-dark/10 pt-5">
      <p className="mb-2.5 text-label font-semibold" style={{ color: accent }}>
        {title}
      </p>
      {children}
    </div>
  );
}

/* ────────────────────────────────────────────
   Section
   ──────────────────────────────────────────── */

export function SpecializationTracks3D() {
  const [selected, setSelected] = useState<Course | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const reduced = useReduced();

  /* A link to #mathima-<code> opens that course's details. */
  useHashTarget(COURSE_HASH, (code) => {
    const course = courses.find((c) => c.code === code);
    if (course) setSelected(course);
  });

  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start 70%", "end 65%"] });
  const fill = useSpring(useTransform(scrollYProgress, [0, 1], [0, 1]), {
    stiffness: 110,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section id="specializations" className="relative w-full overflow-hidden py-16 md:py-24 lg:py-28">
      <div className="section-container relative z-10 px-4">
        <SectionHeading
          label="Δύο Κατευθύνσεις"
          title="Ένα πρόγραμμα, δύο ειδικεύσεις"
          description="Το πρόγραμμα ξεκινά με κοινό κορμό και, σε κάθε εξάμηνο, διακλαδώνεται σε δύο ειδικεύσεις. Η διαδρομή αποτυπώνεται με την κύλιση και κάθε μάθημα ανοίγει για αναλυτικά στοιχεία."
        />

        {/* two specialisations, side by side */}
        <SplitBanner />

        {/* the branching timeline */}
        <div ref={railRef} className="relative mx-auto mt-20 max-w-6xl">
          {/* central rail (behind everything) */}
          <div
            aria-hidden
            className={cn("pointer-events-none absolute left-1/2 top-0 bottom-0 hidden -translate-x-1/2 w-1 bg-ihu-green-dark/15 md:block")}
          />
          <motion.div
            aria-hidden
            className={cn("pointer-events-none absolute left-1/2 top-0 hidden origin-top -translate-x-1/2 w-1 bg-ihu-green-dark md:block")}
            style={{ scaleY: reduced ? 1 : fill, height: "100%" }}
          />

          <div className="relative space-y-16 md:space-y-20">
            {curriculum.map((row) => (
              <div key={row.semester} className="space-y-8">
                <SemesterMarker
                  semester={row.semester}
                  ects={row.shared.reduce((s, c) => s + c.ects, 0) + (row.fork ? row.fork.preparation.ects : 0)}
                />

                {row.shared.length > 0 && (
                  <div className="space-y-4">
                    {row.shared.map((c) => (
                      <SharedCard key={c.code} course={c} onOpen={setSelected} />
                    ))}
                  </div>
                )}

                {row.fork && <ForkBlock prep={row.fork.preparation} derm={row.fork.dermatology} onOpen={setSelected} />}
              </div>
            ))}

            {/* merge note */}
            <Reveal direction="up" className="relative z-10 mx-auto w-fit">
              <p className="bg-page px-4 py-2 text-small font-semibold text-ihu-green-dark">
                Και οι δύο δρόμοι καταλήγουν στη διπλωματική εργασία.
              </p>
            </Reveal>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selected && <CourseModal course={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </section>
  );
}

export default SpecializationTracks3D;
