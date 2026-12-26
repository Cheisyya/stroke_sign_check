/** Uji kecil aturan hasil untuk tugas mengulang kalimat. Jalankan: npx tsx scripts/check-speech-rules.ts */
import assert from "node:assert/strict";
import { evaluateSession } from "../src/lib/stroke/result-rules";
import type { MeasureStatus, NewOnsetAnswer, SentenceAnswer } from "../src/lib/stroke/types";

const outcome = (sentence: SentenceAnswer | null, isNewOnset: NewOnsetAnswer | null, pataka: MeasureStatus = "normal") =>
  evaluateSession({
    createdAt: "",
    smile: { status: "normal" },
    arm: { status: "normal" },
    speech: { sentence, isNewOnset, pataka: { status: pataka } },
    family: { face: false, speech: false, numbness: false, vision: false, headache: false },
    lastKnownWell: { kind: "unknown" },
  }).outcome;

assert.equal(outcome("jelas", null), "no_sign");
assert.equal(outcome(null, null), "no_sign");
assert.equal(outcome("pelo", "ya"), "danger");
assert.equal(outcome("tertukar", "tidak_yakin"), "danger");
assert.equal(outcome("tidak_bisa", "ya", "skipped"), "danger");
assert.equal(outcome("pelo", "tidak"), "no_sign");
assert.equal(outcome("jelas", null, "flagged"), "confirm_speech");

console.log("ok");
