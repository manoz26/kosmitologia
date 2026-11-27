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
  type AdmissionsStatus,
} from "@/data/announcements";
import { formatDate, formatDateLong } from "@/data/program";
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
   watermark, no progress bar — the two dates and the state say it all. ── */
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

  const opens = formatDateLong(call.admissions.opens);
  const closes = formatDateLong(call.admissions.closes);
  const headline =
    status === "open"
      ? `Οι αιτήσεις είναι ανοιχτές έως ${closes}`
      : status === "closed"
        ? `Οι αιτήσεις έκλεισαν στις ${closes}`
        : status === "upcoming"
          ? `Οι αιτήσεις ανοίγουν ${opens}`
          : `Αιτήσεις: ${opens} – ${closes}`;

  return (
    <article className="night flex h-full flex-col bg-night p-7 text-night-ink md:p-10">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span className="text-label font-semibold text-hero-lime">
          Κύκλος σπουδών {cycleLabel(call.admissions)}
        </span>
        <span className="text-label text-night-ink/60">{formatPublished(call.published)}</span>
        {status && (
          <StatusTag className="ml-auto bg-hero-lime text-night">{STATUS_LABEL[status]}</StatusTag>
        )}
      </div>

      <h3 className="mt-5 font-display text-title font-normal md:text-[2rem] md:leading-tight">{headline}</h3>

      {/* The window: both dates, as plain text */}
      <dl className="mt-7 flex gap-12">
        <div>
          <dt className="text-label text-night-ink/60">Έναρξη</dt>
          <dd className="mt-1 text-body font-semibold tabular-nums">{formatDate(call.admissions.opens)}</dd>
        </div>
        <div>
          <dt className="text-label text-night-ink/60">Λήξη</dt>
          <dd className="mt-1 text-body font-semibold tabular-nums">{formatDate(call.admissions.closes)}</dd>
        </div>
      </dl>

      {status === "closed" && <p className="mt-5 text-small text-night-ink/75">{NEXT_CYCLE_NOTE}</p>}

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
    <ul className="rule-card flex h-full flex-col gap-7">
      {latestNews.map((n) => (
        <li key={n.id}>
          <Link href={`/nea#${n.id}`} className="group block">
            <span className="flex flex-wrap gap-x-3 text-label">
              <span className="text-text-secondary">{formatPublished(n.published)}</span>
              <span className="font-semibold text-ihu-green-dark">{n.tag}</span>
            </span>
            <span className="mt-1.5 block text-body font-semibold leading-snug text-text-primary decoration-1 underline-offset-4 group-hover:underline">
              {n.title}
            </span>
            <span className="mt-1 line-clamp-2 text-small text-text-secondary">{n.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LatestAnnouncements() {
  return (
    <section id="anakoinoseis" aria-label="Ανακοινώσεις" className="relative z-10 w-full py-20 md:py-24">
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
