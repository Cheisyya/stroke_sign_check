export function SiteFooter() {
  return (
    <footer className="deep-gradient text-white">
      <div className="container-page flex flex-col gap-3 pt-10 pb-28 text-sm leading-relaxed sm:flex-row sm:items-end sm:justify-between lg:pb-10">
        <p className="max-w-md">
          <strong className="font-semibold">Stroke Sign Check</strong> adalah alat edukasi, bukan alat diagnosis.
          Keputusan medis tetap di tangan dokter.
        </p>
        {/* Lisensi ODbL mewajibkan sumber data faskes dicantumkan. */}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit underline-offset-4 hover:underline"
        >
          Data faskes © OpenStreetMap
        </a>
      </div>
    </footer>
  );
}
