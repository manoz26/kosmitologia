"use client";

/* ══════════════════════════════════════════════════════════════════════════
   NewsSection
   ──────────────────────────────────────────────────────────────────────────
   The /nea archive: every announcement (src/data/announcements.ts), newest
   first. Each one carries its id, so the home page and /eggrafes can link to
   /nea#id. The page title (LachaniPageHeader) is the heading.

   Βήμα 8 (Μάνος, «3»): the latest admissions call on its own night-green
   block — title, the window as one big line, its state, the way in — and the
   other announcements under it as plain rows under a 2px rule (no box, no
   shadow, the category as plain text). Dates come only from the
   announcement. Without a call, every announcement is a row.
   ══════════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  announcements,
  cycleLabel,
  formatPublished,
  latestAdmissions as call,
  type AdmissionsAnnouncement,
  type AdmissionsStatus,
  type Announcement,
} from "@/data/announcements";
import { formatDate, formatDateLong, formatDateShort } from "@/data/program";
import { useAdmissionsStatus } from "@/lib/use-admissions-status";
import { AnnouncementBody } from "@/components/ui/AnnouncementBody";
import { Reveal, StatusTag, buttonClass } from "./lib/primitives";
import { ZigZag } from "./lib/ZigZag";

const STATUS_LABEL: Record<AdmissionsStatus, string> = {
  open: "Ανοιχτές",
  upcoming: "Ανοίγουν σύντομα",
  closed: "Έκλεισαν",
};

function Row({ item, i }: { item: Announcement; i: number }) {
  return (
    <Reveal as="li" delay={Math.min(i, 5) * 0.05} direction="up">
      <article
        id={item.id}
        className="grid scroll-mt-28 gap-3 border-t-2 border-ihu-green-dark py-7 md:grid-cols-12 md:gap-8 md:py-9"
      >
        <p className="text-label text-text-secondary md:col-span-3">
          <time dateTime={item.published}>{formatPublished(item.published)}</time>
          <span className="mt-1 block font-semibold text-ihu-green-dark">{item.tag}</span>
        </p>
        <div className="md:col-span-9">
          <h2 className="font-display text-title font-normal leading-snug text-text-primary">{item.title}</h2>
          {item.admissions && (
            <p className="mt-3 text-small font-semibold text-text-primary">
              Κύκλος {cycleLabel(item.admissions)}. Αιτήσεις {formatDate(item.admissions.opens)} –{" "}
              {formatDate(item.admissions.closes)}
            </p>
          )}
          <AnnouncementBody item={item} className="mt-3 max-w-[64ch] text-body text-text-secondary" />
        </div>
      </article>
    </Reveal>
  );
}

/* The latest admissions call, on night green */
function Featured({ item }: { item: AdmissionsAnnouncement }) {
  const status = useAdmissionsStatus();
  const w = item.admissions;
  const note =
    status === "closed"
      ? "Οι αιτήσεις έκλεισαν. Τις ημερομηνίες του επόμενου κύκλου θα τις ανακοινώσει η Γραμματεία."
      : status === "open"
        ? `Ανοιχτές έως ${formatDateLong(w.closes)}.`
        : null;
  const sameYear = w.opens.slice(0, 4) === w.closes.slice(0, 4);

  return (
    <article id={item.id} className="night scroll-mt-28 bg-night p-7 text-night-ink md:p-12">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <p className="text-label font-semibold text-hero-lime">
          <time dateTime={item.published}>{formatPublished(item.published)}</time>, {item.tag}
        </p>
        {status && <StatusTag className="ml-auto bg-hero-lime text-night">{STATUS_LABEL[status]}</StatusTag>}
      </div>
      <h2 className="mt-6 text-balance font-display text-[clamp(2rem,2.9vw,3rem)] font-light leading-[1.08]">
        {item.title}
      </h2>
      <p className="mt-6 font-display text-[clamp(1.5rem,2.3vw,2.3rem)] font-light tabular-nums">
        <span className="sr-only">Αιτήσεις: </span>
        <time dateTime={w.opens}>
          {formatDateShort(w.opens)}
          {!sameYear && ` ${w.opens.slice(0, 4)}`}
        </time>{" "}
        – <time dateTime={w.closes}>{formatDateShort(w.closes)}</time> {w.closes.slice(0, 4)}
      </p>
      {note && <p className="mt-5 max-w-xl text-small font-semibold text-night-ink">{note}</p>}
      {status !== "closed" && (
        <AnnouncementBody item={item} onNight className="mt-4 max-w-xl text-small text-night-ink/75" />
      )}
      <Link href="/eggrafes" className={buttonClass({ onNight: true, className: "mt-8" })}>
        Δικαιολογητικά και αίτηση
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}

export function NewsSection() {
  const rest = announcements.filter((a) => a.id !== call?.id);
  return (
    <section id="news" aria-label="Όλες οι ανακοινώσεις" className="relative w-full py-16 md:py-24">
      <ZigZag side="left">
        {call && <Featured item={call} />}
        {rest.length > 0 && (
          <ol className={`border-b-2 border-ihu-green-dark ${call ? "mt-14 md:mt-20" : ""}`}>
            {rest.map((item, i) => (
              <Row key={item.id} item={item} i={i} />
            ))}
          </ol>
        )}
      </ZigZag>
    </section>
  );
}

export default NewsSection;
