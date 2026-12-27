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

/** Darurat: rumah sakit umum saja. Pencegahan dan cek rutin: puskesmas dan klinik. */
export type FacilityMode = "darurat" | "rutin";

export const KIND_LABEL: Record<FacilityKind, string> = {
  hospital: "Rumah sakit",
  puskesmas: "Puskesmas",
  clinic: "Klinik",
};

/**
 * Di OSM banyak posyandu, apotek, dan klinik ditandai "hospital". Rumah sakit khusus seperti
 * mata, gigi, jiwa, dan bersalin juga tidak cocok dituju saat ada tanda stroke.
 */
const NOT_FOR_STROKE =
  /\b(posyandu|pustu|pos?lindes|ponkesdes|puskesmas|apotek|apotik|bidan|klinik|clinic|laboratorium|lab|prakte?i?k|dokter gigi|gigi|dental|rsgm?|mata|eye|jiwa|rsjd?|bersalin|persalinan|rsb|(ibu (dan|&) )?anak|rsia|rsbia|kusta|hewan)\b/i;

export function isStrokeHospital(facility: Facility) {
  return facility.kind === "hospital" && !NOT_FOR_STROKE.test(facility.name);
}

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
  return facilities
    .filter((facility) => (mode === "darurat" ? isStrokeHospital(facility) : facility.kind !== "hospital"))
    .map((facility) => ({ ...facility, distanceKm: haversineKm(origin, facility) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, RESULT_LIMIT);
}

export function routeUrl(facility: LatLon) {
  return `https://www.google.com/maps/dir/?api=1&destination=${facility.lat},${facility.lon}`;
}

/** Untuk mencari nomor telepon dan status IGD yang tidak tercatat di OSM. */
export function detailUrl({ name, city, lat, lon }: Facility) {
  return `https://www.google.com/maps/search/${encodeURIComponent([name, city].filter(Boolean).join(" "))}/@${lat},${lon},15z`;
}

export function searchUrl(mode: FacilityMode, place = "terdekat") {
  const query = `${mode === "darurat" ? "IGD rumah sakit" : "puskesmas"} ${place}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
