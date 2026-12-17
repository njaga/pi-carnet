"use client";
import {useState,type FormEvent} from "react";
import Link from "next/link";
import {CheckCircle2,ArrowRight} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

type Mode="verify"|"reset"|"forgot"|"resend";
export function TokenForm({mode,token=""}:{mode:Mode;token?:string}){
  const [email,setEmail]=useState("");const [password,setPassword]=useState("");
  const [error,setError]=useState("");const [done,setDone]=useState(false);const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent){
    e.preventDefault();setError("");setBusy(true);
    try{
      const url=mode==="verify"?"/api/verify":mode==="forgot"?"/api/password-reset/request":mode==="resend"?"/api/verify/resend":"/api/password-reset/confirm";
      const body=mode==="verify"?{token}:mode==="forgot"||mode==="resend"?{email}:{token,password};
      const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Une erreur est survenue.");
      setDone(true);
    }catch(e){setError(e instanceof Error?e.message:"Une erreur est survenue.")}finally{setBusy(false)}
  }
  const titles={verify:"Confirmez votre adresse e-mail",reset:"Choisissez un nouveau mot de passe",forgot:"Retrouver votre compte",resend:"Renvoyer le lien de vérification"};
  const success={verify:"Votre adresse e-mail est vérifiée. Vous pouvez vous connecter.",reset:"Votre mot de passe a été modifié. Connectez-vous avec votre nouveau mot de passe.",forgot:"Si cette adresse correspond à un compte, un lien de réinitialisation va vous être envoyé.",resend:"Si ce compte n’est pas encore vérifié, un nouveau lien a été envoyé."};
  return <section className="card mt-12 p-7 sm:p-10">
    <h1 className="text-3xl font-bold tracking-[-.06em]">{titles[mode]}</h1>
    {done?<div className="mt-7 space-y-5"><CheckCircle2 size={34} className="text-[#a57a26]"/><p className="text-sm leading-7 text-[#7c6b5e]">{success[mode]}</p><Link href="/login" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#5f3413] px-5 text-sm font-bold text-white">Se connecter <ArrowRight size={17}/></Link></div>:
      <form onSubmit={e=>void submit(e)} className="mt-7 space-y-5">
        {(mode==="forgot"||mode==="resend")&&<div><label className="label" htmlFor="email">Adresse e-mail</label><Input id="email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></div>}
        {mode==="reset"&&<div><label className="label" htmlFor="password">Nouveau mot de passe</label><Input id="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={12} maxLength={128} autoComplete="new-password"/><p className="mt-2 text-xs text-[#8d7967]">12 caractères minimum</p></div>}
        {mode==="verify"&&<p className="text-sm leading-7 text-[#7c6b5e]">Confirmez l’adresse e-mail utilisée pour votre inscription. Le lien est valable 60 minutes.</p>}
        {!token&&mode!=="forgot"&&mode!=="resend"?<p className="text-sm text-red-700">Lien manquant ou invalide.</p>:<Button type="submit" disabled={busy} className="w-full">{busy?"Traitement…":mode==="verify"?"Vérifier mon e-mail":mode==="reset"?"Enregistrer mon mot de passe":"Envoyer le lien"}<ArrowRight size={17}/></Button>}
        {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </form>}
  </section>;
}
