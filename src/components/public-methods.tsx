"use client";
import {useState} from "react";
import {Check,Copy,QrCode,Download} from "lucide-react";
import {ProviderIcon} from "@/components/providers";
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";

type Item={id:string;provider:string;label:string;country:string;alias:string;qrImage:string|null};

export function PublicMethods({items}:{items:Item[]}){
  const [copied,setCopied]=useState<string|null>(null);
  const [selected,setSelected]=useState<Item|null>(null);
  async function copy(m:Item){await navigator.clipboard.writeText(m.alias);setCopied(m.id);setTimeout(()=>setCopied(old=>old===m.id?null:old),1600)}
  function download(){if(!selected?.qrImage)return;const a=document.createElement("a");a.href=selected.qrImage;a.download="qr-pi-spi.png";a.click()}

  if(!items.length)return <div className="rounded-[18px] bg-[#faf3e8] px-5 py-9 text-center text-sm leading-6 text-[#857365]">Aucun moyen de paiement public pour le moment.</div>;

  return <div className="space-y-3">{items.map(m=><div key={m.id} className="rounded-[18px] border border-[#ecdeca] bg-[#fffdfa] p-4 transition hover:bg-white"><div className="flex items-center gap-3"><ProviderIcon name={m.provider}/><div className="min-w-0 flex-1"><strong className="block truncate text-[15px] text-[#2f2118]">{m.provider}</strong><span className="mt-1 block truncate text-xs text-[#8b7869]">{m.country}{m.label?` · ${m.label}`:""}</span></div>{m.qrImage&&<button onClick={()=>setSelected(m)} title="Voir le QR code" aria-label={`Voir le QR code ${m.provider}`} className="flex size-10 items-center justify-center rounded-xl bg-[#faf1df] text-[#9f7420] hover:bg-[#f4e7cb]"><QrCode size={19}/></button>}</div><div className="mt-3 flex items-center gap-2 rounded-xl bg-[#faf4eb] px-3 py-2.5"><span className="min-w-0 flex-1 break-all font-mono text-xs leading-6 text-[#5f3413]">{m.alias}</span><button title="Copier l’alias" aria-label="Copier l’alias" onClick={()=>void copy(m)} className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#855d33] shadow-sm">{copied===m.id?<Check size={16}/>:<Copy size={16}/>}</button></div></div>)}<Dialog open={!!selected} onOpenChange={open=>!open&&setSelected(null)}><DialogContent className="max-w-sm text-center"><DialogTitle className="text-xl font-bold">QR code {selected?.provider}</DialogTitle><DialogDescription className="mt-1 text-sm text-[#857365]">Vérifiez les informations du bénéficiaire avant tout paiement.</DialogDescription>{selected?.qrImage&&<img src={selected.qrImage} alt={`QR code ${selected.provider}`} className="mx-auto my-6 aspect-square w-64 rounded-xl border border-[#eadcc6] object-contain p-2"/>}<Button onClick={download} className="w-full"><Download size={17}/> Télécharger</Button></DialogContent></Dialog></div>;
}
