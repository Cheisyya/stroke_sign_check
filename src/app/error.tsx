"use client";

import { RotateCcw } from "lucide-react";
import { EmergencyCard } from "@/components/layout/emergency-card";
import { Button } from "@/components/ui/button";

export default function ErrorPage() {
  return (
    <div className="flex flex-1 soft-gradient">
      <div className="container-page my-auto py-20">
        <h1 className="text-title">Halaman gagal dimuat</h1>
        <p className="mt-3 text-lead">Coba muat ulang. Kalau ada tanda stroke, jangan menunggu halaman ini.</p>
        <EmergencyCard className="mt-6 max-w-xl" />
        <Button className="mt-8" onClick={() => window.location.reload()}>
          <RotateCcw />
          Muat ulang
        </Button>
      </div>
    </div>
  );
}
