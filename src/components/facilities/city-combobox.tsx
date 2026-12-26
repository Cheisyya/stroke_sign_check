"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, ExternalLink, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { searchCities, type City } from "@/lib/geo/cities";
import { cn } from "@/lib/utils";

type CityComboboxProps = {
  value: City | null;
  onSelect: (city: City) => void;
  /** Tautan pencarian luar bila kota yang diketik tidak ada di daftar. */
  externalSearchUrl: (place: string) => string;
};

/** Satu kolom untuk mengetik nama kota atau memilihnya dari daftar. */
export function CityCombobox({ value, onSelect, externalSearchUrl }: CityComboboxProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  // null berarti pengguna sedang tidak mengetik, jadi kolom menampilkan kota terpilih.
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const matches = searchCities(query ?? "");

  const close = () => {
    setOpen(false);
    setQuery(null);
    setActiveIndex(0);
  };

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  const select = (city: City) => {
    onSelect(city);
    close();
  };

  const moveTo = (index: number) => {
    setActiveIndex(index);
    listRef.current?.children[index]?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return close();
    if (event.key === "Enter" && open && matches[activeIndex]) {
      event.preventDefault();
      return select(matches[activeIndex]);
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!open) return setOpen(true);
    if (matches.length === 0) return;
    const step = event.key === "ArrowDown" ? 1 : -1;
    moveTo((activeIndex + step + matches.length) % matches.length);
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) close();
      }}
    >
      <Search className="pointer-events-none absolute top-3.5 left-4 size-5 text-muted" />
      <Input
        role="combobox"
        aria-label="Ketik atau pilih kota"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[activeIndex] ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        placeholder="Ketik atau pilih kota"
        value={query ?? value?.name ?? ""}
        onFocus={(event) => {
          event.target.select();
          setOpen(true);
        }}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className="px-12"
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? "Tutup daftar kota" : "Buka daftar kota"}
        onClick={() => (open ? close() : setOpen(true))}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted hover:text-ink"
      >
        <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} />
      </button>

      <div
        hidden={!open}
        className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-ink/10"
      >
        <ul ref={listRef} id={listId} role="listbox" aria-label="Daftar kota" className="max-h-60 overflow-y-auto p-1.5">
          {matches.map((city, index) => (
            <li
              key={city.name}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={city.name === value?.name}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => select(city)}
              className={cn(
                "cursor-pointer rounded-xl px-3.5 py-2.5 text-[15px] text-ink",
                index === activeIndex && "bg-brand-soft",
                city.name === value?.name && "font-semibold text-brand-strong",
              )}
            >
              {city.name}
            </li>
          ))}
        </ul>
        {query && matches.length === 0 && (
          <div className="px-5 pt-2 pb-5 text-[15px]">
            <p>Kota ini belum ada di daftar.</p>
            <a
              href={externalSearchUrl(query)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 py-1 font-medium text-brand-strong"
            >
              Cari “{query}” di Google Maps
              <ExternalLink className="size-4" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
