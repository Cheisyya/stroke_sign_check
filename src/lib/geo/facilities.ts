import { haversineKm, type LatLon } from "@/lib/geo/haversine";

export type FacilityKind = "hospital" | "puskesmas" | "clinic";

export interface Facility extends LatLon {
  id: string;
  name: string;
  kind: FacilityKind;
  city?: string;
  phone?: string;
  emergency?: boolean;
}

export interface NearbyFacility extends Facility {
  distanceKm: number;
}

/** Darurat: rumah sakit saja. Pencegahan dan cek rutin: puskesmas dan klinik. */
export type FacilityMode = "darurat" | "rutin";

const MODE_KINDS: Record<FacilityMode, FacilityKind[]> = {
  darurat: ["hospital"],
  rutin: ["puskesmas", "clinic"],
};

export const KIND_LABEL: Record<FacilityKind, string> = {
  hospital: "Rumah sakit",
  puskesmas: "Puskesmas",
  clinic: "Klinik",
};

const RESULT_LIMIT = 5;
const DATA_URL = "/data/faskes.json";

let cache: Promise<Facility[]> | null = null;

/** Daftar faskes dimuat dari situs sendiri, jadi lokasi pengguna tidak dikirim ke mana pun. */
export function loadFacilities() {
  cache ??= fetch(DATA_URL).then((response) => {
    if (!response.ok) throw new Error("Data faskes gagal dimuat");
    return response.json() as Promise<Facility[]>;
  });
  cache.catch(() => {
    cache = null;
  });
  return cache;
}

export function findNearest(facilities: Facility[], origin: LatLon, mode: FacilityMode) {
  const kinds = MODE_KINDS[mode];
  return facilities
    .filter((facility) => kinds.includes(facility.kind))
    .map((facility) => ({ ...facility, distanceKm: haversineKm(origin, facility) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, RESULT_LIMIT);
}

export function routeUrl(facility: LatLon) {
  return `https://www.google.com/maps/dir/?api=1&destination=${facility.lat},${facility.lon}`;
}

export function searchUrl(mode: FacilityMode, place = "terdekat") {
  const query = `${mode === "darurat" ? "IGD rumah sakit" : "puskesmas"} ${place}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
