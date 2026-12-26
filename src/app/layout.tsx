import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MotionProvider } from "@/components/motion/motion-provider";
import { PortalLock } from "@/components/portal/portal-lock";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "Stroke Sign Check · Kenali tanda stroke lebih cepat",
    template: "%s · Stroke Sign Check",
  },
  description:
    "Kenali tanda stroke lewat kamera dan pertanyaan singkat, cari IGD terdekat, dan pelajari cara mencegahnya.",
};

export const viewport: Viewport = {
  themeColor: "#127B81",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: gulir halus hanya untuk tautan dalam halaman, tidak saat pindah halaman.
    <html lang="id" data-scroll-behavior="smooth" className={`${poppins.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <PortalLock />
        <MotionProvider>
          <SiteHeader />
          <main className="flex flex-1 flex-col">{children}</main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
