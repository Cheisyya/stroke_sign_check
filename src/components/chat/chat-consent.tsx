"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, OptionCard } from "@/components/ui/option-card";

const NOTICES = [
  "Pertanyaan Anda, baik teks maupun suara, dikirim ke Gemini milik Google untuk dijawab.",
  "Google dapat meninjau isi percakapan dan memakainya untuk mengembangkan produk.",
  "Jangan menyebut nama, NIK, alamat, atau data pribadi lain.",
  "Jawaban hanya untuk edukasi, bukan nasihat medis atau diagnosis.",
];

export function ChatConsent({ onAccept }: { onAccept: () => void }) {
  const [isAdult, setIsAdult] = useState(false);

  return (
    <div className="my-auto max-h-full overflow-y-auto p-5 sm:p-10">
      <h3 className="text-subtitle">Sebelum mulai</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-brand">
        {NOTICES.map((notice) => (
          <li key={notice} className="leading-relaxed">
            {notice}
          </li>
        ))}
      </ul>

      <OptionCard className="mt-6">
        <Checkbox checked={isAdult} onChange={(event) => setIsAdult(event.target.checked)} />
        Saya berusia 18 tahun ke atas dan setuju.
      </OptionCard>

      <Button className="mt-4 w-full sm:w-auto" disabled={!isAdult} onClick={onAccept}>
        Mulai bertanya
      </Button>
    </div>
  );
}
