import type { Metadata } from "next";
import { CheckWizard } from "@/components/check/check-wizard";

export const metadata: Metadata = {
  title: "Cek Gejala Stroke",
  description: "Cek tanda stroke lewat kamera, suara, dan pertanyaan singkat. Semuanya diproses di perangkat Anda.",
};

export default function CheckPage() {
  return <CheckWizard />;
}
