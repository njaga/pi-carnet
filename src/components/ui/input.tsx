import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({className,...props}:React.ComponentProps<"input">){
  return <input className={cn("h-11 w-full rounded-xl border border-[#e7d8c1] bg-white px-3.5 text-sm text-[#2f2118] placeholder:text-[#a09082] focus:border-[#d39d21] focus:outline-none focus:ring-4 focus:ring-[#d39d21]/10 disabled:opacity-50",className)} {...props}/>;
}

export function Textarea({className,...props}:React.ComponentProps<"textarea">){
  return <textarea className={cn("min-h-24 w-full resize-y rounded-xl border border-[#e7d8c1] bg-white px-3.5 py-3 text-sm text-[#2f2118] placeholder:text-[#a09082] focus:border-[#d39d21] focus:outline-none focus:ring-4 focus:ring-[#d39d21]/10",className)} {...props}/>;
}
