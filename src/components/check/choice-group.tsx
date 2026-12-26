import { OptionCard } from "@/components/ui/option-card";
import { cn } from "@/lib/utils";

type Option<T extends string> = { value: T; label: string };

type ChoiceGroupProps<T extends string> = {
  name: string;
  legend: string;
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  columns?: 2 | 3;
  /** Pertanyaan dan pilihan sejajar di layar lebar. */
  inline?: boolean;
};

const COLUMN_CLASS = { 2: "grid-cols-2", 3: "sm:grid-cols-3" };

/** Pilihan tunggal dengan bidang sentuh besar, nyaman dipakai di HP. */
export function ChoiceGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  columns = 2,
  inline = false,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset className={cn(inline && "md:grid md:grid-cols-[1fr_16rem] md:items-center md:gap-10")}>
      {/* float membuat legend ikut tata letak grid fieldset. */}
      <legend className={cn("mb-3 font-medium text-ink", inline && "float-left w-full leading-snug md:mb-0")}>
        {legend}
      </legend>
      <div className={cn("clear-both grid gap-2", COLUMN_CLASS[columns])}>
        {options.map((option) => (
          <OptionCard key={option.value} className="justify-center text-center font-medium">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </OptionCard>
        ))}
      </div>
    </fieldset>
  );
}
