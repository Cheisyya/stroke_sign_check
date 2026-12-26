import Image from "next/image";
import { PhoneCall } from "lucide-react";
import { PHOTOS } from "@/content/photos";

export function UrgencySection() {
  return (
    <section className="container-page">
      <div className="reveal relative isolate overflow-clip rounded-panel deep-gradient p-6 text-white sm:p-12 lg:p-16">
        <Image
          src={PHOTOS.brainScan.src}
          alt=""
          sizes="(min-width: 1024px) 45rem, 100vw"
          className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover opacity-25 mix-blend-screen mask-[linear-gradient(to_left,black,transparent_80%)] lg:w-3/5"
        />
        <h2 className="max-w-2xl text-title text-white">Stroke perlu ditangani dalam 4,5 jam</h2>
        <p className="mt-4 max-w-xl text-lead">
          Pengobatan stroke punya batas waktu, dihitung sejak gejala pertama muncul. Setiap tahun stroke menyebabkan
          lebih dari 350 ribu kematian di Indonesia.
        </p>
        <p className="mt-2 text-sm text-white/85">Sumber: Kementerian Kesehatan RI, 2025</p>

        <div className="mt-9 max-w-2xl sm:mt-12" aria-hidden="true">
          <div className="h-2 overflow-clip rounded-full bg-white/20">
            <div className="h-full rounded-full bg-linear-to-r from-brand to-lime scroll-fill" />
          </div>
          <div className="mt-2.5 flex justify-between text-sm">
            <span>Gejala muncul</span>
            <span>4,5 jam</span>
          </div>
        </div>

        <aside
          aria-label="Info darurat 119"
          className="mt-9 flex max-w-2xl flex-col gap-x-6 gap-y-2 rounded-3xl bg-danger p-5 sm:mt-12 sm:flex-row sm:items-center sm:px-7"
        >
          <p className="flex items-center gap-3 text-3xl leading-none font-semibold sm:text-4xl">
            <PhoneCall className="size-6 sm:size-7" />
            119
          </p>
          <p className="leading-relaxed">
            Tandanya sudah jelas? Jangan cek dulu. Telepon 119 dari HP Anda, gratis dan buka 24 jam.
          </p>
        </aside>
      </div>
    </section>
  );
}
