"use client";
import {useState,type FormEvent} from "react";
import {Archive,BellRing,LockKeyhole,ShieldCheck,Trash2,UnlockKeyhole} from "lucide-react";
import {Dialog,DialogContent,DialogTitle,DialogDescription} from "@/components/ui/dialog";
import {createLock,verifyLock} from "@/lib/local-lock";
import {StyledSelect} from "@/components/pi-appearance";
type Props={guard:string|null;ready:boolean;count:number;busy:boolean;onGuard:(guard:string|null)=>void;onLock:()=>void;onWipe:()=>Promise<void>;onExport:()=>void;days:number;onDays:(days:number)=>void;push:boolean;onPush:(enabled:boolean)=>Promise<void>;pushAvailable:boolean};
export function LocalControls(p:Props){
  const [mode,setMode]=useState<"enable"|"disable"|"wipe"|null>(null),[error,setError]=useState(""),[working,setWorking]=useState(false),[confirm,setConfirm]=useState("");
  function open(next:typeof mode){setError("");setConfirm("");setMode(next);}
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(working)return;
    const data=new FormData(e.currentTarget),secret=String(data.get("secret")??"");
    setError("");setWorking(true);
    try{
      if(mode==="wipe"){if(confirm!=="SUPPRIMER")return;await p.onWipe();}
      else if(mode==="enable"){if(secret!==String(data.get("again")??""))throw Error("Les deux saisies ne correspondent pas.");p.onGuard(await createLock(secret));}
      else if(mode==="disable"){if(!p.guard||!await verifyLock(secret,p.guard))throw Error("Mot de passe incorrect.");p.onGuard(null);}
      open(null);
    }catch(e){setError(e instanceof Error?e.message:"L’action n’a pas abouti.");}
    finally{setWorking(false);}
  }
  return <>
    <section className="pl-card pl-setting"><span className="pl-setting-icon"><ShieldCheck size={22}/></span><div><h2>Verrouillage de l’app</h2><p>{p.guard?"Actif au redémarrage et après 3 minutes d’inactivité.":"Protégez l’accès au carnet avec un mot de passe."}</p><div className="pl-actions">
      {p.guard&&<button type="button" onClick={p.onLock} disabled={p.busy}><LockKeyhole size={17}/> Verrouiller maintenant</button>}
      <button type="button" className="pl-outline" disabled={!p.ready||p.busy} onClick={()=>open(p.guard?"disable":"enable")}>{p.guard?"Désactiver":"Configurer le verrouillage"}</button>
    </div></div></section>
    <section className="pl-card pl-setting"><span className="pl-setting-icon"><BellRing size={22}/></span><div><h2>Rappel d’export</h2><p>Choisissez quand PI CARNET doit vous rappeler de sauvegarder vos codes.</p>
      <StyledSelect className="pl-picker-frequency" label="Fréquence" value={String(p.days)} options={[{value:"0",label:"Aucun rappel"},{value:"7",label:"Chaque semaine"},{value:"14",label:"Toutes les 2 semaines"},{value:"30",label:"Tous les 30 jours"}]} onChange={value=>p.onDays(Number(value))}/>
      {(p.days>0||p.push)&&<><div className="pl-actions"><button type="button" className="pl-outline" disabled={(!p.push&&!p.pushAvailable)||working} onClick={async()=>{setError("");setWorking(true);try{await p.onPush(!p.push);}catch(e){setError(e instanceof Error?e.message:"Notification indisponible.");}finally{setWorking(false);}}}>{p.push?"Désactiver les notifications":"Activer les notifications push"}</button></div><p>{p.push?"Les rappels peuvent arriver même quand l’app est fermée.":p.pushAvailable?"Sans autorisation, le rappel s’affiche à l’ouverture de l’app.":"Le rappel s’affiche dans l’app. Les notifications push nécessitent une application installée et un navigateur compatible."}</p></>}
      {!mode&&error&&<p role="alert" className="pl-alert">{error}</p>}
    </div></section>
    <section className="pl-card pl-setting pl-danger-zone"><span className="pl-setting-icon"><Trash2 size={21}/></span><div><h2>Tout supprimer</h2><p>Efface tous les codes et contacts de cet appareil. Vos fichiers de sauvegarde sont conservés.</p><div className="pl-actions"><button type="button" className="pl-outline pl-delete-all" disabled={!p.ready||!p.count||p.busy} onClick={()=>open("wipe")}>Tout supprimer</button></div></div></section>
    <Dialog open={!!mode} onOpenChange={value=>{if(!value&&!working)open(null);}}><DialogContent className="pl-dialog">
      <DialogTitle>{mode==="wipe"?"Tout supprimer ?":mode==="disable"?"Désactiver le verrouillage":"Configurer le verrouillage"}</DialogTitle>
      <DialogDescription>{mode==="wipe"?"Cette action est irréversible sans sauvegarde. Tapez SUPPRIMER pour confirmer.":mode==="disable"?"Saisissez votre mot de passe actuel.":"Ce mot de passe verrouille l’interface. Il ne chiffre pas le stockage du navigateur et ne peut pas être récupéré."}</DialogDescription>
      {mode==="wipe"&&<button type="button" className="pl-outline" disabled={working} onClick={()=>{open(null);p.onExport();}}><Archive size={17}/> Faire une sauvegarde d’abord</button>}
      {error&&<p role="alert" className="pl-alert">{error}</p>}
      <form className="pl-form" onSubmit={submit}>
        {mode==="wipe"?<label>Confirmation<input required value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="off" spellCheck={false}/></label>:<><label>Mot de passe<input name="secret" type="password" autoComplete={mode==="enable"?"new-password":"current-password"} required minLength={8} maxLength={128}/></label>{mode==="enable"&&<label>Confirmer le mot de passe<input name="again" type="password" autoComplete="new-password" required minLength={8} maxLength={128}/></label>}</>}
        <button type="submit" className={mode==="wipe"?"pl-danger":undefined} disabled={working||(mode==="wipe"&&confirm!=="SUPPRIMER")}>{mode==="wipe"?"Effacer tous les codes":mode==="disable"?"Désactiver":"Activer le verrouillage"}</button>
      </form>
    </DialogContent></Dialog>
  </>;
}
export function Gate({verifier,onOpen}:{verifier:string;onOpen:()=>Promise<void>}){
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  async function unlock(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(busy)return;
    const form=e.currentTarget;const secret=String(new FormData(form).get("secret")??"");
    setBusy(true);setError("");
    try{if(!await verifyLock(secret,verifier)){await new Promise(r=>setTimeout(r,750));form.reset();throw Error("Mot de passe incorrect.");}await onOpen();}
    catch(e){setError(e instanceof Error?e.message:"Impossible d’ouvrir le carnet.");}finally{setBusy(false);}
  }
  return <main className="pl-app pl-gate"><section className="pl-card pl-gate-card"><img className="pl-gate-logo" src="/icon.svg?v=5" width={44} height={44} alt=""/><span className="pl-setting-icon"><LockKeyhole size={26}/></span><h1>PI CARNET est verrouillé</h1><p>Déverrouillez votre carnet sur cet appareil.</p>{error&&<p role="alert" className="pl-alert">{error}</p>}<form className="pl-form" onSubmit={unlock}><label>Mot de passe<input name="secret" type="password" required maxLength={128} autoComplete="current-password"/></label><div className="pl-actions"><button type="submit" disabled={busy}><UnlockKeyhole size={17}/> Déverrouiller</button></div></form></section></main>;
}
