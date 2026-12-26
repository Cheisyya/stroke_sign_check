const MOVEMENTS = [
  "Wajah diam, lalu tersenyum memperlihatkan gigi.",
  "Kedua lengan lurus ke depan selama 10 detik.",
  "Mengucapkan “pa-ta-ka” berulang selama 5 detik.",
];

const RULES = [
  "Kamera tepat di depan wajah, setinggi mata, dan tidak dipegang tangan.",
  "Kepala sampai kedua tangan terlihat sejak awal, minimal 1080p.",
  "Wajah menoleh, menunduk, atau miring maksimal sekitar 10°.",
  "Cahaya rata dari depan, tanpa masker, ruangan tenang, hanya satu orang berbicara.",
  "Pasien berbaring: naikkan sandaran kepala bila dokter mengizinkan, kamera sejajar wajah.",
  "Cara merekam pasien stroke dan orang tanpa stroke harus sama.",
];

export function RecordingRules() {
  return (
    <section>
      <h2 className="text-subtitle">Isi video, sekitar 35 detik</h2>
      <ol className="mt-4 space-y-3 text-[15px] leading-relaxed">
        {MOVEMENTS.map((movement, index) => (
          <li key={movement} className="flex gap-3">
            <span className="font-semibold text-brand-strong tabular-nums">{index + 1}</span>
            {movement}
          </li>
        ))}
      </ol>
      <details className="mt-5 border-t border-line pt-4 text-[15px]">
        <summary className="cursor-pointer font-medium text-ink">Aturan merekam</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-brand">
          {RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}
