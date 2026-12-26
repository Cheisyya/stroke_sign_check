const EARTH_RADIUS_KM = 6371;

export interface LatLon {
  lat: number;
  lon: number;
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Jarak garis lurus antara dua titik di permukaan bumi:
 * d = 2r · arcsin(√(sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2)))
 */
export function haversineKm(a: LatLon, b: LatLon) {
  const deltaLat = toRadians(b.lat - a.lat);
  const deltaLon = toRadians(b.lon - a.lon);
  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(deltaLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

const distanceFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/** Jarak ditampilkan sebagai perkiraan karena bukan jarak jalan. */
export function formatDistance(km: number) {
  if (km < 1) return `sekitar ${Math.round(km * 1000)} m`;
  return `sekitar ${distanceFormat.format(km)} km`;
}
