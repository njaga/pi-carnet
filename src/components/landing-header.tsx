"use client";

import Link from "next/link";
import {useState} from "react";
import {ArrowRight,Menu,X} from "lucide-react";
import {Brand} from "@/components/brand";

export function LandingHeader({isAuthenticated, registrationOpen}:{isAuthenticated:boolean; registrationOpen:boolean}) {
  const primaryHref = isAuthenticated ? "/dashboard" : registrationOpen ? "/register" : "/#apercu";
  const primaryLabel = isAuthenticated ? "Mes alias" : registrationOpen ? "Créer un compte" : "Découvrir";
  const secondaryHref = isAuthenticated ? "/dashboard" : "/login";
  const secondaryLabel = isAuthenticated ? "Mon espace" : "Connexion";
  const [open,setOpen]=useState(false);

  return (
    <>
      <header className="relative z-20 mx-auto flex h-[72px] max-w-[1160px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Brand compactOnMobile className="max-w-[190px] sm:max-w-none"/>

        <nav className="hidden items-center gap-3 md:flex">
          <Link href={secondaryHref} className="rounded-xl px-3 py-2 text-sm font-semibold text-[#7c6b5e] transition hover:bg-white/70 hover:text-[#5f3413]">{secondaryLabel}</Link>
          <Link href={primaryHref} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#512900] px-5 text-sm font-semibold text-white transition hover:bg-[#683709]">{primaryLabel}<ArrowRight size={16}/></Link>
        </nav>

        <button
          type="button"
          onClick={()=>setOpen(true)}
          className="inline-flex size-11 items-center justify-center rounded-2xl border border-[#eadbc5] bg-white/85 text-[#5f3413] shadow-sm md:hidden"
          aria-label="Ouvrir le menu" aria-expanded={open}
        >
          <Menu size={20}/>
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 bg-[#2f2118]/35 backdrop-blur-[2px] md:hidden" onClick={()=>setOpen(false)}>
          <div className="absolute inset-x-3 top-3 rounded-[28px] border border-[#eadbc5] bg-[#fffdfa] p-4 shadow-[0_24px_48px_rgba(47,33,24,.18)]" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b border-[#f0e3d0] pb-4">
              <Brand compactOnMobile />
              <button type="button" onClick={()=>setOpen(false)} className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#f8f0e3] text-[#6a4321]" aria-label="Fermer le menu">
                <X size={18}/>
              </button>
            </div>

            <div className="mt-4 grid gap-2">
              <Link href={secondaryHref} onClick={()=>setOpen(false)} className="rounded-2xl border border-[#f0e3d0] px-4 py-3.5 text-sm font-semibold text-[#5f3413]">
                {secondaryLabel}
              </Link>
              <Link href={primaryHref} onClick={()=>setOpen(false)} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#512900] px-4 py-4 text-sm font-semibold text-white">
                {primaryLabel}
                <ArrowRight size={17}/>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
