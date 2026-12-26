"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera, Loader2, Lock, Mic } from "lucide-react";
import { StepShell } from "@/components/check/step-shell";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PHOTOS } from "@/content/photos";
import { mediaErrorMessage, requestCamera, requestMicrophone } from "@/lib/media-access";

export interface MediaAccess {
  video: MediaStream | null;
  audio: MediaStream | null;
}

const ACCESS_NOTES = [
  { icon: Camera, title: "Kamera", text: "Untuk cek senyum dan lengan." },
  { icon: Mic, title: "Mikrofon", text: "Untuk cek cara bicara." },
  { icon: Lock, title: "Privasi", text: "Video dan suara tidak dikirim ke mana pun." },
];

type PermissionStepProps = {
  onGranted: (access: MediaAccess) => void;
  onSkip: () => void;
};

export function PermissionStep({ onGranted, onSkip }: PermissionStepProps) {
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequest = async () => {
    setRequesting(true);
    // Diminta terpisah supaya kamera tetap dipakai walau mikrofon ditolak, dan sebaliknya.
    const [video] = await Promise.allSettled([requestCamera()]);
    const [audio] = await Promise.allSettled([requestMicrophone()]);
    setRequesting(false);

    if (video.status === "rejected" && audio.status === "rejected") {
      setError(mediaErrorMessage(video.reason, "Kamera dan mikrofon"));
      return;
    }
    onGranted({
      video: video.status === "fulfilled" ? video.value : null,
      audio: audio.status === "fulfilled" ? audio.value : null,
    });
  };

  return (
    <StepShell
      title="Siapkan kamera dan mikrofon"
      description="Duduk berhadapan dengan pasien, lalu letakkan HP atau laptop setinggi wajahnya."
      footer={
        <>
          <Button variant="ghost" onClick={onSkip}>
            Tanpa kamera
          </Button>
          <Button onClick={handleRequest} disabled={requesting}>
            {requesting ? <Loader2 className="animate-spin" /> : <Camera />}
            Izinkan dan lanjut
          </Button>
        </>
      }
    >
      <div className="grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
        <div>
          <ul className="space-y-4">
            {ACCESS_NOTES.map((item) => (
              <li key={item.title} className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-strong">
                  <item.icon className="size-5" />
                </span>
                <p className="leading-snug">
                  <strong className="block font-medium text-ink">{item.title}</strong>
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6 leading-relaxed text-ink">
            Kalau wajah jelas mencong, separuh tubuh lemah, atau bicara tiba-tiba pelo, jangan menunggu hasil cek. Segera
            ke IGD.
          </p>
        </div>
        <Image
          src={PHOTOS.family.src}
          alt={PHOTOS.family.alt}
          placeholder="blur"
          sizes="28rem"
          className="aspect-[4/3] rounded-3xl object-cover object-[62%_30%] max-md:hidden"
        />
      </div>

      {error && (
        <Notice tone="caution" className="mt-5">
          <Lock />
          <p>{error} Anda juga bisa lanjut tanpa kamera.</p>
        </Notice>
      )}
    </StepShell>
  );
}
