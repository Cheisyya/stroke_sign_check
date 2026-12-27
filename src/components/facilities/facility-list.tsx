"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Navigation, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { detailUrl, KIND_LABEL, routeUrl, type NearbyFacility } from "@/lib/geo/facilities";
import { formatDistance } from "@/lib/geo/haversine";
import { cn } from "@/lib/utils";

function CopyPhoneButton({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Button variant="secondary" size="sm" onClick={handleCopy}>
      {copied ? <Check /> : <Copy />}
      {copied ? "Tersalin" : "Salin nomor"}
    </Button>
  );
}

function EmergencyStatus({ facility }: { facility: NearbyFacility }) {
  if (facility.kind !== "hospital") return null;

  const Icon = facility.emergency ? ShieldCheck : ShieldAlert;
  return (
    <p className={cn("mt-2 flex gap-2 text-sm leading-snug", facility.emergency ? "text-brand-strong" : "text-ink")}>
      <Icon className="size-4 shrink-0" />
      {facility.emergency ? "Ada IGD" : "IGD belum pasti ada. Telepon dulu atau hubungi 119"}
    </p>
  );
}

/** Nomor urut sama dengan nomor pin di peta. */
export function FacilityList({ facilities }: { facilities: NearbyFacility[] }) {
  return (
    <ol className="divide-y divide-line">
      {facilities.map((facility, index) => (
        <li key={facility.id} className="grid grid-cols-[1.75rem_1fr_auto] gap-x-2 py-4">
          <span className="font-semibold text-brand-strong">{index + 1}</span>
          <div className="min-w-0">
            <p className="leading-snug font-medium text-ink">{facility.name}</p>
            <p className="mt-1 text-sm text-muted">
              {KIND_LABEL[facility.kind]}
              {facility.city && `, ${facility.city}`}
            </p>
          </div>
          <p className="text-sm leading-6 font-medium whitespace-nowrap text-ink">{formatDistance(facility.distanceKm)}</p>
          <div className="col-span-2 col-start-2">
            <EmergencyStatus facility={facility} />
            {facility.phone && <p className="mt-2 text-[15px] font-medium text-ink">Telp. {facility.phone}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a href={routeUrl(facility)} target="_blank" rel="noopener noreferrer">
                  <Navigation />
                  Rute
                </a>
              </Button>
              {facility.phone ? (
                <CopyPhoneButton phone={facility.phone} />
              ) : (
                <Button asChild variant="secondary" size="sm">
                  <a href={detailUrl(facility)} target="_blank" rel="noopener noreferrer">
                    <ExternalLink />
                    Cari nomor
                  </a>
                </Button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
