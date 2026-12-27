"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useInView } from "motion/react";
import { SectionTitle } from "@/components/home/section-title";
import { Button } from "@/components/ui/button";
import { PHOTOS } from "@/content/photos";
import { cn } from "@/lib/utils";

const CHECKS = [
  {
    title: "Senyum",
    time: "10 detik",
    text: "Pasien diam, lalu tersenyum. Kamera melihat apakah satu sisi bibir tertinggal.",
    photo: PHOTOS.elderSmile,
    position: "object-[60%_35%]",
  },
  {
    title: "Lengan",
    time: "10 detik",
    text: "Kedua lengan diangkat lurus ke depan. Kamera melihat apakah satu sisi turun.",
    photo: PHOTOS.raisedArms,
    position: "object-center",
  },
  {
    title: "Bicara",
    time: "15 detik",
    text: "Pasien mengulang satu kalimat, lalu mengucapkan “pa-ta-ka” selama 5 detik. Anda menilai kejelasannya, sistem menghitung kecepatan dan jedanya.",
    photo: PHOTOS.conversation,
    position: "object-[50%_15%]",
  },
  {
    title: "Pertanyaan keluarga",
    time: "1 menit",
    text: "Anda menjawab lima pertanyaan singkat tentang keluhan yang muncul mendadak.",
    photo: PHOTOS.holdingHands,
    position: "object-center",
  },
];

/** Contoh tiap pemeriksaan bergantian sendiri; berhenti begitu pengguna memilih salah satu. */
export function CheckSection() {
  const showcaseRef = useRef<HTMLDivElement>(null);
  const inView = useInView(showcaseRef, { amount: 0.4 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const handleSelect = (index: number) => {
    setAutoPlay(false);
    setActiveIndex(index);
  };

  return (
    <section id="cek" className="container-page py-14 sm:py-24">
      <SectionTitle title="Empat langkah pemeriksaan">
        Ikuti petunjuk di layar bersama pasien. Tanpa login, dan rekaman tidak dikirim ke mana pun.
      </SectionTitle>

      <div ref={showcaseRef} className="mt-8 grid items-center gap-6 sm:mt-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="reveal relative aspect-[4/3] overflow-hidden rounded-panel bg-brand-soft">
          {CHECKS.map((check, index) => (
            <Image
              key={check.title}
              src={check.photo.src}
              alt={index === activeIndex ? check.photo.alt : ""}
              aria-hidden={index !== activeIndex}
              fill
              sizes="(min-width: 1024px) 40rem, 100vw"
              className={cn(
                "object-cover transition duration-1000 ease-out",
                check.position,
                index === activeIndex ? "scale-100 opacity-100" : "scale-110 opacity-0",
              )}
            />
          ))}
        </div>

        <div className="group">
          <ol>
            {CHECKS.map((check, index) => {
              const active = index === activeIndex;
              return (
                <li key={check.title} className="relative border-b border-line">
                  <button
                    type="button"
                    aria-expanded={active}
                    onClick={() => handleSelect(index)}
                    className="flex w-full items-baseline justify-between gap-4 py-4 text-left sm:py-5"
                  >
                    <span
                      className={cn("text-subtitle font-semibold transition-colors", active ? "text-ink" : "text-muted")}
                    >
                      {check.title}
                    </span>
                    <span className="shrink-0 text-sm text-muted">{check.time}</span>
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-500 ease-out",
                      active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <p className="overflow-hidden leading-relaxed" inert={!active}>
                      <span className="block pb-5">{check.text}</span>
                    </p>
                  </div>
                  {active && autoPlay && inView && (
                    <span
                      aria-hidden="true"
                      onAnimationEnd={() => setActiveIndex((index + 1) % CHECKS.length)}
                      className="absolute inset-x-0 -bottom-px h-0.5 origin-left animate-fill bg-brand group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:hidden"
                    />
                  )}
                </li>
              );
            })}
          </ol>
          <Button asChild size="lg" className="mt-7 w-full sm:w-auto">
            <Link href="/cek">Mulai cek</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
