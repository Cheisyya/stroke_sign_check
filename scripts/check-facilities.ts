/** Uji kecil penyaring IGD. Jalankan: npx tsx scripts/check-facilities.ts */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findNearest, isStrokeHospital, type Facility } from "../src/lib/geo/facilities";

const hospital = (name: string): Facility => ({ id: name, name, kind: "hospital", lat: 0, lon: 0 });

for (const name of ["RSUD Indramayu", "RS. Zamzam", "Dian Harapan", "RS Paru Jember", "Rumah Sakit Permata Bunda"]) {
  assert.equal(isStrokeHospital(hospital(name)), true, name);
}
for (const name of ["Posyandu Melati", "PUSTU", "KLINIK UTAMA TERATAI BUNDA", "RS Mata Solo", "RSIA Bunda", "Apotek Kimia Farma"]) {
  assert.equal(isStrokeHospital(hospital(name)), false, name);
}

const facilities = JSON.parse(readFileSync("public/data/faskes.json", "utf-8")) as Facility[];
const nearest = findNearest(facilities, { lat: -6.3264, lon: 108.32 }, "darurat");
assert.equal(nearest.length, 5);
assert.equal(nearest[0].name, "RSUD Indramayu");
assert.ok(findNearest(facilities, { lat: -6.3264, lon: 108.32 }, "rutin").every((f) => f.kind !== "hospital"));

console.log("ok");
