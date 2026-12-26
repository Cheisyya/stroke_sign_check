"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/easing";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { PHOTOS } from "@/content/photos";
import { cn } from "@/lib/utils";

type Expression = "neutral" | "smile";

/**
 * Letak sudut bibir dan garis tengah dalam piksel foto. Kedua foto sudah
 * disejajarkan pada garis mata, jadi yang berpindah hanya mulutnya.
 */
const MARKERS = {
  neutral: { left: [855, 414], right: [1022, 425], midline: 939 },
  smile: { left: [850, 400], right: [1040, 409], midline: 952 },
} as const;

const PHOTO_SIZE = { width: 1846, height: 1034 };
const SWITCH_INTERVAL_MS = 2800;
const TRANSITION = { duration: 0.9, ease: EASE_OUT_EXPO };

const EXPRESSIONS: { value: Expression; label: string }[] = [
  { value: "neutral", label: "Diam" },
  { value: "smile", label: "Senyum" },
];

/** Memperagakan cek senyum. Berganti sendiri sampai pengguna memilih salah satu ekspresi. */
export function SmileDemo({ className }: { className?: string }) {
  const [expression, setExpression] = useState<Expression>("neutral");
  const [autoPlay, setAutoPlay] = useState(true);
  const { left, right, midline } = MARKERS[expression];

  useEffect(() => {
    if (!autoPlay || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(
      () => setExpression((current) => (current === "neutral" ? "smile" : "neutral")),
      SWITCH_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, [autoPlay]);

  const handleChange = (value: Expression) => {
    setAutoPlay(false);
    setExpression(value);
  };

  return (
    <figure className={cn("relative overflow-hidden rounded-panel bg-ink shadow-2xl shadow-brand-strong/25", className)}>
      <Image
        src={PHOTOS.neutralFace.src}
        alt={PHOTOS.neutralFace.alt}
        fill
        priority
        placeholder="blur"
        sizes="(min-width: 1024px) 70rem, 180vw"
        className="object-cover"
      />
      <Image
        src={PHOTOS.smilingFace.src}
        alt={PHOTOS.smilingFace.alt}
        fill
        priority
        sizes="(min-width: 1024px) 70rem, 180vw"
        className={cn("object-cover transition-opacity duration-500", expression === "neutral" && "opacity-0")}
      />

      {/* "slice" memotong gambar sama persis seperti object-cover, jadi penanda tetap menempel di bibir. */}
      <svg
        viewBox={`0 0 ${PHOTO_SIZE.width} ${PHOTO_SIZE.height}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 size-full"
      >
        <motion.line
          initial={false}
          animate={{ x1: midline, x2: midline }}
          transition={TRANSITION}
          y1={70}
          y2={590}
          className="stroke-white"
          strokeWidth={2}
          strokeDasharray="3 9"
        />
        <motion.line
          initial={false}
          animate={{ x1: left[0], y1: left[1], x2: right[0], y2: right[1] }}
          transition={TRANSITION}
          className="stroke-lime"
          strokeWidth={3}
        />
        {[left, right].map(([cx, cy], index) => (
          <motion.circle
            key={index}
            initial={false}
            animate={{ cx, cy }}
            transition={TRANSITION}
            r={9}
            className="fill-lime stroke-ink"
            strokeWidth={3}
          />
        ))}
      </svg>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 h-24 -translate-y-full animate-scan border-b border-white/70 bg-linear-to-t from-white/25 to-transparent motion-reduce:hidden"
      />

      <figcaption className="absolute inset-x-3 bottom-3 rounded-3xl bg-white/80 p-3 backdrop-blur-xl sm:inset-x-4 sm:bottom-4">
        <SegmentedControl label="Contoh ekspresi" segments={EXPRESSIONS} value={expression} onChange={handleChange} />
        <p className="mt-2.5 px-1 text-center text-[13px] leading-snug text-ink">
          Kamera melihat gerak bibir kanan dan kiri
        </p>
      </figcaption>
    </figure>
  );
}
