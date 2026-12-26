import { BookOpen, MapPin, MessageCircle, ScanFace } from "lucide-react";

/** Bagian halaman utama yang muncul di navigasi, urut dari atas ke bawah. */
export const SECTIONS = [
  { id: "cek", label: "Cek Gejala", icon: ScanFace },
  { id: "faskes", label: "Cari IGD", icon: MapPin },
  { id: "edukasi", label: "Edukasi", icon: BookOpen },
  { id: "tanya", label: "Tanya", icon: MessageCircle },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
