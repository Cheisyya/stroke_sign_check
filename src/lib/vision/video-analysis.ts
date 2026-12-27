import { ARM_TEST_DURATION_MS, evaluateArms } from "@/lib/stroke/arm-metrics";
import { evaluateSmile, mouthCornerTrack, SMILE_PHASES } from "@/lib/stroke/face-metrics";
import { isMostlyStraight, type HeadPose } from "@/lib/stroke/head-pose";
import { evaluatePataka, PATAKA_DURATION_MS, rmsToDecibel } from "@/lib/stroke/speech-metrics";
import type { Thresholds } from "@/lib/stroke/thresholds";
import type { FaceFrame, LoudnessSample, PoseFrame } from "@/lib/stroke/types";
import { measureBrightness, MIN_BRIGHTNESS } from "@/lib/vision/brightness";
import type { VideoAnalysis, VideoSegments } from "@/lib/vision/video-segments";
import { detectFace, detectPose, loadVisionTask } from "@/lib/vision/vision-client";

const FRAME_STEP_S = 0.1;
const MIN_RESOLUTION = 1080;
const AUDIO_WINDOW = 1024;
const AUDIO_HOP_S = 0.016;
const KEYPOINT_STEP_MS = 500;

function loadVideo(file: File) {
  return new Promise<HTMLVideoElement>((resolve, reject) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onloadeddata = () => resolve(video);
    video.onerror = () => reject(new Error("Video tidak bisa dibuka. Gunakan format MP4 atau WebM."));
    video.src = URL.createObjectURL(file);
  });
}

function seek(video: HTMLVideoElement, seconds: number) {
  return new Promise<void>((resolve) => {
    video.onseeked = () => resolve();
    video.currentTime = seconds;
  });
}

function framesBetween(start: number, durationMs: number) {
  const times: number[] = [];
  for (let t = start; t < start + durationMs / 1000; t += FRAME_STEP_S) times.push(t);
  return times;
}

async function loudnessSamples(file: File, startSeconds: number): Promise<LoudnessSample[]> {
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    const channel = audio.getChannelData(0);
    const samples: LoudnessSample[] = [];
    const hop = Math.round(AUDIO_HOP_S * audio.sampleRate);
    const from = Math.round(startSeconds * audio.sampleRate);
    const to = Math.min(channel.length, from + Math.round((PATAKA_DURATION_MS / 1000) * audio.sampleRate));

    for (let i = from; i + AUDIO_WINDOW <= to; i += hop) {
      samples.push({
        t: ((i - from) / audio.sampleRate) * 1000,
        db: rmsToDecibel(channel.subarray(i, i + AUDIO_WINDOW)),
      });
    }
    return samples;
  } finally {
    void context.close();
  }
}

/**
 * Mengolah video di browser komputer RSPON. Hanya angka hasilnya yang
 * dikirim ke server; video dan suara tidak pernah diunggah.
 */
export async function analyzeVideo(
  file: File,
  segments: VideoSegments,
  thresholds: Thresholds,
  onProgress: (percent: number) => void,
): Promise<VideoAnalysis> {
  const video = await loadVideo(file);

  try {
    if (Math.min(video.videoWidth, video.videoHeight) < MIN_RESOLUTION) {
      return { ok: false, reason: "Resolusi video minimal 1080p supaya titik wajah tetap jelas." };
    }
    if (video.duration < segments.patakaStart + PATAKA_DURATION_MS / 1000) {
      return { ok: false, reason: "Durasi video kurang. Periksa urutan dan waktu mulai tiap gerakan." };
    }

    await Promise.all([loadVisionTask("face"), loadVisionTask("pose")]);
    const smileTimes = framesBetween(segments.smileStart, SMILE_PHASES.total);
    const armTimes = framesBetween(segments.armStart, ARM_TEST_DURATION_MS);
    const totalSteps = smileTimes.length + armTimes.length + 1;
    let step = 0;

    const faceFrames: FaceFrame[] = [];
    const headPoses: (HeadPose | null)[] = [];
    let brightness = 0;
    for (const time of smileTimes) {
      await seek(video, time);
      brightness += measureBrightness(video) / smileTimes.length;
      const elapsed = (time - segments.smileStart) * 1000;
      const reading = await detectFace(video, elapsed);
      if (reading.frame) faceFrames.push(reading.frame);
      headPoses.push(reading.headPose);
      onProgress((++step / totalSteps) * 100);
    }

    // Diperiksa sebelum arah kepala karena wajah di video gelap sering tidak terbaca.
    if (brightness < MIN_BRIGHTNESS) {
      return { ok: false, reason: "Video terlalu gelap. Tambah cahaya dari depan wajah, lalu rekam ulang." };
    }
    if (!isMostlyStraight(headPoses)) {
      return { ok: false, reason: "Arah kepala lebih dari sekitar 10° atau wajah tidak terlihat. Rekam ulang." };
    }

    const poseFrames: PoseFrame[] = [];
    for (const time of armTimes) {
      await seek(video, time);
      const frame = await detectPose(video, (time - segments.armStart) * 1000);
      if (frame) poseFrames.push(frame);
      onProgress((++step / totalSteps) * 100);
    }

    const smile = evaluateSmile(faceFrames, thresholds);
    if (smile.smm === undefined || smile.dms === undefined || smile.ratio === undefined) {
      return { ok: false, reason: `Cek senyum tidak lolos: ${smile.note}` };
    }

    const arm = evaluateArms(poseFrames, thresholds);
    // Satu lengan yang tidak bisa diangkat dicatat sebagai selisih terbesar.
    const armDrift = arm.drift ?? (arm.status === "flagged" ? 1 : undefined);
    if (armDrift === undefined) {
      return { ok: false, reason: `Cek lengan tidak lolos: ${arm.note}` };
    }

    const pataka = evaluatePataka(await loudnessSamples(file, segments.patakaStart), thresholds);
    onProgress(100);
    if (pataka.repetitions === undefined || pataka.irregularity === undefined) {
      return { ok: false, reason: `Cek bicara tidak lolos: ${pataka.note}` };
    }

    const wrists = poseFrames
      .filter((_, i) => i % Math.round(KEYPOINT_STEP_MS / (FRAME_STEP_S * 1000)) === 0)
      .map((f): [number, number] => [Number(f.left.wrist.y.toFixed(4)), Number(f.right.wrist.y.toFixed(4))]);

    return {
      ok: true,
      metrics: {
        smm: smile.smm,
        dms: smile.dms,
        ratio: smile.ratio,
        armDrift,
        pataka: pataka.repetitions,
        irregularity: pataka.irregularity,
      },
      keypoints: { mouth: mouthCornerTrack(faceFrames), wrists },
    };
  } finally {
    URL.revokeObjectURL(video.src);
  }
}
