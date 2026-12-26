import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@/components/ui/slot";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium",
    "transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45",
    "[&_svg]:size-[1.15em] [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand-strong text-white hover:bg-[color-mix(in_oklab,var(--color-brand-strong)_85%,black)]",
        secondary: "border border-ink/20 bg-white text-ink hover:border-ink",
        glass: "bg-white/60 text-ink backdrop-blur-md hover:bg-white",
        ghost: "text-body hover:bg-ink/5",
      },
      size: {
        sm: "h-10 px-4 text-sm",
        md: "h-12 px-6 text-[15px]",
        lg: "h-13 px-7 text-[15px] sm:h-14 sm:px-8 sm:text-base",
        icon: "size-12",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
