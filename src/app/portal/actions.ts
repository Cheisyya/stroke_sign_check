"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requirePortalSession, signOut, verifyApprovalCode } from "@/lib/portal/auth";
import { addRecording, addSampleBatch, decideProposal, withdrawRecording } from "@/lib/portal/service";

export interface ActionState {
  error: string | null;
  success: string | null;
}

const officerSchema = z.string().trim().min(3, "Nama petugas wajib diisi.").max(80);

const metricsSchema = z.object({
  smm: z.number().min(0).max(1),
  dms: z.number().min(0).max(1),
  ratio: z.number().min(0).max(1),
  armDrift: z.number().min(0).max(5),
  pataka: z.number().min(0).max(30),
  irregularity: z.number().min(0).max(500),
});

const keypointsSchema = z.object({
  mouth: z.array(z.tuple([z.number(), z.number(), z.number(), z.number()])).max(100),
  wrists: z.array(z.tuple([z.number(), z.number()])).max(100),
});

const recordingSchema = z.discriminatedUnion("group", [
  z.object({
    group: z.literal("stroke"),
    severity: z.enum(["ringan_sedang", "berat"]),
    affected: z.array(z.enum(["wajah", "lengan", "bicara"])).min(1, "Pilih bagian yang terganggu."),
    nonStrokeKind: z.null(),
    ageGroup: z.enum(["18-39", "40-59", "60+"]),
    metrics: metricsSchema,
    keypoints: keypointsSchema.nullable(),
    officer: officerSchema,
    consent: z.literal(true, "Izin tertulis wajib dicentang."),
  }),
  z.object({
    group: z.literal("non_stroke"),
    severity: z.null(),
    affected: z.array(z.never()).length(0),
    nonStrokeKind: z.enum(["sehat", "mirip_stroke"]),
    ageGroup: z.enum(["18-39", "40-59", "60+"]),
    metrics: metricsSchema,
    keypoints: keypointsSchema.nullable(),
    officer: officerSchema,
    consent: z.literal(true, "Izin tertulis wajib dicentang."),
  }),
]);

/** Kode acak yang hanya bisa dicocokkan dengan pasien lewat daftar milik RSPON. */
function randomCode() {
  return `RS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function addRecordingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requirePortalSession();

  let payload: unknown;
  try {
    payload = JSON.parse(String(formData.get("payload")));
  } catch {
    return { error: "Data tidak terbaca.", success: null };
  }

  const parsed = recordingSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues[0].message, success: null };

  // Izin hanya diperiksa, tidak disimpan.
  const { consent, ...recording } = parsed.data;
  const code = randomCode();
  await addRecording({ ...recording, code, isSample: false });

  revalidatePath("/portal");
  return { error: null, success: `Data tersimpan dengan kode ${code}.` };
}

export async function addSampleDataAction(): Promise<ActionState> {
  const { email } = await requirePortalSession();
  await addSampleBatch(email);
  revalidatePath("/portal");
  return { error: null, success: "50 data contoh ditambahkan." };
}

const withdrawSchema = z.object({
  code: z.string().trim().toUpperCase().min(1, "Kode data wajib diisi.").max(40),
  officer: officerSchema,
});

export async function withdrawRecordingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requirePortalSession();
  const parsed = withdrawSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message, success: null };

  const { code, officer } = parsed.data;
  if (!(await withdrawRecording(code, officer))) return { error: `Kode ${code} tidak ditemukan.`, success: null };

  revalidatePath("/portal");
  return { error: null, success: `Data ${code} sudah dihapus.` };
}

const decisionSchema = z.object({
  proposalId: z.uuid(),
  officer: officerSchema,
  decision: z.enum(["approve", "reject"]),
  code: z.string().optional(),
});

export async function decideProposalAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requirePortalSession();
  const parsed = decisionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message, success: null };

  const { proposalId, officer, decision, code } = parsed.data;
  const approve = decision === "approve";
  if (approve && !verifyApprovalCode(code ?? "")) {
    return { error: "Kode verifikasi salah.", success: null };
  }

  let isSample: boolean;
  try {
    ({ isSample } = await decideProposal(proposalId, officer, approve));
  } catch (error) {
    return { error: (error as Error).message, success: null };
  }

  revalidatePath("/portal");
  if (!approve) return { error: null, success: "Usulan ditolak." };
  return {
    error: null,
    success: isSample ? "Usulan data contoh disetujui. Batas di Cek Gejala tidak berubah." : "Batas baru disetujui dan berlaku.",
  };
}

export async function signOutAction() {
  await signOut();
  redirect("/masuk");
}
