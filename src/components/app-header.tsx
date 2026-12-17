"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {signOut} from "next-auth/react";
import {Brand} from "./brand";
import {LayoutGrid,Settings2,LogOut,ExternalLink,Menu,X} from "lucide-react";
import {useState, type ReactNode} from "react";

export function AppHeader({slug}: {slug?:string}) {
  const path=usePathname();
  const [open,setOpen]=useState(false);
  const Item = ({href,label,icon,active,target}:{href:string;label:string;icon:ReactNode;active?:boolean;target?:string}) => (
    <Link href={href} target={target} onClick={()=>setOpen(false)} className={`nav-pill ${active?"nav-pill-active":""}`}>
      {icon}<span>{label}</span>
    </Link>
  );

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#ecdcc6] bg-[#fcfaf5]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[78px] max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-8">
          <Brand compactOnMobile className="min-w-0 flex-1"/>

          <div className="hidden items-center gap-2 sm:gap-3 md:flex">
            <Item href="/dashboard" label="Mes alias" active={path==="/dashboard"} icon={<LayoutGrid size={17}/>}/>
            <Item href="/settings" label="Profil public" active={path==="/settings"} icon={<Settings2 size={17}/>}/>
            {slug && <Item href={`/${slug}`} target="_blank" label="Voir ma page" icon={<ExternalLink size={16}/>}/>} 
            <button title="Se déconnecter" aria-label="Se déconnecter" onClick={()=>signOut({callbackUrl:"/"})} className="nav-pill"><LogOut size={18}/></button>
          </div>

          <button type="button" onClick={()=>setOpen(true)} className="inline-flex size-11 items-center justify-center rounded-2xl border border-[#eadbc5] bg-white text-[#5f3413] shadow-sm md:hidden" aria-label="Ouvrir le menu">
            <Menu size={19}/>
          </button>
        </div>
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
              <Item href="/dashboard" label="Mes alias" active={path==="/dashboard"} icon={<LayoutGrid size={17}/>}/>
              <Item href="/settings" label="Profil public" active={path==="/settings"} icon={<Settings2 size={17}/>}/>
              {slug && <Item href={`/${slug}`} target="_blank" label="Voir ma page" icon={<ExternalLink size={16}/>}/>} 
              <button onClick={()=>signOut({callbackUrl:"/"})} className="nav-pill justify-start text-[#9c5d57]"><LogOut size={18}/><span>Se déconnecter</span></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
