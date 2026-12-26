import { FacilityFinder } from "@/components/facilities/facility-finder";
import { SectionTitle } from "@/components/home/section-title";

export function FacilitySection() {
  return (
    <section id="faskes" className="container-page pb-14 sm:pb-24">
      <SectionTitle title="Cari IGD terdekat">
        Lihat lima tempat terdekat beserta jarak dan rutenya. Lokasi Anda tidak disimpan.
      </SectionTitle>
      <FacilityFinder className="mt-8 reveal sm:mt-12" />
    </section>
  );
}
