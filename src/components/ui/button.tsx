import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#d39d21]/20",
  {
    variants:{
      variant:{
        default:"bg-[#5f3413] text-white hover:bg-[#73431d] shadow-[0_10px_24px_rgba(95,52,19,.18)]",
        secondary:"bg-[#f6efe3] text-[#5f3413] hover:bg-[#f2e5d0]",
        outline:"border border-[#e7d8c1] bg-white text-[#3a2719] hover:bg-[#faf6ef]",
        ghost:"text-[#7c6b5e] hover:bg-[#f8f1e6]",
        danger:"bg-[#fff1ed] text-[#a33a30] hover:bg-[#ffe4dc]"
      },
      size:{default:"h-11 px-5",sm:"h-9 px-3",lg:"h-12 px-6",icon:"size-10 px-0"}
    },
    defaultVariants:{variant:"default",size:"default"}
  }
);
export function Button({className,variant,size,...props}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({variant,size,className}))} {...props}/>;
}
