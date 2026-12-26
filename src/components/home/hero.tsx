import Link from "next/link";
import { SmileDemo } from "@/components/home/smile-demo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Bercak warna yang bergerak pelan di belakang hero. */
function Aurora() {
  const blob = "absolute rounded-full animate-drift";
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 overflow-hidden mask-[linear-gradient(black_55%,transparent)]"
    >
      <div
        className={cn(
          blob,
          "-top-[30%] -left-[15%] h-[75rem] w-[75rem] bg-[radial-gradient(closest-side,--alpha(var(--color-brand)/45%),transparent)]",
        )}
      />
      <div
        className={cn(
          blob,
          "-top-[35%] right-[-20%] h-[65rem] w-[65rem] bg-[radial-gradient(closest-side,--alpha(var(--color-lime)/50%),transparent)] [animation-direction:alternate-reverse] [animation-duration:20s]",
        )}
      />
      <div
        className={cn(
          blob,
          "top-[15%] left-[25%] h-[55rem] w-[55rem] bg-[radial-gradient(closest-side,--alpha(var(--color-brand-strong)/35%),transparent)] [animation-duration:24s]",
        )}
      />
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative isolate -mt-(--header-height) pt-(--header-height)">
      <Aurora />
      <div className="container-page grid items-center gap-10 pt-10 pb-16 sm:pt-16 lg:min-h-[calc(100svh-var(--header-height))] lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-10">
        <div>
          <h1 className="animate-rise text-display">Kenali tanda stroke sebelum terlambat</h1>
          <p className="mt-4 max-w-md animate-rise text-lead [animation-delay:120ms] sm:mt-6">
            Cek senyum, lengan, dan cara bicara lewat kamera HP atau laptop. Selesai dalam sekitar 3 menit.
          </p>
          <div className="mt-7 flex animate-rise flex-wrap gap-3 [animation-delay:240ms] sm:mt-9">
            <Button asChild size="lg">
              <Link href="/cek">Mulai cek</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link href="/#faskes">Cari IGD</Link>
            </Button>
          </div>
        </div>
        <SmileDemo className="aspect-square w-full animate-rise [animation-delay:200ms] sm:aspect-[4/3] lg:aspect-[4/5] lg:h-[min(38rem,calc(100svh-8rem))] lg:w-auto lg:justify-self-end" />
      </div>
    </section>
  );
}
