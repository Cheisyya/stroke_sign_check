import Link from "next/link";
import { cn } from "@/lib/utils";

function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0 sm:size-9", className)}>
      <circle cx="16" cy="16" r="16" className="fill-brand-strong" />
      <path
        d="M6.5 17h4l2.5-6 3.6 11 2.6-7H23"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25" cy="15" r="2" className="fill-lime" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Stroke Sign Check, beranda"
      className="flex h-12 items-center gap-2 text-sm leading-tight font-semibold text-ink sm:gap-2.5 sm:text-base"
    >
      <LogoMark />
      Stroke Sign Check
    </Link>
  );
}
