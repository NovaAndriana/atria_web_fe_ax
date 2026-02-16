import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "cursor-pointer outline-none ring-none focus:ring-none focus:outline-none relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-all disabled:opacity-50 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        blank: "",
        default: "bg-white text-black/90 hover:bg-neutral-50",
        default_black: "bg-gray-950 text-white hover:bg-gray-950/90",
        default_fade: "bg-gray-100 text-gray-950 hover:bg-gray-200",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20",
        outline:
          "border bg-background hover:bg-accent hover:text-accent-foreground",
        outline_black:
          "border border-gray-950 text-gray-950 hover:bg-gray-950/5",
        secondary: "bg-neutral-900 text-white hover:bg-neutral-800",
        tertiary:
          "bg-white text-neutral-900 border border-neutral-900/20 hover:bg-white/90",
        ghost: "hover:bg-black/5 hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        ghost_2: "hover:opacity-80",
        ghost_3: "bg-sunshine-50 hover:opacity-80 text-sunshine-800",
        ghost_danger: "text-red-400 hover:text-red-500 hover:bg-red-50",
        outline_red: "border border-red-500 text-red-500 hover:bg-red-50",
        default_2: "bg-sunshine-500 hover:bg-sunshine-500/90",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-sm gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-sm px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  // isLoading = false,
  // loadingClassName,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
    loadingClassName?: string;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
