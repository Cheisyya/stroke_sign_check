import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-1 soft-gradient">
      <div className="container-page my-auto py-20">
        <h1 className="text-title">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-lead">Alamat ini tidak ada atau sudah dipindahkan.</p>
        <Button asChild className="mt-8">
          <Link href="/">
            <ArrowLeft />
            Kembali ke beranda
          </Link>
        </Button>
      </div>
    </div>
  );
}
