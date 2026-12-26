import Link from "next/link";
import { cn } from "@/lib/utils";

function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" aria-hidden="true" className={cn("size-8 shrink-0 sm:size-9", className)}>
      <rect width="256" height="256" rx="64" className="fill-brand-strong" />
      <g transform="translate(28.2 22.4) scale(.78)">
        <path d="M104 206L218 92" fill="none" stroke="#fff" strokeWidth="42" strokeLinecap="round" />
        <path
          d="M52.85 125.15L96.93 169.23L67.23 198.93L23.15 154.85A21 21 0 0 1 52.85 125.15Z"
          className="fill-lime"
        />
        <circle cx="104" cy="82" r="32" fill="#fff" />
      </g>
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
