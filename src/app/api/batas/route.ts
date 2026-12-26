import { getActiveThresholds } from "@/lib/portal/thresholds";

/** Web umum hanya menerima angka batas yang sudah disetujui, tanpa data portal lainnya. */
export async function GET() {
  const thresholds = await getActiveThresholds();
  return Response.json({ thresholds }, { headers: { "Cache-Control": "public, max-age=60" } });
}
