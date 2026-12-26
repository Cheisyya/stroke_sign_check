import { EducationSection } from "@/components/education/education-section";
import { AskSection } from "@/components/home/ask-section";
import { CheckSection } from "@/components/home/check-section";
import { FacilitySection } from "@/components/home/facility-section";
import { Hero } from "@/components/home/hero";
import { UrgencySection } from "@/components/home/urgency-section";
import { MobileNav } from "@/components/layout/mobile-nav";

export default function HomePage() {
  return (
    <div>
      <Hero />
      <UrgencySection />
      <CheckSection />
      <FacilitySection />
      <EducationSection />
      <AskSection />
      <MobileNav />
    </div>
  );
}
