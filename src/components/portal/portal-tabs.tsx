import Link from "next/link";
import { cn } from "@/lib/utils";

const PORTAL_VIEWS = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "tambah", label: "Tambah data" },
  { id: "data", label: "Data" },
  { id: "riwayat", label: "Riwayat" },
] as const;

export type PortalView = (typeof PORTAL_VIEWS)[number]["id"];

export const portalHref = (view: PortalView) => (view === "ringkasan" ? "/portal" : `/portal?bagian=${view}`);

export function toPortalView(value: string | string[] | undefined): PortalView {
  return PORTAL_VIEWS.find((view) => view.id === value)?.id ?? "ringkasan";
}

type PortalTabsProps = { current: PortalView; hasPendingProposal: boolean };

export function PortalTabs({ current, hasPendingProposal }: PortalTabsProps) {
  return (
    <nav aria-label="Bagian portal" className="-mx-4 overflow-x-auto border-b border-line px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex gap-6 sm:gap-9">
        {PORTAL_VIEWS.map(({ id, label }) => (
          <li key={id}>
            <Link
              href={portalHref(id)}
              scroll={false}
              aria-current={id === current ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 border-b-2 pb-3 font-medium whitespace-nowrap transition-colors",
                id === current ? "border-brand-strong text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {label}
              {id === "ringkasan" && hasPendingProposal && (
                <span className="size-2 rounded-full bg-lime">
                  <span className="sr-only">Ada usulan yang menunggu keputusan</span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
