"use client";
import {useState,type FormEvent} from "react";
import {signOut} from "next-auth/react";
import {Download,Trash2,AlertTriangle} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

export function AccountTools(){
  const [confirmOpen,setConfirmOpen]=useState(false);
  const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function removeAccount(e:FormEvent){
    e.preventDefault();setBusy(true);setError("");
    try{
      const response=await fetch("/api/account",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
      const json=await response.json();if(!response.ok)throw new Error(json.error||"Impossible de supprimer le compte.");
      await signOut({callbackUrl:"/"});
    }catch(e){setError(e instanceof Error?e.message:"Erreur de suppression.")}finally{setBusy(false)}
  }
  return <div className="mt-9 grid gap-5 lg:grid-cols-2">
    <section className="card p-6 sm:p-7"><h2 className="text-lg font-bold">Mes données</h2><p className="mt-2 text-sm leading-6 text-[#7c6b5e]">Exportez votre profil et vos alias dans un fichier JSON. Les QR codes que vous avez importés sont inclus.</p><a href="/api/account/export" className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#e7d8c1] bg-white px-5 text-sm font-semibold text-[#5f3413] hover:bg-[#faf6ef]"><Download size={17}/> Télécharger mes données</a></section>
    <section className="card p-6 sm:p-7"><h2 className="text-lg font-bold">Supprimer mon compte</h2><p className="mt-2 text-sm leading-6 text-[#7c6b5e]">Cette opération efface définitivement votre compte, vos alias et leurs QR codes enregistrés.</p>
      {!confirmOpen?<Button variant="danger" className="mt-5" onClick={()=>setConfirmOpen(true)}><Trash2 size={16}/> Supprimer mon compte</Button>:<form onSubmit={e=>void removeAccount(e)} className="mt-5 space-y-3 rounded-xl border border-red-200 bg-red-50 p-4"><div className="flex gap-2 text-sm font-semibold text-red-700"><AlertTriangle size={18}/> Suppression irréversible</div><label htmlFor="delete-password" className="block text-xs font-semibold text-red-800">Confirmez votre mot de passe</label><Input id="delete-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p role="alert" className="text-xs text-red-800">{error}</p>}<div className="flex flex-wrap gap-2"><Button type="submit" disabled={busy} variant="danger">{busy?"Suppression…":"Confirmer la suppression"}</Button><Button variant="outline" type="button" onClick={()=>{setConfirmOpen(false);setPassword("");setError("")}}>Annuler</Button></div></form>}
    </section>
  </div>;
}
