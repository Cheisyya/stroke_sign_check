import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const noticeVariants = cva(
  "flex gap-3 rounded-2xl p-4 text-[15px] leading-relaxed [&>svg]:mt-0.5 [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        info: "bg-brand-soft text-brand-strong",
        caution: "bg-lime/25 text-ink",
        neutral: "border border-line bg-white text-body [&>svg]:text-brand",
      },
    },
    defaultVariants: { tone: "info" },
  },
);

type NoticeProps = React.ComponentProps<"div"> & VariantProps<typeof noticeVariants>;

export function Notice({ className, tone, ...props }: NoticeProps) {
  return <div role="note" className={cn(noticeVariants({ tone }), className)} {...props} />;
}
