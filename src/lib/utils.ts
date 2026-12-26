import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Ukuran huruf buatan sendiri didaftarkan supaya tidak dianggap warna teks. */
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["display", "title", "subtitle", "lead"], radius: ["panel"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numberFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function formatNumber(value: number) {
  return numberFormat.format(value);
}

const dateTimeFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

export function formatDateTime(iso: string) {
  return dateTimeFormat.format(new Date(iso));
}
