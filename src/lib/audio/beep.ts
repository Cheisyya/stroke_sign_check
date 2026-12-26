let context: AudioContext | null = null;

const TONES = {
  start: { frequency: 880, duration: 0.18 },
  stop: { frequency: 523, duration: 0.32 },
} as const;

/**
 * Bunyi penanda mulai dan selesai, berguna saat cek lengan karena mata pasien
 * tertutup dan tidak bisa melihat layar.
 */
export function playBeep(kind: keyof typeof TONES) {
  try {
    context ??= new AudioContext();
    const { frequency, duration } = TONES[kind];
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.2, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);

    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch {
    // Bunyi hanya pelengkap; instruksi tetap tampil di layar.
  }
}
