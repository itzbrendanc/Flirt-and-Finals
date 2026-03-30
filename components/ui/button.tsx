"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-full text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-r from-accent via-glow to-electric px-5 py-3 text-slate-950 shadow-neon hover:scale-[1.01]",
        secondary:
          "glass-panel border border-white/10 px-5 py-3 text-white hover:border-accent/50 hover:bg-white/10",
        ghost: "px-4 py-2 text-white/80 hover:bg-white/10 hover:text-white",
        danger: "bg-rose-500 px-5 py-3 text-white hover:bg-rose-400"
      }
    },
    defaultVariants: {
      variant: "primary"
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, className }))} {...props} />;
}
