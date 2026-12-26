"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useInView } from "motion/react";
import { ExternalLink, Loader2, LocateFixed, MapPin } from "lucide-react";
import { CityCombobox } from "@/components/facilities/city-combobox";
import { FacilityList } from "@/components/facilities/facility-list";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { City } from "@/lib/geo/cities";
import {
  findNearest,
  loadFacilities,
  searchUrl,
  type Facility,
  type FacilityMode,
  type NearbyFacility,
} from "@/lib/geo/facilities";
import { setFacilityMode, useFacilityMode } from "@/lib/geo/facility-mode-store";
import type { LatLon } from "@/lib/geo/haversine";
import { cn } from "@/lib/utils";

const FacilityMap = dynamic(() => import("@/components/facilities/facility-map"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-canvas" />,
});

type LocateStatus = "idle" | "locating" | "ready" | "denied";

const MODES: { value: FacilityMode; label: string }[] = [
  { value: "darurat", label: "IGD" },
  { value: "rutin", label: "Puskesmas & klinik" },
];

type FacilityFinderProps = {
  /** Hanya menampilkan IGD, dipakai di halaman hasil. */
  emergencyOnly?: boolean;
  className?: string;
};

export function FacilityFinder({ emergencyOnly = false, className }: FacilityFinderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Peta dan data faskes baru dimuat saat bagian ini hampir terlihat.
  const isNear = useInView(rootRef, { once: true, margin: "400px 0px" });
  const selectedMode = useFacilityMode();
  const mode = emergencyOnly ? "darurat" : selectedMode;
  const [status, setStatus] = useState<LocateStatus>("idle");
  const [origin, setOrigin] = useState<LatLon | null>(null);
  const [city, setCity] = useState<City | null>(null);
  const [facilities, setFacilities] = useState<Facility[] | null>(null);
  const [dataError, setDataError] = useState(false);

  const results = useMemo<NearbyFacility[]>(
    () => (origin && facilities ? findNearest(facilities, origin, mode) : []),
    [origin, facilities, mode],
  );

  useEffect(() => {
    if (!isNear) return;
    loadFacilities()
      .then(setFacilities)
      .catch(() => setDataError(true));
  }, [isNear]);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setStatus("denied");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setOrigin({ lat: coords.latitude, lon: coords.longitude });
        setCity(null);
        setStatus("ready");
      },
      () => setStatus("denied"),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  const handleCitySelect = (selected: City) => {
    setCity(selected);
    setOrigin({ lat: selected.lat, lon: selected.lon });
    setStatus("ready");
  };

  const showFallback = status === "denied" || dataError || (origin && facilities && results.length === 0);

  return (
    <div
      ref={rootRef}
      className={cn(
        "grid overflow-hidden surface shadow-xl shadow-brand-strong/10 lg:h-[38rem] lg:grid-cols-[25rem_1fr] lg:grid-rows-[auto_1fr]",
        className,
      )}
    >
      {/* z-10 membuat daftar kota tampil di atas peta. */}
      <div className="relative z-10 space-y-3 p-4 sm:p-6">
        {!emergencyOnly && (
          <SegmentedControl label="Jenis faskes" segments={MODES} value={mode} onChange={setFacilityMode} />
        )}

        <Button className="w-full" onClick={locate} disabled={status === "locating"}>
          {status === "locating" ? <Loader2 className="animate-spin" /> : <LocateFixed />}
          {status === "locating" ? "Mencari…" : "Pakai lokasi saya"}
        </Button>
        <CityCombobox
          value={city}
          onSelect={handleCitySelect}
          externalSearchUrl={(place) => searchUrl(mode, place)}
        />
      </div>

      <div className="relative isolate h-72 bg-canvas sm:h-96 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-auto">
        {isNear && <FacilityMap origin={origin} facilities={results} onOriginChange={setOrigin} />}
      </div>

      <div className="min-h-0 px-4 pb-5 sm:px-6 lg:overflow-y-auto">
        {!origin && !showFallback && (
          <p className="pt-5 leading-relaxed text-muted lg:pt-1">
            Pakai lokasi Anda, atau ketik nama kota untuk melihat {mode === "darurat" ? "IGD" : "puskesmas dan klinik"}{" "}
            terdekat.
          </p>
        )}

        {showFallback && (
          <Notice tone="caution" className="max-lg:mt-6">
            <MapPin />
            <div className="space-y-3">
              <p>
                {status === "denied"
                  ? "Lokasi tidak ditemukan. Ketik kota di atas atau cari di Google Maps."
                  : "Belum ada data di sekitar lokasi ini. Coba cari di Google Maps."}
              </p>
              <Button asChild variant="secondary" size="sm">
                <a href={searchUrl(mode)} target="_blank" rel="noopener noreferrer">
                  Cari di Google Maps
                  <ExternalLink />
                </a>
              </Button>
            </div>
          </Notice>
        )}

        {origin && !facilities && !dataError && (
          <p className="flex items-center gap-2 pt-6 text-muted">
            <Loader2 className="size-4 animate-spin" />
            Memuat daftar…
          </p>
        )}

        {results.length > 0 && (
          <>
            <FacilityList facilities={results} />
            <p className="border-t border-line pt-5 text-sm leading-relaxed text-muted">
              Jarak dihitung garis lurus. Lokasi kurang tepat? Geser titik hitam di peta.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
