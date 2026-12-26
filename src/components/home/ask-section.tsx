import Image from "next/image";
import { ChatPanel } from "@/components/chat/chat-panel";
import { SectionTitle } from "@/components/home/section-title";
import { PHOTOS } from "@/content/photos";

export function AskSection() {
  return (
    <section id="tanya" className="container-page pb-16 sm:pb-28">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div className="flex flex-col gap-10">
          <SectionTitle title="Masih ada pertanyaan?">
            Tanyakan apa saja tentang stroke, dengan mengetik atau berbicara. Setiap jawaban disertai sumbernya.
          </SectionTitle>
          <Image
            src={PHOTOS.sharedPhone.src}
            alt={PHOTOS.sharedPhone.alt}
            placeholder="blur"
            sizes="26rem"
            className="reveal min-h-0 flex-1 rounded-panel object-cover object-[60%_30%] max-lg:hidden"
          />
        </div>
        <div className="reveal flex h-[34rem] flex-col overflow-hidden surface shadow-xl shadow-brand-strong/10 sm:h-[38rem]">
          <ChatPanel />
        </div>
      </div>
    </section>
  );
}
