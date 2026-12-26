"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { FactList } from "@/components/education/fact-list";
import { RiskChecklist } from "@/components/education/risk-checklist";
import { EASE_OUT_EXPO } from "@/components/motion/easing";
import { CERDIK_STEPS, EDUCATION_SOURCES, MYTHS, SEGERA_SIGNS } from "@/content/education";
import { PHOTOS } from "@/content/photos";
import { cn } from "@/lib/utils";

const TOPICS = [
  {
    id: "tanda",
    label: "Tanda",
    lead: "Ingat SeGeRa Ke RS. Satu tanda yang muncul mendadak sudah cukup untuk segera ke rumah sakit.",
    photo: PHOTOS.family,
    content: <FactList facts={SEGERA_SIGNS} />,
  },
  {
    id: "mitos",
    label: "Mitos",
    lead: "Lima anggapan keliru yang sering terdengar, beserta faktanya.",
    photo: PHOTOS.consultation,
    content: <FactList facts={MYTHS.map(({ myth, fact }) => ({ title: `“${myth}”`, text: fact }))} />,
  },
  {
    id: "risiko",
    label: "Risiko",
    lead: "Pilih kondisi yang ada pada Anda.",
    photo: PHOTOS.bloodPressure,
    content: <RiskChecklist />,
  },
  {
    id: "cegah",
    label: "Mencegah",
    lead: "Menurut Kemenkes, 90% stroke bisa dicegah. Mulai dari enam kebiasaan CERDIK.",
    photo: PHOTOS.exercise,
    content: <FactList facts={CERDIK_STEPS} />,
  },
] as const;

type TopicId = (typeof TOPICS)[number]["id"];

export function EducationSection() {
  const [topicId, setTopicId] = useState<TopicId>("tanda");
  const topic = TOPICS.find(({ id }) => id === topicId) ?? TOPICS[0];

  return (
    <section
      id="edukasi"
      className="container-page grid gap-x-20 gap-y-7 pb-14 sm:pb-24 lg:grid-cols-[21rem_1fr]"
    >
      <div className="reveal">
        <h2 className="text-title">Kenali dan cegah stroke</h2>

        <div
          role="group"
          aria-label="Topik edukasi"
          className="mt-6 flex justify-between border-b border-line lg:mt-10 lg:flex-col lg:border-b-0"
        >
          {TOPICS.map(({ id, label }) => {
            const active = id === topicId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setTopicId(id)}
                className={cn(
                  "relative px-1 pb-3 text-left font-medium transition-colors lg:py-2.5 lg:pl-6 lg:text-subtitle",
                  active ? "text-ink" : "text-muted hover:text-ink",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="education-topic"
                    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-strong lg:inset-x-auto lg:inset-y-2 lg:left-0 lg:h-auto lg:w-0.5"
                  />
                )}
                {label}
              </button>
            );
          })}
        </div>

        <Image
          key={topicId}
          src={topic.photo.src}
          alt={topic.photo.alt}
          placeholder="blur"
          sizes="21rem"
          className="mt-10 aspect-[4/3] animate-rise rounded-panel object-cover max-lg:hidden"
        />
      </div>

      <div className="lg:min-h-[36rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={topicId}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          >
            <p className="max-w-xl text-lead text-ink">{topic.lead}</p>
            <div className="mt-6 sm:mt-8">{topic.content}</div>
          </motion.div>
        </AnimatePresence>

        <details className="mt-6 text-sm">
          <summary className="w-fit cursor-pointer py-1 text-muted hover:text-ink">Sumber materi</summary>
          <ul className="mt-2 space-y-1.5">
            {EDUCATION_SOURCES.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-ink"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}
