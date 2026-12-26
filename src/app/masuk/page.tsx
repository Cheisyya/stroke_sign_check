import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "@/components/portal/login-form";
import { PHOTOS } from "@/content/photos";

export const metadata: Metadata = {
  title: "Masuk Portal",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <div className="grid flex-1 bg-white lg:grid-cols-2">
      <div className="flex flex-col justify-center px-[clamp(1rem,4vw,2rem)] py-14 lg:py-24">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-title">Portal Data Klinis</h1>
          <p className="mt-3 mb-7 leading-relaxed">
            Khusus petugas RSPON. Akun dibuat oleh tim, tanpa pendaftaran umum.
          </p>
          <LoginForm />
          <p className="mt-6 text-sm leading-relaxed text-muted">
            Sesi berakhir otomatis setelah 15 menit tanpa aktivitas.
          </p>
        </div>
      </div>
      <div className="relative hidden lg:block">
        <Image
          src={PHOTOS.consultation.src}
          alt={PHOTOS.consultation.alt}
          fill
          placeholder="blur"
          sizes="50vw"
          className="object-cover object-[35%_50%]"
        />
      </div>
    </div>
  );
}
