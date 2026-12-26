/**
 * Menyaring ekspor HOT "Health Facilities of Indonesia" (GeoJSON) menjadi
 * public/data/faskes.json yang ringkas. Dijalankan sekali sebelum rilis:
 *
 *   npm run data:faskes
 *
 * Berkas sumber diunduh dari https://data.humdata.org/dataset/hotosm_idn_health_facilities
 * lalu disimpan di data/raw/.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";

type Position = [number, number];

interface Feature {
  geometry: { type: "Point" | "Polygon" | "MultiPolygon"; coordinates: unknown };
  properties: Record<string, string | number | null>;
}

type FacilityKind = "hospital" | "puskesmas" | "clinic";

const RAW_DIR = path.join(process.cwd(), "data", "raw");
const OUTPUT_FILE = path.join(process.cwd(), "public", "data", "faskes.json");
const SOURCE_FILES = [
  "hotosm_idn_health_facilities_points_geojson.geojson",
  "hotosm_idn_health_facilities_polygons_geojson.geojson",
];

function averagePoint(ring: Position[]): Position {
  const sum = ring.reduce<Position>((acc, [lon, lat]) => [acc[0] + lon, acc[1] + lat], [0, 0]);
  return [sum[0] / ring.length, sum[1] / ring.length];
}

function toPoint(geometry: Feature["geometry"]): Position | null {
  if (geometry.type === "Point") return geometry.coordinates as Position;
  if (geometry.type === "Polygon") return averagePoint((geometry.coordinates as Position[][])[0]);
  if (geometry.type === "MultiPolygon") {
    return averagePoint((geometry.coordinates as Position[][][])[0][0]);
  }
  return null;
}

function classify(props: Feature["properties"]): FacilityKind | null {
  const name = String(props.name ?? "").toLowerCase();
  const amenity = props.amenity;

  // Beberapa puskesmas di OSM ditandai "hospital"; nama lebih bisa dipercaya.
  if (name.includes("puskesmas")) return "puskesmas";
  if (amenity === "hospital") return "hospital";
  if (amenity === "clinic" || amenity === "doctors") return "clinic";
  return null;
}

function roundCoord(value: number) {
  return Math.round(value * 1e5) / 1e5;
}

function main() {
  const seen = new Set<string>();
  const facilities: unknown[] = [];

  for (const file of SOURCE_FILES) {
    const fullPath = path.join(RAW_DIR, file);
    if (!existsSync(fullPath)) {
      console.warn(`Lewati ${file}: berkas tidak ditemukan di data/raw/`);
      continue;
    }

    const { features } = JSON.parse(readFileSync(fullPath, "utf-8")) as { features: Feature[] };

    for (const { geometry, properties } of features) {
      const kind = classify(properties);
      const name = String(properties.name ?? "").trim();
      const point = toPoint(geometry);
      if (!kind || !name || !point) continue;

      const [lon, lat] = point;
      // Satu faskes bisa tercatat sebagai titik dan poligon; nama + lokasi (±1 km) dianggap sama.
      const duplicateKey = `${name.toLowerCase()}|${lat.toFixed(2)}|${lon.toFixed(2)}`;
      if (seen.has(duplicateKey)) continue;
      seen.add(duplicateKey);

      const id = `${properties.osm_type}/${properties.osm_id}`;
      const phone = properties.phone ?? properties["contact:phone"];
      const emergency = properties.emergency;

      facilities.push({
        id,
        name,
        kind,
        lat: roundCoord(lat),
        lon: roundCoord(lon),
        ...(properties["addr:city"] && { city: properties["addr:city"] }),
        ...(phone && { phone }),
        ...(emergency && { emergency: emergency === "yes" }),
      });
    }
  }

  mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  writeFileSync(OUTPUT_FILE, JSON.stringify(facilities));
  console.log(`${facilities.length} faskes ditulis ke ${path.relative(process.cwd(), OUTPUT_FILE)}`);
}

main();
