"use client";

/* ══════════════════════════════════════════════════════════════════════════
   LatestAnnouncements — «Ανακοινώσεις», right under the hero
   ──────────────────────────────────────────────────────────────────────────
   The first thing after the hero is what the Secretariat has announced
   (client feedback 06/10/2026: a clear «Ανακοινώσεις» heading over the
   admissions card). Left: the latest admissions call — cycle, status, its
   two dates, the way in — on a night-green block. Right: the newest of the
   other announcements as plain rows (Βήμα 3: no pills, no calendar leaves). The full list is /nea; the home page shows
   the news only here.

   Everything comes from src/data/announcements.ts — dates are never typed by
   hand, and with no call the card only says that the Secretariat announces
   them. The status appears after hydration, so a stale
   build can't show a wrong status.
   ══════════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  announcements,
  cycleLabel,
  formatPublished,
  latestAdmissions as call,
  summary,
  type AdmissionsStatus,
} from "@/data/announcements";
import { formatDateLong, formatDateShort } from "@/data/program";
import { useAdmissionsStatus } from "@/lib/use-admissions-status";
import { AsidePhoto } from "@/components/ui/PhotoSlot";
import { Reveal, SectionHeading, StatusTag, buttonClass } from "./lib/primitives";
import { ZigZag } from "./lib/ZigZag";

const NEXT_CYCLE_NOTE = "Τις ημερομηνίες του επόμενου κύκλου θα τις ανακοινώσει η Γραμματεία.";

/* The call has its own card, so the list shows the others. */
const latestNews = announcements.filter((a) => a.id !== call?.id).slice(0, 3);

const STATUS_LABEL: Record<AdmissionsStatus, string> = {
  open: "Ανοιχτές",
  upcoming: "Ανοίγουν σύντομα",
  closed: "Έκλεισαν",
};

/* ── The admissions call: a night-green block (Βήμα 3), no gradient, no
   watermark, no progress bar. Βήμα 4 (Μάνος, «2»): the window as one big
   line («20 Αυγ – 15 Σεπ 2026»), the state as a tag, one plain sentence. ── */
function AdmissionsCard() {
  const status = useAdmissionsStatus();

  if (!call) {
    return (
      <article className="night flex h-full flex-col justify-center bg-night p-7 text-night-ink md:p-10">
        <p className="text-label font-semibold text-hero-lime">Αιτήσεις</p>
        <h3 className="mt-3 font-display text-title font-normal">
          Τις ημερομηνίες των αιτήσεων τις ανακοινώνει η Γραμματεία
        </h3>
        <Link href="/eggrafes" className={buttonClass({ onNight: true, className: "mt-8" })}>
          Δικαιολογητικά και αίτηση
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </article>
    );
  }

  const w = call.admissions;
  const note =
    status === "closed"
      ? `Οι αιτήσεις έκλεισαν. ${NEXT_CYCLE_NOTE}`
      : status === "open"
        ? `Ανοιχτές έως ${formatDateLong(w.closes)}. ${summary(call.text)}`
        : summary(call.text);

  return (
    <article className="night flex h-full flex-col bg-night p-7 text-night-ink md:p-10">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span className="text-label font-semibold text-hero-lime">Αιτήσεις, κύκλος {cycleLabel(w)}</span>
        {status && (
          <StatusTag className="ml-auto bg-hero-lime text-night">{STATUS_LABEL[status]}</StatusTag>
        )}
      </div>

      {/* The window, big and on one line (Βήμα 4: «μεγάλη ημερομηνία») */}
      <h3 className="mt-7 font-display text-[clamp(1.85rem,2.7vw,2.9rem)] font-light leading-[1.1] tabular-nums">
        <span className="sr-only">Αιτήσεις: </span>
        {/* Each date stays whole; a window across two years wraps after the dash. */}
        <span className="whitespace-nowrap">
          <time dateTime={w.opens}>{formatDateShort(w.opens)}
            {w.opens.slice(0, 4) !== w.closes.slice(0, 4) && ` ${w.opens.slice(0, 4)}`}</time> –
        </span>{" "}
        <span className="whitespace-nowrap">
          <time dateTime={w.closes}>{formatDateShort(w.closes)}</time> {w.closes.slice(0, 4)}
        </span>
      </h3>

      <p className="mt-5 max-w-md text-small text-night-ink/75">{note}</p>

      <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-3 pt-9">
        <Link href="/eggrafes" className={buttonClass({ onNight: true })}>
          Δικαιολογητικά και αίτηση
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href={`/nea#${call.id}`}
          className="text-small font-semibold text-night-ink underline decoration-1 underline-offset-[6px] transition-colors hover:text-hero-lime"
        >
          Η ανακοίνωση
        </Link>
      </div>
    </article>
  );
}

/* ── The newest other announcements: plain rows under one 2px rule ── */
function NewsList() {
  return (
    <ul className="flex h-full flex-col">
      {latestNews.map((n) => (
        <li key={n.id} className="border-t-2 border-ihu-green-dark py-5">
          <Link href={`/nea#${n.id}`} className="group block">
            <span className="text-label text-text-secondary">{formatPublished(n.published)}</span>
            <span className="mt-1.5 block font-display text-[1.3rem] font-normal leading-snug text-text-primary decoration-1 underline-offset-4 group-hover:underline">
              {n.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LatestAnnouncements() {
  return (
    <section id="anakoinoseis" aria-label="Ανακοινώσεις" className="relative z-10 w-full py-16 md:py-24 lg:py-28">
      {/* Two thirds on the left, a photo in the right third */}
      <ZigZag side="left" aside={<AsidePhoto photo="homeEvents" />}>
        <SectionHeading
          label="Ενημέρωση"
          title="Ανακοινώσεις"
          description="Αιτήσεις, εκδηλώσεις και νέα του ΠΜΣ, όπως τα ανακοινώνει η Γραμματεία."
          action={{ href: "/nea", label: "Όλες οι ανακοινώσεις" }}
        />

        {/* The call carries the weight (7 of 12 columns), the news list the rest */}
        <div className="mt-10 grid gap-5 md:mt-12 xl:grid-cols-12 xl:gap-6">
          <Reveal direction="up" delay={0.04} className="h-full xl:col-span-7">
            <AdmissionsCard />
          </Reveal>
          {latestNews.length > 0 && (
            <Reveal direction="up" delay={0.12} className="h-full xl:col-span-5">
              <NewsList />
            </Reveal>
          )}
        </div>
      </ZigZag>
    </section>
  );
}

export default LatestAnnouncements;
