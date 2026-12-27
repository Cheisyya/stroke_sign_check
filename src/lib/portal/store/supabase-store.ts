import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PortalStore } from "@/lib/portal/store/portal-store";
import type { ActiveThresholds, AuditEntry, Recording, ThresholdProposal } from "@/lib/portal/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/* Nama kolom di database memakai snake_case; fungsi di bawah memetakannya ke tipe aplikasi. */

type Row = Record<string, unknown>;

const toRecording = (row: Row): Recording => ({
  id: row.id as string,
  code: row.code as string,
  group: row.group_type as Recording["group"],
  severity: row.severity as Recording["severity"],
  affected: (row.affected as Recording["affected"]) ?? [],
  nonStrokeKind: row.non_stroke_kind as Recording["nonStrokeKind"],
  ageGroup: row.age_group as Recording["ageGroup"],
  metrics: row.metrics as Recording["metrics"],
  keypoints: row.keypoints as Recording["keypoints"],
  officer: row.officer as string,
  isSample: row.is_sample as boolean,
  batchId: row.batch_id as string | null,
  createdAt: row.created_at as string,
});

const toProposal = (row: Row): ThresholdProposal => ({
  id: row.id as string,
  createdAt: row.created_at as string,
  status: row.status as ThresholdProposal["status"],
  current: row.current_thresholds as ThresholdProposal["current"],
  proposed: row.proposed_thresholds as ThresholdProposal["proposed"],
  currentRates: row.current_rates as ThresholdProposal["currentRates"],
  proposedRates: row.proposed_rates as ThresholdProposal["proposedRates"],
  trainSize: row.train_size as number,
  note: row.note as string | null,
  decidedBy: row.decided_by as string | null,
  decidedAt: row.decided_at as string | null,
});

/** Melempar galat Supabase; hasilnya diberi tipe di tempat pemanggilan. */
function unwrap({ data, error }: { data: unknown; error: { message: string } | null }) {
  if (error) throw new Error(error.message);
  return data;
}

async function db(): Promise<SupabaseClient> {
  return createSupabaseServerClient();
}

/** Akses data dibatasi Row Level Security; lihat supabase/schema.sql. */
export const supabaseStore: PortalStore = {
  async listRecordings() {
    const client = await db();
    const rows = unwrap(await client.from("recordings").select("*").order("created_at", { ascending: false }));
    return (rows as Row[]).map(toRecording);
  },

  async addRecordings(inputs) {
    const client = await db();
    const rows = unwrap(
      await client
        .from("recordings")
        .insert(
          inputs.map((input) => ({
            code: input.code,
            group_type: input.group,
            severity: input.severity,
            affected: input.affected,
            non_stroke_kind: input.nonStrokeKind,
            age_group: input.ageGroup,
            metrics: input.metrics,
            keypoints: input.keypoints,
            officer: input.officer,
            is_sample: input.isSample,
          })),
        )
        .select("*"),
    );
    return (rows as Row[]).map(toRecording);
  },

  async deleteRecording(code) {
    const client = await db();
    const rows = unwrap(await client.from("recordings").delete().eq("code", code).select("id"));
    return (rows as Row[]).length > 0;
  },

  async assignBatch(recordingIds, batchId) {
    const client = await db();
    unwrap(await client.from("recordings").update({ batch_id: batchId }).in("id", recordingIds));
  },

  async listProposals() {
    const client = await db();
    const rows = unwrap(await client.from("threshold_proposals").select("*").order("created_at", { ascending: false }));
    return (rows as Row[]).map(toProposal);
  },

  async addProposal(input) {
    const client = await db();
    const row = unwrap(
      await client
        .from("threshold_proposals")
        .insert({
          status: input.status,
          current_thresholds: input.current,
          proposed_thresholds: input.proposed,
          current_rates: input.currentRates,
          proposed_rates: input.proposedRates,
          train_size: input.trainSize,
          note: input.note,
        })
        .select("*")
        .single(),
    );
    return toProposal(row as Row);
  },

  async decideProposal(id, decision) {
    const client = await db();
    unwrap(
      await client
        .from("threshold_proposals")
        .update({ status: decision.status, decided_by: decision.decidedBy, decided_at: decision.decidedAt })
        .eq("id", id),
    );
  },

  async getActiveThresholds() {
    const client = await db();
    const row = unwrap(await client.from("active_thresholds").select("*").eq("id", 1).maybeSingle()) as Row | null;
    if (!row) return null;
    return {
      thresholds: row.thresholds as ActiveThresholds["thresholds"],
      approvedBy: row.approved_by as string | null,
      approvedAt: row.approved_at as string | null,
    };
  },

  async setActiveThresholds(value) {
    const client = await db();
    unwrap(
      await client.from("active_thresholds").upsert({
        id: 1,
        thresholds: value.thresholds,
        approved_by: value.approvedBy,
        approved_at: value.approvedAt,
      }),
    );
  },

  async listAudit(limit) {
    const client = await db();
    const rows = unwrap(await client.from("audit_log").select("*").order("at", { ascending: false }).limit(limit));
    return rows as AuditEntry[];
  },

  async addAudit(entry) {
    const client = await db();
    unwrap(await client.from("audit_log").insert(entry));
  },
};
