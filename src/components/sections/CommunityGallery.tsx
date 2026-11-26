"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Users, Heart, MessageCircleHeart } from "lucide-react";

import { galleries } from "@/data/photos";
import { PhotoGallery } from "@/components/ui/PhotoGallery";

import { GradientText, SectionHeading } from "@/components/home/lib/primitives";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function CommunityGallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Parallax effect on scroll for the whole section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Function-based — range-based scroll transforms desync via WAAPI (see
  // CinematicScrollHero). Fade in on enter only; never fade out while visible.
  const opacityText = useTransform(scrollYProgress, (p) => clamp01(p / 0.18));

  return (
    <section 
      ref={containerRef}
      className="relative w-full py-24 md:py-32 overflow-hidden bg-transparent"
    >
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-ihu-green/15 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-ihu-green-light/20 blur-[150px]" />
      </div>

      {/* Content Container */}
      <div className="section-container relative z-20 mb-14 px-4">
        <motion.div style={{ opacity: opacityText }}>
          <SectionHeading
            label="Η Κοινότητά μας"
            labelIcon="users"
            title={
              <>
                Η <GradientText>ζωή</GradientText> στο ΠΜΣ Κοσμητολογίας
              </>
            }
            description="Πέρα από την ακαδημαϊκή αριστεία, καλλιεργούμε ένα ανθρώπινο, φιλικό και συνεργατικό περιβάλλον. Εδώ, οι φοιτητές και οι καθηγητές δημιουργούν δεσμούς που διαρκούν μια ζωή."
          />

          <div className="mt-10 flex flex-wrap gap-4">
             <div className="flex items-center gap-3 bg-white/60 backdrop-blur-sm px-5 py-3 rounded-2xl border border-white/40 shadow-sm transition-all hover:bg-white/80 hover:-translate-y-1">
                <div className="w-10 h-10 rounded-full bg-ihu-green/10 flex items-center justify-center text-ihu-green-dark">
                  <Users size={20} />
                </div>
                <div className="text-left">
                  <p className="text-xs text-text-secondary font-medium">Κοινότητα</p>
                  <p className="text-sm font-bold text-text-primary">Συνεργασία & Ομαδικότητα</p>
                </div>
             </div>
             <div className="flex items-center gap-3 bg-white/60 backdrop-blur-sm px-5 py-3 rounded-2xl border border-white/40 shadow-sm transition-all hover:bg-white/80 hover:-translate-y-1">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                  <Heart size={20} />
                </div>
                <div className="text-left">
                  <p className="text-xs text-text-secondary font-medium">Περιβάλλον</p>
                  <p className="text-sm font-bold text-text-primary">Φιλικό & Υποστηρικτικό</p>
                </div>
             </div>
             <div className="flex items-center gap-3 bg-white/60 backdrop-blur-sm px-5 py-3 rounded-2xl border border-white/40 shadow-sm transition-all hover:bg-white/80 hover:-translate-y-1">
                <div className="w-10 h-10 rounded-full bg-ihu-green-light/20 flex items-center justify-center text-ihu-green-dark">
                  <MessageCircleHeart size={20} />
                </div>
                <div className="text-left">
                  <p className="text-xs text-text-secondary font-medium">Δικτύωση</p>
                  <p className="text-sm font-bold text-text-primary">Άμεση Επικοινωνία</p>
                </div>
             </div>
          </div>
        </motion.div>
      </div>

      {/* The photos: one large and three small (Μάνος, Βήμα 1: «2»). */}
      <div className="section-container relative z-10 px-4">
        <PhotoGallery layout="mosaic" photos={galleries.community} />
      </div>
    </section>
  );
}
