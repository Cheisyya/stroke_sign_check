import angkatLengan from "@/assets/photos/angkat-lengan.jpg";
import berbincang from "@/assets/photos/berbincang.jpg";
import cekTensi from "@/assets/photos/cek-tensi.jpg";
import genggamTangan from "@/assets/photos/genggam-tangan.jpg";
import ibuAnakHp from "@/assets/photos/ibu-anak-hp.jpg";
import keluarga from "@/assets/photos/keluarga.jpg";
import konsultasi from "@/assets/photos/konsultasi.jpg";
import pindaiOtak from "@/assets/photos/pindai-otak.jpg";
import senam from "@/assets/photos/senam.jpg";
import senyumLansia from "@/assets/photos/senyum-lansia.jpg";
import wajahDiam from "@/assets/photos/wajah-diam.jpg";
import wajahSenyum from "@/assets/photos/wajah-senyum.jpg";

/**
 * Semua foto adalah ilustrasi; orang di dalamnya bukan pasien. Sumber dan
 * lisensi tiap foto dicatat di README.
 */
export const PHOTOS = {
  neutralFace: { src: wajahDiam, alt: "Pria menatap kamera dengan wajah diam" },
  smilingFace: { src: wajahSenyum, alt: "Pria yang sama tersenyum memperlihatkan gigi" },
  elderSmile: { src: senyumLansia, alt: "Perempuan lanjut usia tersenyum lebar menghadap kamera" },
  raisedArms: { src: angkatLengan, alt: "Perempuan lanjut usia mengangkat kedua lengan" },
  conversation: { src: berbincang, alt: "Pasangan lanjut usia berbincang sambil tertawa" },
  holdingHands: { src: genggamTangan, alt: "Dua orang saling menggenggam tangan" },
  family: { src: keluarga, alt: "Perempuan muda bersandar di bahu neneknya" },
  sharedPhone: { src: ibuAnakHp, alt: "Dua perempuan berhijab melihat layar ponsel bersama" },
  brainScan: { src: pindaiOtak, alt: "Lembar hasil pemindaian otak" },
  bloodPressure: { src: cekTensi, alt: "Petugas mengukur tekanan darah warga di pemeriksaan kesehatan" },
  consultation: { src: konsultasi, alt: "Petugas kesehatan berhijab mencatat sambil mengukur tekanan darah" },
  exercise: { src: senam, alt: "Sekelompok perempuan senam bersama di taman" },
} as const;
