"use client";

import { useActionState } from "react";
import { AlertCircle, KeyRound, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { loginAction, type LoginState } from "@/app/masuk/actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";

const INITIAL_STATE: LoginState = { step: "password", error: null };

function ErrorNotice({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Notice tone="caution">
      <AlertCircle />
      <p>{message}</p>
    </Notice>
  );
}

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, INITIAL_STATE);
  const demoCode = state.step === "verify" ? state.demoCode : undefined;

  if (state.step === "password") {
    return (
      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email akun RSPON</Label>
          <Input id="email" name="email" type="email" autoComplete="username" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Kata sandi</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <ErrorNotice message={state.error} />
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : <LogIn />}
          Lanjut
        </Button>
      </form>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.step === "enroll" ? (
        <div className="space-y-3 rounded-2xl bg-brand-soft p-5 text-[15px]">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <ShieldCheck className="size-5 shrink-0 text-brand-strong" />
            Aktifkan verifikasi dua langkah
          </p>
          <p>Pindai kode QR ini dengan Google Authenticator atau aplikasi sejenis.</p>
          {/* QR berupa data SVG dari Supabase, jadi tidak perlu next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={state.qrCode} alt="Kode QR verifikasi dua langkah" className="mx-auto size-44 rounded-2xl bg-white p-2" />
          <p className="text-sm break-all">
            Atau masukkan kunci: <code className="font-mono">{state.secret}</code>
          </p>
        </div>
      ) : demoCode ? (
        <Notice>
          <ShieldCheck />
          <p>
            <strong className="font-semibold">Mode demo.</strong> Kode {demoCode} sudah diisi, tekan Masuk. Di portal
            sebenarnya, kode ini berasal dari aplikasi authenticator petugas.
          </p>
        </Notice>
      ) : (
        <p className="flex items-center gap-2">
          <ShieldCheck className="size-5 shrink-0 text-brand-strong" />
          Masukkan kode 6 angka dari aplikasi authenticator untuk {state.email}.
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="code">Kode verifikasi</Label>
        <Input
          id="code"
          name="code"
          defaultValue={demoCode}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          required
          autoFocus
          className="text-center font-mono text-lg tracking-[0.4em]"
        />
      </div>
      <ErrorNotice message={state.error} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <KeyRound />}
        Masuk
      </Button>
    </form>
  );
}
