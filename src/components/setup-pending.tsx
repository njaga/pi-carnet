import Link from "next/link";
import {DatabaseZap,ArrowLeft} from "lucide-react";

export function SetupPending(){
  return <div className="card mt-14 p-8 sm:p-10"><div className="mb-7 flex size-14 items-center justify-center rounded-2xl bg-[#f9f2e6] text-[#b07a1e]"><DatabaseZap size={25}/></div><h1 className="text-3xl font-bold tracking-[-.06em]">Configuration finale en cours.</h1><p className="mt-4 text-sm leading-7 text-[#7c6b5e]">L’interface est prête. Il reste à connecter la base SQLite distante pour activer l’inscription, la connexion et l’enregistrement des alias.</p><Link href="/" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#5f3413] px-5 py-3 text-sm font-semibold text-white"><ArrowLeft size={16}/> Retour à l’accueil</Link></div>
}
