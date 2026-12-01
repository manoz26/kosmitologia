"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";

import { contact, telHref } from "@/data/program";
import { mainNavItems as navLinks } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { onlineApplication } from "@/data/online-application";
import { useAdmissionsStatus } from "@/lib/use-admissions-status";
import { SiteSearch } from "./SiteSearch";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  /* «Υποβολή αίτησης»: the Admissions page, or the client's online
     application while applications are open (src/data/online-application.ts). */
  const admissions = useAdmissionsStatus();
  const applyLink =
    onlineApplication.ready && admissions === "open"
      ? { href: onlineApplication.url, target: "_blank", rel: "noopener noreferrer" }
      : { href: "/eggrafes" };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* Βήμα 8 (Μάνος, «2»): on phones the menu covers the screen in night
     green. It closes on Escape (its links close it themselves) and locks the
     page behind it while open. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  /* Every page (and the 404, Βήμα 8) opens on a dark photo or footage. While the bar is still
     transparent on top of them the slate links vanish into the picture, so it
     switches to light-on-dark; the moment it turns into the glass bar it goes
     back to the normal palette. */
  const overDark = !scrolled;
  const light = overDark || open;

  return (
    <header
      className={cn(
        "fixed left-0 right-0 top-0 z-50 transition-all duration-300",
        scrolled && !open ? "glass-nav py-3" : "bg-transparent py-5",
      )}
    >
      {/* Soft shade behind the bar over the footage — a floor for contrast
          where the poster is light. Faded, not swapped, so it doesn't pop. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-black/55 to-transparent transition-opacity duration-300",
          overDark && !open ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="section-container flex items-center justify-between px-4">
        <Link href="/" className="group relative z-10 flex items-center gap-3">
          <div className="relative h-14 w-44 sm:w-56">
            <Image
              src="/logo.png"
              alt="ΔΙΠΑΕ Κοσμητολογία"
              fill
              sizes="224px"
              className="object-contain object-left"
              loading="eager"
            />
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 lg:gap-6 xl:gap-8">
          {/* Desktop Nav */}
          <nav aria-label="Κύριο μενού" className="hidden items-center gap-6 lg:flex xl:gap-8">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative text-sm font-medium transition-colors",
                    overDark
                      ? cn("drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)] hover:text-hero-lime", active ? "text-hero-lime" : "text-white")
                      : cn("hover:text-ihu-green-dark", active ? "text-ihu-green-dark" : "text-text-secondary"),
                  )}
                >
                  {item.label}
                  {active && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className={cn("absolute -bottom-1 left-0 right-0 h-[2px]", overDark ? "bg-hero-lime" : "bg-ihu-green-dark")}
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Site search — a field on desktop, an icon on smaller screens */}
          <SiteSearch onDark={light} />

          {/* The way in (Βήμα 3: the home hero lost its buttons, so it lives
              here, on every page). White over the photo, deep green after. */}
          <Link
            {...applyLink}
            className={cn(
              "hidden rounded-md px-4 py-2 text-small font-semibold transition-colors xl:inline-flex",
              overDark ? "bg-white text-night hover:bg-hero-lime" : "bg-ihu-green-dark text-white hover:bg-text-primary",
            )}
          >
            Υποβολή αίτησης
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className={cn(
              "relative z-10 p-2 transition-colors lg:hidden",
              light ? "text-white" : "text-text-primary",
              overDark && !open && "drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)]",
            )}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Κλείσιμο μενού" : "Άνοιγμα μενού"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-night pt-28 text-night-ink lg:hidden"
          >
            <nav aria-label="Κύριο μενού" className="section-container flex w-full flex-1 flex-col px-4 py-6">
              <ul className="space-y-1">
                {navLinks.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "block py-2 font-display text-[2.1rem] font-light leading-tight",
                          active ? "text-hero-lime" : "text-night-ink hover:text-hero-lime",
                        )}
                      >
                        {item.label}
                        {active && <span className="sr-only"> (τρέχουσα σελίδα)</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <Link
                {...applyLink}
                onClick={() => setOpen(false)}
                className="mt-6 rounded-md bg-hero-lime p-3 text-center text-sm font-semibold text-night"
              >
                Υποβολή αίτησης
              </Link>
              <div className="mt-auto pt-10 text-small text-night-ink/70">
                <p className="text-label font-semibold text-hero-lime">Γραμματεία</p>
                <a href={telHref(contact.phone.value)} className="mt-2 block py-1">{contact.phone.value}</a>
                <a href={`mailto:${contact.email.value}`} className="block py-1">{contact.email.value}</a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
