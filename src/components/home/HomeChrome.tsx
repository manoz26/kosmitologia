"use client";

/* ══════════════════════════════════════════════════════════════════════════
   HomeChrome
   ──────────────────────────────────────────────────────────────────────────
   The page's interactive scaffolding:
   • a slim scroll-progress bar pinned to the very top,
   • a vertical scroll-spy dock (desktop) that highlights the section in view
     and lets the visitor jump between sections,
   • a back-to-top button that fades in once scrolled.
   All overlay UI — nothing affects document flow.
   ══════════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useState } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";
import { navTargets } from "./lib/data";
import { Icon } from "./lib/primitives";

/* A handful of key targets surfaced in the compact mobile dock. */
const MOBILE_TARGETS = ["top", "spoudes", "apofoitoi", "aitisi"] as const;

function scrollToId(id: string) {
  if (id === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({ top, behavior: "smooth" });
}

export function HomeChrome() {
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  const [active, setActive] = useState("top");
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setShowTop(y > 700);

        const mid = y + window.innerHeight * 0.42;
        let current = "top";
        for (const target of navTargets) {
          if (target.id === "top") continue;
          const el = document.getElementById(target.id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= mid) current = target.id;
        }
        if (y < 300) current = "top";
        setActive((prev) => (prev === current ? prev : current));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleClick = useCallback((id: string) => scrollToId(id), []);

  return (
    <>
      {/* progress bar */}
      <motion.div
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-ihu-green-dark"
        style={{ scaleX: bar }}
        aria-hidden
      />

      {/* (The desktop scroll-spy dock on the right was removed in Βήμα 3,
          27/11/2026: «Φεύγει». The mobile bottom dock stays.) */}

      {/* mobile bottom dock: a flat night bar on the bottom edge (Βήμα 10
          cleanup, DESIGN.md: no glass, no pills, no gradients, no 9px text) */}
      <nav
        aria-label="Γρήγορη πλοήγηση"
        className="night fixed inset-x-0 bottom-0 z-40 bg-night pb-[env(safe-area-inset-bottom)] text-night-ink xl:hidden"
      >
        <ul className="mx-auto flex max-w-md items-center justify-between px-2">
          {MOBILE_TARGETS.map((id) => {
            const target = navTargets.find((t) => t.id === id);
            if (!target) return null;
            const isActive = active === target.id;
            return (
              <li key={target.id} className="flex-1">
                <button
                  onClick={() => handleClick(target.id)}
                  aria-label={target.label}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col items-center gap-1 px-1 pb-2 pt-2.5 transition-colors duration-300",
                    isActive ? "text-hero-lime" : "text-night-ink/75",
                  )}
                >
                  <Icon name={target.icon} size={18} />
                  <span className="text-xs font-semibold leading-none">{target.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* back to top */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 12 }}
            onClick={() => scrollToId("top")}
            aria-label="Επιστροφή στην κορυφή"
            className="fixed bottom-6 right-6 z-40 hidden h-12 w-12 items-center justify-center rounded-md bg-night text-night-ink transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-ihu-green-dark xl:flex"
          >
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

export default HomeChrome;
