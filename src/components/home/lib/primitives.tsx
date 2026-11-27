"use client";

/* ══════════════════════════════════════════════════════════════════════════
   home/lib/primitives — shared presentational building blocks
   ──────────────────────────────────────────────────────────────────────────
   Reusable, on-brand pieces (icon resolver, section labels, reveal wrappers,
   3D tilt cards, glass panels, chips) shared by every λαχανί section.
   ══════════════════════════════════════════════════════════════════════════ */

import React, { createElement } from "react";
import Link from "next/link";
import {
  motion,
  useMotionTemplate,
  type MotionValue,
  type Variants,
} from "framer-motion";
import {
  ArrowRight,
  Sprout,
  FlaskConical,
  FlaskRound,
  Microscope,
  HeartPulse,
  Rocket,
  Sparkles,
  Atom,
  Droplets,
  Droplet,
  Dna,
  ShieldCheck,
  Gauge,
  Leaf,
  TestTubes,
  Scale,
  Apple,
  Stethoscope,
  Pill,
  ScanFace,
  GraduationCap,
  Search,
  Briefcase,
  Factory,
  HeartHandshake,
  Beaker,
  Brain,
  Award,
  Users,
  Building2,
  Calendar,
  Clock,
  Euro,
  MapPin,
  BookOpen,
  Lightbulb,
  Target,
  TrendingUp,
  CheckCircle2,
  Quote,
  Star,
  Layers,
  Wand2,
  Gem,
  Palette,
  Globe,
  Sun,
  Waves,
  Hexagon,
  Orbit,
  Megaphone,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { IconKey } from "./data";
import { useTilt } from "./hooks";

/* ────────────────────────────────────────────
   Icon resolver
   ──────────────────────────────────────────── */

const ICONS: Record<IconKey, LucideIcon> = {
  sprout: Sprout,
  flask: FlaskConical,
  "flask-round": FlaskRound,
  microscope: Microscope,
  "heart-pulse": HeartPulse,
  rocket: Rocket,
  sparkles: Sparkles,
  atom: Atom,
  droplets: Droplets,
  droplet: Droplet,
  dna: Dna,
  shield: ShieldCheck,
  gauge: Gauge,
  leaf: Leaf,
  "test-tubes": TestTubes,
  scale: Scale,
  apple: Apple,
  stethoscope: Stethoscope,
  pill: Pill,
  "scan-face": ScanFace,
  graduation: GraduationCap,
  search: Search,
  briefcase: Briefcase,
  factory: Factory,
  "heart-handshake": HeartHandshake,
  beaker: Beaker,
  brain: Brain,
  award: Award,
  users: Users,
  building: Building2,
  calendar: Calendar,
  clock: Clock,
  euro: Euro,
  "map-pin": MapPin,
  book: BookOpen,
  lightbulb: Lightbulb,
  target: Target,
  trending: TrendingUp,
  check: CheckCircle2,
  quote: Quote,
  star: Star,
  layers: Layers,
  wand: Wand2,
  gem: Gem,
  palette: Palette,
  globe: Globe,
  sun: Sun,
  waves: Waves,
  hexagon: Hexagon,
  orbit: Orbit,
  megaphone: Megaphone,
};

export function getIcon(key: IconKey): LucideIcon {
  return ICONS[key] ?? Sparkles;
}

export function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 2,
}: {
  name: IconKey;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  /* createElement: getIcon returns stable module-level components from the
     ICONS map, so nothing is "created during render" — this just keeps the
     react-hooks/static-components rule from misreading the lookup as a new
     component definition. */
  return createElement(getIcon(name), { size, className, strokeWidth });
}

/* ────────────────────────────────────────────
   Reveal — scroll-triggered entrance
   ──────────────────────────────────────────── */

const REVEAL_VARIANTS: Record<string, Variants> = {
  up: {
    hidden: { opacity: 0, y: 36 },
    show: { opacity: 1, y: 0 },
  },
  down: {
    hidden: { opacity: 0, y: -36 },
    show: { opacity: 1, y: 0 },
  },
  left: {
    hidden: { opacity: 0, x: -44 },
    show: { opacity: 1, x: 0 },
  },
  right: {
    hidden: { opacity: 0, x: 44 },
    show: { opacity: 1, x: 0 },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 },
  },
  zoom: {
    hidden: { opacity: 0, scale: 1.08, filter: "blur(8px)" },
    show: { opacity: 1, scale: 1, filter: "blur(0px)" },
  },
};

export function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.6,
  className,
  once = true,
  as = "div",
}: {
  children: React.ReactNode;
  direction?: keyof typeof REVEAL_VARIANTS;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
  as?: "div" | "li" | "span" | "section";
}) {
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      variants={REVEAL_VARIANTS[direction]}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: "-80px" }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

/* ────────────────────────────────────────────
   Stagger container helper
   ──────────────────────────────────────────── */

export const staggerParent: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

/* ────────────────────────────────────────────
   Section label (kicker chip)
   ──────────────────────────────────────────── */

export function SectionLabel({
  children,
  className,
}: {
  /** Ignored since Βήμα 3 (no icons next to labels); kept so callers compile. */
  icon?: IconKey;
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn("text-label font-semibold text-ihu-green-dark", className)}>{children}</span>;
}

/* ────────────────────────────────────────────
   Gradient text — since Βήμα 3 (27/11/2026) no title word is coloured: the
   component stays so callers compile, and renders the text as is.
   ──────────────────────────────────────────── */

export function GradientText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "lachani" | "fresh";
}) {
  return <span className={className}>{children}</span>;
}

/* ────────────────────────────────────────────
   Section heading block
   ──────────────────────────────────────────── */

/* The rule every section heading stands on: a short dark-green bar on a
   hairline that runs the width of the column, drawn in from the left as the
   section arrives — the one motion of the heading. Square-cut, like the
   other "structure" on the page.
   Reduced motion gets it already drawn, from CSS rather than
   useReducedMotion: the server can't know the preference, so an `initial`
   that depends on it renders different markup on the server and on the
   hydrating client (a hydration mismatch). The media query also holds from
   the very first paint; `!` beats the inline transform framer writes. */
export function HeadingRule({ className, onNight = false }: { className?: string; onNight?: boolean }) {
  return (
    <div aria-hidden className={cn("relative h-[3px] w-full", className)}>
      <motion.span
        className={cn("absolute inset-x-0 top-[1px] h-px origin-left motion-reduce:transform-none!", onNight ? "bg-night-ink/20" : "bg-ihu-green-dark/20")}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.span
        className={cn("absolute left-0 top-0 h-[3px] w-12 origin-left motion-reduce:transform-none!", onNight ? "bg-hero-lime" : "bg-ihu-green-dark")}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/* A text link with an arrow — the "see all" of a section. Underlined
   (Βήμα 3, β2), so it reads as a link without a box. */
export function ArrowLink({
  href,
  children,
  className,
  onNight = false,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  onNight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-small font-semibold underline decoration-1 underline-offset-[6px] transition-colors",
        onNight ? "text-hero-lime hover:text-night-ink" : "text-ihu-green-dark hover:text-text-primary",
        className,
      )}
    >
      {children}
      <ArrowRight size={16} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/* The site's buttons (Βήμα 3, β2): a rectangle with a small 6px curve, no
   shadow. "primary" is filled; "secondary" has a thin outline. On a night
   section the primary turns lime and the outline cream. */
export function buttonClass({
  kind = "primary",
  onNight = false,
  className,
}: { kind?: "primary" | "secondary"; onNight?: boolean; className?: string } = {}) {
  return cn(
    "group inline-flex w-fit items-center gap-2 rounded-md px-6 py-3 text-small font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    kind === "primary"
      ? onNight
        ? "bg-hero-lime text-night hover:bg-night-ink"
        : "bg-ihu-green-dark text-white hover:bg-text-primary"
      : onNight
        ? "border border-night-ink/40 text-night-ink hover:border-night-ink"
        : "border border-ihu-green-dark/35 bg-white/60 text-ihu-green-dark hover:border-ihu-green-dark",
    className,
  );
}

/* State, the one thing that still gets a tag (Βήμα 3, δ3): «Έκλεισαν»,
   «Ανοιχτές». A small filled rectangle — everything else is plain text. */
export function StatusTag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block bg-ihu-green-dark px-2.5 py-1 text-label font-semibold leading-none text-white", className)}>
      {children}
    </span>
  );
}

/* Section heading — on the page grid, never floating in the middle.
   • "split" (default): the rule on top with the section's name on the left
     and its "see all" link on the right; under it the title on the left and
     the intro on the right, sitting on the title's baseline.
   • "left": the same rule and label, title and intro stacked — for headings
     that live inside one column of a two-column section.
   • "center": the old centred block, for the few places that need it. */
export function SectionHeading({
  label,
  labelIcon,
  title,
  highlight,
  description,
  action,
  align = "split",
  className,
  onNight = false,
}: {
  /** On a night-green section (`bg-night`): cream title, lime label. */
  onNight?: boolean;
  label?: string;
  /** Ignored since Βήμα 3 (no icons next to labels); kept so callers compile. */
  labelIcon?: IconKey;
  title: React.ReactNode;
  highlight?: React.ReactNode;
  description?: React.ReactNode;
  /** The section's "see all" link, shown at the right end of the rule. */
  action?: { href: string; label: string };
  align?: "split" | "left" | "center";
  className?: string;
}) {
  const heading = (
    <h2
      className={cn(
        "font-display font-light tracking-[-0.01em]",
        onNight ? "text-night-ink" : "text-text-primary",
        align === "split"
          ? "text-[2.4rem] leading-[1.06] md:text-5xl lg:text-headline"
          : "text-[2.25rem] leading-[1.08] md:text-[2.75rem]",
      )}
    >
      {title}
      {highlight && (
        <>
          {title ? " " : null}
          {highlight}
        </>
      )}
    </h2>
  );

  if (align === "center") {
    return (
      <div className={cn("mx-auto max-w-3xl text-center", className)}>
        {label && (
          <Reveal direction="up">
            <SectionLabel>{label}</SectionLabel>
          </Reveal>
        )}
        <Reveal direction="up" delay={0.06} className="mt-5">
          {heading}
        </Reveal>
        {description && (
          <Reveal direction="up" delay={0.12}>
            <p className="mx-auto mt-5 max-w-2xl text-body text-text-secondary">
              {description}
            </p>
          </Reveal>
        )}
      </div>
    );
  }

  const intro = description && (
    <p className={cn("max-w-xl text-body", onNight ? "text-night-ink/75" : "text-text-secondary")}>{description}</p>
  );

  return (
    <div className={cn("relative", className)}>
      <HeadingRule onNight={onNight} />
      <div className="flex min-h-5 items-center justify-between gap-6 pt-4">
        {label ? (
          <Reveal direction="up">
            <span className={cn("text-label font-semibold", onNight ? "text-hero-lime" : "text-ihu-green-dark")}>{label}</span>
          </Reveal>
        ) : (
          <span />
        )}
        {action && (
          <Reveal direction="up" delay={0.1} className="hidden md:block">
            <ArrowLink href={action.href} onNight={onNight}>{action.label}</ArrowLink>
          </Reveal>
        )}
      </div>

      {align === "split" ? (
        <div className="mt-6 grid gap-5 md:mt-8 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <Reveal direction="up" delay={0.06} className="lg:col-span-7">
            {heading}
          </Reveal>
          {intro && (
            <Reveal direction="up" delay={0.12} className="lg:col-span-5 lg:pb-1.5 xl:col-span-4 xl:col-start-9">
              {intro}
            </Reveal>
          )}
        </div>
      ) : (
        <div className="mt-5 max-w-2xl">
          <Reveal direction="up" delay={0.06}>
            {heading}
          </Reveal>
          {intro && (
            <Reveal direction="up" delay={0.12} className="mt-5">
              {intro}
            </Reveal>
          )}
        </div>
      )}

      {action && (
        <Reveal direction="up" delay={0.14} className="mt-5 md:hidden">
          <ArrowLink href={action.href} onNight={onNight}>{action.label}</ArrowLink>
        </Reveal>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────
   Glass panel
   ──────────────────────────────────────────── */

export function GlassPanel({
  children,
  className,
  deep = false,
}: {
  children: React.ReactNode;
  className?: string;
  deep?: boolean;
}) {
  return (
    <div
      className={cn(
        deep ? "glass-lachani-deep" : "glass-lachani",
        "rounded-3xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ────────────────────────────────────────────
   Chip
   ──────────────────────────────────────────── */

/* Since Βήμα 3 (δ3) a "chip" is plain text: no pill, no ring. Only state
   gets a tag — see StatusTag. */
export function Chip({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  accent?: string;
}) {
  return <span className={cn("text-small text-text-secondary", className)}>{children}</span>;
}

/* ────────────────────────────────────────────
   TiltCard — pointer-reactive 3D card with glare
   ──────────────────────────────────────────── */

export function TiltCard({
  children,
  className,
  innerClassName,
  max = 10,
  glare = true,
  disabled = false,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  max?: number;
  glare?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
}) {
  const tilt = useTilt({ max, disabled });
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.9), rgba(255,255,255,0) 55%)`;

  return (
    <motion.div
      onPointerMove={tilt.onPointerMove}
      onPointerEnter={tilt.onPointerEnter}
      onPointerLeave={tilt.onPointerLeave}
      style={{
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
        scale: tilt.scale,
        transformStyle: "preserve-3d",
        transformPerspective: 1100,
        ...style,
      }}
      className={cn("relative [transform-style:preserve-3d]", className)}
    >
      <div
        className={cn("relative h-full w-full overflow-hidden", innerClassName)}
        style={{ transform: "translateZ(0px)" }}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            style={{
              opacity: tilt.glareOpacity,
              background: glareBackground,
            }}
          />
        )}
      </div>
    </motion.div>
  );
}

/* ────────────────────────────────────────────
   Soft floating layer (parallax helper)
   ──────────────────────────────────────────── */

export function ParallaxLayer({
  children,
  y,
  x,
  className,
  style,
}: {
  children?: React.ReactNode;
  y?: MotionValue<number>;
  x?: MotionValue<number>;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div style={{ x, y, ...style }} className={className} aria-hidden>
      {children}
    </motion.div>
  );
}

/* ────────────────────────────────────────────
   IconBadge — since Βήμα 3 no gradient square: just the line icon in the
   deep green, for the few callers left (live sections drop it entirely).
   ──────────────────────────────────────────── */

export function IconBadge({
  icon,
  size = "md",
  className,
  style,
}: {
  icon: IconKey;
  size?: "sm" | "md" | "lg";
  className?: string;
  from?: string;
  to?: string;
  style?: React.CSSProperties;
}) {
  const iconSize = size === "sm" ? 18 : size === "lg" ? 26 : 22;
  return (
    <span className={cn("inline-flex shrink-0 text-ihu-green-dark", className)} style={style}>
      <Icon name={icon} size={iconSize} />
    </span>
  );
}

/* ────────────────────────────────────────────
   MiniStat — compact label/value pill
   ──────────────────────────────────────────── */

export function MiniStat({
  value,
  label,
  className,
}: {
  value: React.ReactNode;
  label: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("text-center", className)}>
      <p className="font-heading text-3xl font-extrabold text-ihu-green-dark md:text-4xl">{value}</p>
      <p className="mt-1 text-xs font-medium text-text-secondary">{label}</p>
    </div>
  );
}

/* ────────────────────────────────────────────
   Divider — dotted / gradient separators
   ──────────────────────────────────────────── */

export function Divider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2", className)} aria-hidden>
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-ihu-green-dark/30" />
      <span className="h-1.5 w-1.5 rotate-45 bg-ihu-green" />
      <span className="h-2 w-2 rotate-45 bg-ihu-green-dark" />
      <span className="h-1.5 w-1.5 rotate-45 bg-ihu-green" />
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-ihu-green-dark/30" />
    </div>
  );
}

/* ────────────────────────────────────────────
   Decorative divider wave
   ──────────────────────────────────────────── */

export function WaveDivider({
  className,
  flip = false,
  color = "rgba(255,255,255,0.5)",
}: {
  className?: string;
  flip?: boolean;
  color?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none w-full overflow-hidden leading-[0]", className)}
      style={{ transform: flip ? "rotate(180deg)" : undefined }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="h-[60px] w-full md:h-[100px]"
      >
        <path
          fill={color}
          d="M0,64 C240,120 480,8 720,40 C960,72 1200,120 1440,64 L1440,120 L0,120 Z"
        />
      </svg>
    </div>
  );
}
