const VIDEO_CONSTRAINTS: MediaTrackConstraints = {
  facingMode: "user",
  width: { ideal: 1280 },
  height: { ideal: 720 },
};

/** Peredam bising dan penguat otomatis dimatikan supaya keras suara tidak diubah browser. */
const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
};

export async function requestCamera() {
  return navigator.mediaDevices.getUserMedia({ video: VIDEO_CONSTRAINTS });
}

export async function requestMicrophone() {
  return navigator.mediaDevices.getUserMedia({ audio: AUDIO_CONSTRAINTS });
}

export function isStreamLive(stream: MediaStream | null): stream is MediaStream {
  return stream?.getTracks().some((track) => track.readyState === "live") ?? false;
}

/** Menjelaskan kenapa perangkat gagal dibuka dan apa yang bisa dilakukan pengguna. */
export function mediaErrorMessage(error: unknown, device: string) {
  // Di alamat http biasa, browser sama sekali tidak menyediakan kamera dan mikrofon.
  if (!window.isSecureContext) return `${device} hanya bisa dipakai lewat alamat HTTPS atau localhost.`;

  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotFoundError") return `${device} tidak ditemukan di perangkat ini.`;
  if (name === "NotReadableError") return `${device} sedang dipakai aplikasi lain. Tutup aplikasinya, lalu coba lagi.`;
  return `${device} belum diizinkan. Buka ikon di samping alamat web, izinkan, lalu coba lagi.`;
}
