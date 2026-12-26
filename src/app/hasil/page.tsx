import type { Metadata } from "next";
import { ResultView } from "@/components/result/result-view";

export const metadata: Metadata = {
  title: "Hasil Pemeriksaan",
  robots: { index: false },
};

export default function ResultPage() {
  return <ResultView />;
}
