import Link from "next/link";
import {cn} from "@/lib/utils";

type BrandProps={className?:string;small?:boolean;compactOnMobile?:boolean};

export function Brand({className,small=false,compactOnMobile=false}:BrandProps){
  return <Link href="/" aria-label="PI CARNET — Accueil" className={cn("inline-flex min-w-0 shrink-0 items-center gap-2.5 no-underline",className)}>
    <img src="/icon.svg?v=5" alt="" width={46} height={46} className={cn("block shrink-0",compactOnMobile?"size-10 sm:size-11":small?"size-10":"size-11 sm:size-12")}/>
    {!small&&<span className="flex min-w-0 flex-col justify-center leading-none">
      <span className={cn("whitespace-nowrap font-black tracking-[-.065em] text-[#512900]",compactOnMobile?"text-[19px] sm:text-[22px]":"text-[22px]")}>PI <span className="text-[#9b590b]">CARNET</span></span>
      <span className={cn("mt-1 whitespace-nowrap font-semibold uppercase tracking-[.17em] text-[#876333]",compactOnMobile?"text-[8.5px] sm:text-[9px]":"text-[9px]")}>Vos alias PI-SPI</span>
    </span>}
  </Link>
}
