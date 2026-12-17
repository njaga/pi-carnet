"use client";

import { legacyOrigin, primaryOrigin, legacyRecovery, newRecovery, projectGithub } from "@/lib/site-origin";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Archive, ArrowDownToLine, ArrowUpFromLine, BookUser, Camera, Check, BellRing, ShieldCheck, CircleHelp, Copy, Edit3, Github, ImagePlus, LockKeyhole, Plus, Search, Settings2, Share2, Star, Trash2, Wallet, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { LocalScanner, readQrFile } from "@/components/local-scanner";
import { MAX_BACKUP_BYTES, MAX_CODES, decryptBackup, deleteCode, clearCodes, encryptBackup, listCodes, mergeCodes, saveCode, type LocalCode } from "@/lib/local-vault";

import { Gate, LocalControls } from "@/components/local-controls";
import { LOCK_KEY, REMINDER_KEY, EXPORT_KEY, START_KEY, IDLE_MS, reminderDue } from "@/lib/local-lock";
import { updateReminder, removeReminder, subscribeReminder, PUSH_TOKEN } from "@/lib/local-push";
import { CodeFields, Flag, InstitutionIcon, StyledSelect, ThemeControls, THEME_KEY, countryName, isTheme, type Theme } from "@/components/pi-appearance";
import {useCarnetMotion,useCarnetDialogMotion} from "@/components/pi-motion";
type View = "own" | "contact" | "settings";
type Mode = "choose" | "scan" | "edit" | null;
type Entry = Pick<LocalCode, "kind" | "label" | "provider" | "alias" | "qr" | "country" | "tag" | "providerId" | "favorite">;
const empty = (kind: LocalCode["kind"]): Entry => ({ kind, label:"",provider:"",alias:"",qr:null,country:"",tag:"",providerId:"",favorite:false });

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function registerOffline() {
  if (!("serviceWorker" in navigator)) return;
  async function warm() {
    try {
      await navigator.serviceWorker.register("/local-shell-sw.js", { scope: "/" });
      const ready = await navigator.serviceWorker.ready;
      const linked = [...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>("script[src],link[href]")].map(node => node instanceof HTMLScriptElement ? node.src : node.href);
      const visited = performance.getEntriesByType("resource").map(node => node.name);
      const assets = [...new Set([...linked, ...visited])].filter(value => {
        const url = new URL(value, location.href);
        return url.origin === location.origin && url.pathname.startsWith("/_next/static/");
      });
      ready.active?.postMessage({ type: "WARM_LOCAL_SHELL", assets });
    } catch { /* The online app and local storage work without a service worker. */ }
  }
  if (document.readyState === "complete") void warm();
  else window.addEventListener("load", warm, { once: true });
}

function QrGlyph({size=18}:{size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="pl-qr-glyph">
    <path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round"/>
    <path d="M7.5 7.5h3v3h-3zm6 0h3v3h-3zm-6 6h3v3h-3z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
    <path d="M13.5 13.5h3v3h-3z" fill="currentColor" opacity=".64"/>
  </svg>;
}

function QrCardMark() {
  return <svg className="pl-qr-card-mark" width="88" height="70" viewBox="0 0 88 70" fill="none" aria-hidden="true">
    <rect x="11" y="8" width="65" height="53" rx="14" transform="rotate(-8 43.5 34.5)" fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeOpacity=".35" strokeDasharray="2.75 3.5"/>
    <g transform="rotate(8 44 34)">
      <rect x="17" y="15" width="55" height="39" rx="10" fill="#f2c25e"/>
      <rect x="17.5" y="15.5" width="54" height="38" rx="9.5" stroke="#ffedbc"/>
      <rect x="24" y="22" width="24" height="24" rx="5" fill="#ffebbc"/>
      <path d="M29 27h5v5h-5zm9 0h5v5h-5zm-9 9h5v5h-5z" fill="#523418"/>
      <path d="M38 36h2v2h-2zm3 3h2v2h-2z" fill="#82602f"/>
      <path d="M53 28h12m-12 6h9m-9 6h7" stroke="#62401c" strokeWidth="2" strokeLinecap="round"/>
    </g>
  </svg>;
}

export function LocalCarnet() {
  const [origin,setOrigin]=useState("");
  const onLegacy=origin===legacyOrigin, onNew=origin===primaryOrigin;
  const [theme,setTheme]=useState<Theme>("system");
  function chooseTheme(t:Theme){setTheme(t);localStorage.setItem(THEME_KEY,t);}
  useEffect(()=>{
    const apply=()=>{if(theme==="system")delete document.documentElement.dataset.plTheme;else document.documentElement.dataset.plTheme=theme;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme==="dark"||(theme==="system"&&matchMedia("(prefers-color-scheme:dark)").matches)?"#171412":"#fbf7ef");};
    const preference=matchMedia("(prefers-color-scheme:dark)");apply();preference.addEventListener("change",apply);
    return()=>preference.removeEventListener("change",apply);
  },[theme]);
  const [view, setView] = useState<View>("own");
  const [codes, setCodes] = useState<LocalCode[]>([]);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>(null);
  const [draft, setDraft] = useState<Entry>(empty("own"));
  const [editing, setEditing] = useState<LocalCode | null>(null);
  const [qrOpen, setQrOpen] = useState<LocalCode | null>(null);
  const [deleting, setDeleting] = useState<LocalCode | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState(false);
  const [busy, setBusy] = useState(false);
  const [backup, setBackup] = useState<"export" | "import" | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);
  const restoreInput = useRef<HTMLInputElement>(null);
  const locked = useRef(false);
  const access = useRef(false);
  const [guard,setGuard] = useState<string|null>(null);
  const [gate,setGate] = useState(true);
  const [days,setDays] = useState(0);
  const [lastExport,setLastExport] = useState(0); const [now,setNow]=useState(0);
  const [push,setPush] = useState(false);
  const [pushAvailable,setPushAvailable] = useState(false);
  const channel = useRef<BroadcastChannel|null>(null);
  const activity = useRef(0);
  const lockNow = useCallback(() => {
    access.current=false;
    setGate(true);setCodes([]);setEditing(null);setQrOpen(null);setDeleting(null);setMode(null);
    setBackup(null);setDraft(empty("own"));setPassword("");setFile(null);setQuery("");setNotice("");setError("");
  }, []);
  const enter = useCallback(async () => {
    const data=await listCodes();
    setCodes(data);setReady(true);activity.current=Date.now();access.current=true;setGate(false);
  },[]);
  function persistGuard(next:string|null){
    if(next)localStorage.setItem(LOCK_KEY,next);else localStorage.removeItem(LOCK_KEY);
    setGuard(next);activity.current=Date.now();
  }
  function sendLock(){lockNow();channel.current?.postMessage("lock");}
  async function wipe(){
    if(locked.current||!access.current)throw Error("Terminez l’action en cours avant de réessayer.");
    locked.current=true;setBusy(true);
    try{await clearCodes();setCodes([]);setDraft(empty("own"));setQuery("");setFavorites(false);setNotice("Tous les codes et contacts ont été effacés.");localStorage.setItem("pi-links-vault-revision",crypto.randomUUID());channel.current?.postMessage("wipe");}
    finally{locked.current=false;setBusy(false);}
  }
  function chooseDays(next:number){
    setDays(next);localStorage.setItem(REMINDER_KEY,String(next));
    if(!push)return;
    if(!next){void removeReminder().then(()=>setPush(false)).catch(()=>setError("Notifications non désactivées. Réessayez dans les réglages."));}
    else void updateReminder(next).catch(()=>setError("Fréquence des notifications non mise à jour. Réessayez en ligne."));
  }
  async function configurePush(enable:boolean){
    if(enable) await subscribeReminder(days);
    else await removeReminder();
    setPush(enable);
  }

  const refresh = useCallback(async () => { const data=await listCodes();if(access.current)setCodes(data); }, []);

  useEffect(() => {
    registerOffline(); setNow(Date.now()); const tick=window.setInterval(()=>setNow(Date.now()),60000);
    setOrigin(location.origin);
    if (new URL(location.href).searchParams.get("vue") === "reglages") setView("settings");
    try{
      const saved=localStorage.getItem(LOCK_KEY);const t=localStorage.getItem(THEME_KEY);if(isTheme(t))setTheme(t);
      setGuard(saved);
      const start=localStorage.getItem(START_KEY)||String(Date.now());
      localStorage.setItem(START_KEY,start);
      setLastExport(Number(localStorage.getItem(EXPORT_KEY)||start));
      setDays(Number(localStorage.getItem(REMINDER_KEY)||0));
      setPush(!!localStorage.getItem(PUSH_TOKEN));
      if(!saved){setGate(false);void enter().catch(()=>setError("Stockage local indisponible."));}
    }catch{setGate(false);setError("Stockage local indisponible.");}
    const installed=window.matchMedia("(display-mode: standalone)").matches||(navigator as Navigator & {standalone?:boolean}).standalone===true;
    if(installed&&"PushManager" in window&&"Notification" in window){
      void fetch("/api/export-reminder",{cache:"no-store"}).then(r=>r.json()).then(v=>setPushAvailable(!!v.key)).catch(()=>{});
    }
    const sync=(e:StorageEvent)=>{
      if(e.key===THEME_KEY)setTheme(isTheme(e.newValue)?e.newValue:"system"); if(e.key===LOCK_KEY){setGuard(e.newValue);if(e.newValue)lockNow();else void enter().catch(()=>setError("Stockage local indisponible."));}
      if(e.key===EXPORT_KEY&&e.newValue)setLastExport(Number(e.newValue));
      if(e.key===REMINDER_KEY)setDays(Number(e.newValue||0));
      if(e.key===PUSH_TOKEN)setPush(!!e.newValue);
      if(e.key==="pi-links-vault-revision")void refresh().catch(()=>{});
    };
    window.addEventListener("storage",sync);
    if("BroadcastChannel" in window){
      channel.current=new BroadcastChannel("pi-links-vault-events");
      channel.current.onmessage=e=>{
        if(e.data==="lock"&&localStorage.getItem(LOCK_KEY))lockNow();
        if(e.data==="wipe"){setDraft(empty("own"));setEditing(null);setDeleting(null);setQrOpen(null);setMode(null);void refresh().catch(()=>{});}
      };
    }
    return()=>{window.clearInterval(tick);window.removeEventListener("storage",sync);channel.current?.close();channel.current=null;};
  }, [enter,lockNow,refresh]);

  useEffect(()=>{
    if(!guard||gate)return;
    activity.current=Date.now();
    const reset=()=>{if(Date.now()-activity.current>=IDLE_MS)lockNow();else activity.current=Date.now();};
    const check=()=>{if(Date.now()-activity.current>=IDLE_MS)lockNow();};
    const interval=window.setInterval(check,1000);
    window.addEventListener("pointerdown",reset);
    window.addEventListener("keydown",reset);
    document.addEventListener("visibilitychange",check);
    return()=>{window.clearInterval(interval);window.removeEventListener("pointerdown",reset);window.removeEventListener("keydown",reset);document.removeEventListener("visibilitychange",check);};
  },[guard,gate,lockNow]);

  async function task(fn: () => Promise<void>) {
    if (locked.current || !access.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : "L’action n’a pas abouti. Réessayez."); }
    finally { setBusy(false); locked.current = false; }
  }

  function navigate(target: View) {
    setView(target);
    setQuery("");
    setFavorites(false);
    setNotice("");
    setError("");
  }

  function add(action: "choose" | "scan" | "edit" | "image" = "choose") {
    if (!ready || busy) return;
    setEditing(null);
    setDraft(empty(view === "contact" ? "contact" : "own"));
    setError("");
    setNotice("");
    if (action === "image") imageInput.current?.click();
    else setMode(action);
  }

  const scanned = useCallback(({ qr }: { qr: string; content: string }) => {
    setDraft(value => ({ ...value, qr }));
    setError("");
    setMode("edit");
  }, []);

  function edit(code: LocalCode) {
    setEditing(code);
    setDraft({kind:code.kind,label:code.label,provider:code.provider,alias:code.alias,qr:code.qr,country:code.country,tag:code.tag,providerId:code.providerId,favorite:code.favorite});
    setError("");
    setMode("edit");
  }

  function save(event: FormEvent) {
    event.preventDefault();
    void task(async () => {
      if (!editing && codes.length >= MAX_CODES) throw new Error("Le carnet est plein. Libérez une place avant d’ajouter un code.");
      if (!draft.alias.trim() && !draft.qr) throw new Error("Saisissez un alias ou ajoutez un QR.");
      const code: LocalCode = {
        ...draft,
        label: draft.label.trim(), provider: draft.provider.trim(), alias: draft.alias.trim(),
        id: editing?.id || crypto.randomUUID(), favorite: draft.favorite, updatedAt: Date.now(),
      };
      if (!access.current) return; await saveCode(code);
      await refresh();
      setMode(null);
      setView(code.kind);
      setQuery("");
      setFavorites(false);
      setNotice(editing ? "Code modifié." : "Code enregistré sur cet appareil.");
      if (!editing) void navigator.storage?.persist?.().catch(() => {});
    });
  }

  function copy(code: LocalCode) {
    void task(async () => {
      await navigator.clipboard.writeText(code.alias);
      setNotice("Alias copié. Vérifiez le bénéficiaire dans l’application de paiement.");
    });
  }

  function preBackup(which: "export" | "import") {
    setError(""); setNotice(""); setPassword(""); setFile(null); setBackup(which);
  }

  function runBackup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    void task(async () => {
      if (backup === "export") {
        if (password !== values.get("confirm")) throw new Error("Les deux phrases secrètes ne correspondent pas.");
        const data = await encryptBackup(await listCodes(), password);
        if(!access.current)return; download(new Blob([data], { type: "application/json" }), "pi-links-" + new Date().toISOString().slice(0, 10) + ".pilinks");
        const stamp=Date.now();setLastExport(stamp);localStorage.setItem(EXPORT_KEY,String(stamp));
        if(push)void updateReminder(days).catch(()=>{});
        setNotice("Sauvegarde téléchargée. Gardez le fichier et votre phrase secrète séparément.");
      } else {
        if (!file || file.size > MAX_BACKUP_BYTES) throw new Error("Choisissez un fichier de sauvegarde PI CARNET valide.");
        const records = await decryptBackup(await file.text(), password);
        if(!access.current)return; const result = await mergeCodes(records);
        await refresh();
        setNotice(result.added + " code(s) importé(s), " + result.skipped + " déjà présent(s). Vos codes actuels sont conservés.");
      }
      setBackup(null); setPassword(""); setFile(null);
    });
  }

  async function qrFile(code: LocalCode) {
    if (!code.qr) throw new Error("Aucun QR enregistré.");
    const [header, data] = code.qr.split(",", 2);
    const type = header.slice(5, header.indexOf(";"));
    const bytes = Uint8Array.from(atob(data), char => char.charCodeAt(0));
    return new File([bytes], "pi-links-qr." + (type === "image/jpeg" ? "jpg" : type === "image/webp" ? "webp" : "png"), { type });
  }

  function saveQr(code: LocalCode, share = false) {
    void task(async () => {
      const f = await qrFile(code); if(!access.current)return;
      if (share && navigator.canShare?.({ files: [f] })) {
        try { await navigator.share({ files: [f], title: code.label }); }
        catch (e) { if (!(e instanceof DOMException && e.name === "AbortError")) throw e; }
      } else {
        download(f, f.name);
        setNotice("QR téléchargé.");
      }
    });
  }

  const current = codes.filter(code => code.kind === view);
  const search = query.trim().toLowerCase();
  const shown = current.filter(code => (!favorites || code.favorite) && (!search || [code.label, code.provider, code.alias, code.tag||"", countryName(code.country)||""].some(s => s.toLowerCase().includes(search))));
  const dialog = Boolean(mode || backup || deleting || qrOpen);
  const motionScope=useRef<HTMLElement>(null);
  useCarnetMotion(motionScope,view,ready,gate);
  useCarnetDialogMotion(dialog);
  const feedback = <>{error && <p role="alert" className="pl-alert">{error}</p>}{notice && !error && <p role="status" className="pl-notice"><Check size={16} aria-hidden="true"/>{notice}</p>}</>;

  if(gate && guard)return <Gate verifier={guard} onOpen={enter}/>;
  return (
    <div className="pl-app">
      <header className="pl-top"><div><Image src="/icon.svg?v=5" alt="" width={40} height={40} priority unoptimized/><strong>PI CARNET</strong></div><span><ShieldCheck size={15} aria-hidden="true"/> Sur cet appareil</span></header>
      {onLegacy && <aside className="pl-migration" aria-label="Changement d’adresse">
        <strong>Vous êtes sur l’ancien carnet</strong>
        <p>Si des codes y sont enregistrés, exportez une sauvegarde chiffrée dans Réglages. Gardez sa phrase secrète et importez le fichier à la nouvelle adresse. Désactivez les anciens rappels avant de les activer à nouveau.</p>
        <div><button type="button" onClick={()=>setView("settings")}>Voir les réglages</button><a href={newRecovery}>Ouvrir le nouveau carnet</a></div>
      </aside>}
      <main ref={motionScope} className="pl-main" id="contenu">
        <header className="pl-heading">
          <div><p>Carnet de paiement</p><h1>{view === "own" ? "Mes codes" : view === "contact" ? "Mon carnet" : "Réglages"}</h1></div>
          {view !== "settings" && ready && <span aria-label={current.length + " codes"}>{String(current.length).padStart(2, "0")}</span>}
        </header>
        {!dialog && feedback}
        {ready&&codes.length>0&&reminderDue(days,lastExport,now)&&<div className="pl-remind pl-card"><span className="pl-setting-icon"><BellRing size={21}/></span><div><strong>Il est temps de sauvegarder vos codes</strong><p>Exportez le carnet pour le récupérer sur un autre téléphone.</p></div><div className="pl-actions"><button type="button" onClick={()=>preBackup("export")}>Exporter</button></div></div>}
        {view === "settings" ? <><ThemeControls choice={theme} onChange={chooseTheme}/>
          <section className="pl-card pl-setting"><Archive size={23} aria-hidden="true"/><div><h2>Sauvegarde et transfert</h2><p>Sur l’ancien téléphone, exportez un fichier chiffré. Sur le nouveau, importez-le avec la même phrase secrète.</p><div className="pl-actions"><button type="button" disabled={!ready || !codes.length} onClick={() => preBackup("export")}><ArrowDownToLine size={17}/> Exporter</button><button type="button" className="pl-outline" disabled={!ready} onClick={() => preBackup("import")}><ArrowUpFromLine size={17}/> Importer</button></div><p className="pl-install-note">Sur iPhone, faites un export avant d&rsquo;ajouter PI CARNET à l&rsquo;écran d&rsquo;accueil. Si le carnet de l&rsquo;app installée est vide, importez-y votre sauvegarde.</p></div></section>
          <LocalControls guard={guard} ready={ready} count={codes.length} busy={busy} onGuard={persistGuard} onLock={sendLock} onWipe={wipe} onExport={()=>preBackup("export")} days={days} onDays={chooseDays} push={push} onPush={configurePush} pushAvailable={pushAvailable}/><section className="pl-card pl-setting"><LockKeyhole size={23} aria-hidden="true"/><div><h2>Données sur cet appareil</h2><p>Pas de compte, ni de synchronisation. Effacer les données du navigateur peut vider le carnet. Conservez une sauvegarde hors de ce téléphone.</p><p className="pl-links"><a href="/privacy">Confidentialité</a> · <a href="/terms">Conditions</a></p></div></section>
        </> : <>
          <p className="pl-intro">{view === "own" ? "Vos alias et QR codes, prêts à copier ou à montrer." : "Les codes de vos proches ou des marchands, conservés à part."}</p>
          {!ready ? <p className="pl-loading" role="status">{error ? "Carnet indisponible." : "Ouverture du carnet…"}</p> : current.length === 0 ? (
            <section className="pl-empty pl-card">
              <span className={view === "own" ? "pl-empty-qr" : undefined}>{view === "own" ? <QrCardMark/> : <BookUser size={27} aria-hidden="true"/>}</span>
              <h2>{view === "own" ? "Ajoutez votre premier code" : "Votre carnet est vide"}</h2>
              <p>Scannez un QR, importez une image ou saisissez un alias.</p>
              <div className="pl-actions">
                <button type="button" onClick={() => add("scan")}><Camera size={18}/> Scanner</button>
                <button type="button" className="pl-outline" onClick={() => add("image")}><ImagePlus size={18}/> Importer</button>
                <button type="button" className="pl-outline" onClick={() => add("edit")}><Edit3 size={17}/> Saisir</button>
              </div>
            </section>
          ) : <>
            <div className="pl-filter">
              <label><Search size={18} aria-hidden="true"/><input type="search" aria-label="Rechercher un code" placeholder="Rechercher un code" value={query} onChange={e => setQuery(e.target.value)}/></label>
              <button type="button" className="pl-outline" aria-pressed={favorites} onClick={() => setFavorites(v => !v)}><Star size={17}/> Favoris</button>
            </div>
            {shown.length === 0 ? <p className="pl-loading">Aucun code ne correspond à cette recherche.</p> :
              <ul className="pl-list">{shown.map(code => <li key={code.id} className="pl-card pl-entry">
                <div className="pl-entry-head"><InstitutionIcon code={code}/><div><h2>{code.label}</h2><p className="pl-entry-meta">{code.provider}{countryName(code.country)&&<span><Flag country={code.country}/>{countryName(code.country)}</span>}{code.tag&&<span className="pl-tag">{code.tag}</span>}</p></div><button type="button" className="pl-icon" aria-pressed={code.favorite} aria-label={code.favorite ? "Retirer des favoris" : "Mettre en favori"} onClick={() => void task(async () => { await saveCode({ ...code, favorite: !code.favorite, updatedAt: Date.now() }); await refresh(); })}><Star size={19} fill={code.favorite ? "currentColor" : "none"}/></button></div>
                {code.alias && <p className="pl-alias">{code.alias}</p>}
                <div className="pl-actions">
                  {code.alias && <button type="button" className="pl-outline" onClick={() => copy(code)}><Copy size={16}/> Copier</button>}
                  {code.qr && <button type="button" className="pl-outline" onClick={() => { setNotice(""); setError(""); setQrOpen(code); }}><QrGlyph/> Voir le QR</button>}
                  <button type="button" className="pl-icon" aria-label="Modifier le code" onClick={() => edit(code)}><Edit3 size={16}/></button>
                  <button type="button" className="pl-icon" aria-label="Supprimer le code" onClick={() => { setError(""); setDeleting(code); }}><Trash2 size={16}/></button>
                </div>
              </li>)}</ul>}
          </>}
        </>}
        <aside className="pl-disclaimer"><CircleHelp size={17} aria-hidden="true"/><p><strong>PI CARNET n’effectue aucun paiement.</strong> Vérifiez toujours le bénéficiaire dans l’application de votre opérateur avant de valider.</p></aside>
      </main>
      <footer className="pl-credit">
        {onNew && <a className="pl-credit-recovery" href={legacyRecovery}>Transférer un ancien carnet</a>}
        <span>Développé par <a href="https://ndiagandiaye.com">Ndiaga</a></span>
        <a className="pl-credit-source" href={projectGithub} aria-label="Code source de PI CARNET sur GitHub">
          <Github size={16} aria-hidden="true"/>
        </a>
      </footer>
      <nav className="pl-nav" aria-label="Navigation principale"><div>
        <button type="button" aria-current={view === "own" ? "page" : undefined} onClick={() => navigate("own")}><Wallet size={19}/> Mes codes</button>
        <button type="button" aria-current={view === "contact" ? "page" : undefined} onClick={() => navigate("contact")}><BookUser size={19}/> Carnet</button>
        <button type="button" className="pl-plus" disabled={!ready || busy} aria-label="Ajouter un code" onClick={() => add()}><Plus size={24}/></button>
        <button type="button" aria-current={view === "settings" ? "page" : undefined} onClick={() => navigate("settings")}><Settings2 size={19}/> Réglages</button>
      </div></nav>
      <input ref={imageInput} hidden type="file" accept="image/png,image/jpeg,image/webp" aria-label="Choisir une image de QR" onChange={event => {
        const selected = event.target.files?.[0];
        event.target.value = "";
        if (selected) void task(async () => scanned(await readQrFile(selected)));
      }}/>
      <Dialog open={mode !== null} onOpenChange={open => { if (!open && !busy) setMode(null); }}>
        <DialogContent className="pl-dialog" onEscapeKeyDown={event=>{if(event.target instanceof Element && event.target.closest('button[role="combobox"][aria-expanded="true"]'))event.preventDefault();}}>
          <DialogTitle>{mode === "scan" ? "Scanner un QR" : mode === "edit" && editing ? "Modifier le code" : "Ajouter un code"}</DialogTitle>
          <DialogDescription>{mode === "scan" ? "Le QR est lu directement sur votre appareil." : "Enregistrez un alias, un QR ou les deux."}</DialogDescription>
          {feedback}
          {mode === "choose" ? <div className="pl-choices">
            <button type="button" className="pl-outline" onClick={() => setMode("scan")}><Camera size={19}/> Scanner avec la caméra</button>
            <button type="button" className="pl-outline" disabled={busy} onClick={() => imageInput.current?.click()}><ImagePlus size={19}/> Importer une image</button>
            <button type="button" className="pl-outline" onClick={() => setMode("edit")}><Edit3 size={19}/> Saisir à la main</button>
          </div> : mode === "scan" ? <>
            <LocalScanner onRead={scanned}/>
            <button type="button" className="pl-outline" disabled={busy} onClick={() => imageInput.current?.click()}><ImagePlus size={18}/> Importer une image à la place</button>
          </> : mode === "edit" && <form className="pl-form" onSubmit={save}>
            <StyledSelect label="Emplacement" value={draft.kind} options={[{value:"own",label:"Mes codes"},{value:"contact",label:"Mon carnet"}]} onChange={value=>setDraft(d=>({...d,kind:value==="contact"?"contact":"own"}))}/>
            <label>Libellé<input required maxLength={100} value={draft.label} placeholder="Ex. Wave personnel" onChange={e => setDraft(d => ({ ...d, label: e.target.value }))}/></label>
            <CodeFields country={draft.country||""} provider={draft.provider} providerId={draft.providerId||""} tag={draft.tag||""} favorite={draft.favorite} onCountry={country=>setDraft(d=>({...d,country,providerId:d.country&&d.country!==country?"":d.providerId}))} onProvider={(provider,providerId)=>setDraft(d=>({...d,provider,providerId}))} onTag={tag=>setDraft(d=>({...d,tag}))} onFavorite={favorite=>setDraft(d=>({...d,favorite}))}/>
            <label>Alias (facultatif si QR enregistré)<input maxLength={500} value={draft.alias} autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="Coller un alias PI-SPI" onChange={e => setDraft(d => ({ ...d, alias: e.target.value }))}/></label>
            <div className="pl-actions">
              {draft.qr && <><Image src={draft.qr} width={56} height={56} unoptimized alt="QR importé"/><button className="pl-icon" type="button" aria-label="Retirer le QR" onClick={() => setDraft(d => ({ ...d, qr: null }))}><X size={18}/></button></>}
              <button type="button" className="pl-outline" disabled={busy} onClick={() => imageInput.current?.click()}><ImagePlus size={17}/> {draft.qr ? "Remplacer" : "Ajouter un QR"}</button>
            </div>
            <button type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le code"}</button>
          </form>}
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(backup)} onOpenChange={open => { if (!open && !busy) { setBackup(null); setPassword(""); setFile(null); } }}>
        <DialogContent className="pl-dialog">
          <DialogTitle>{backup === "export" ? "Exporter la sauvegarde" : "Importer une sauvegarde"}</DialogTitle>
          <DialogDescription>{backup === "export" ? "La phrase secrète protège le fichier. PI CARNET ne peut pas la récupérer." : "L’import ajoute les codes manquants sans écraser ceux de cet appareil."}</DialogDescription>
          {feedback}
          <form className="pl-form" onSubmit={runBackup}>
            {backup === "import" && <div><input ref={restoreInput} type="file" hidden accept=".pilinks,.json,application/json" aria-label="Fichier de sauvegarde" onChange={e => setFile(e.target.files?.[0] || null)}/><button type="button" className="pl-outline" onClick={() => restoreInput.current?.click()}><Archive size={17}/> Choisir le fichier</button>{file && <p className="pl-file">{file.name}</p>}</div>}
            <label>Phrase secrète<input type="password" autoComplete={backup === "export" ? "new-password" : "off"} value={password} minLength={10} maxLength={200} required onChange={e => setPassword(e.target.value)}/></label>
            {backup === "export" && <label>Répéter la phrase secrète<input name="confirm" type="password" autoComplete="new-password" minLength={10} maxLength={200} required/></label>}
            <button type="submit" disabled={busy || (backup === "import" && !file)}>{busy ? "Un instant…" : backup === "export" ? "Télécharger la sauvegarde" : "Restaurer les codes"}</button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(deleting)} onOpenChange={open => { if (!open && !busy) setDeleting(null); }}>
        <DialogContent className="pl-dialog">
          <DialogTitle>Supprimer ce code ?</DialogTitle>
          <DialogDescription>{deleting?.label} sera retiré de cet appareil. Une ancienne sauvegarde pourra encore le contenir.</DialogDescription>
          {feedback}
          <div className="pl-actions"><button className="pl-outline" type="button" disabled={busy} onClick={() => setDeleting(null)}>Annuler</button><button type="button" className="pl-danger" disabled={busy} onClick={() => deleting && void task(async () => { await deleteCode(deleting.id); await refresh(); setDeleting(null); setNotice("Code supprimé."); })}>Supprimer</button></div>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(qrOpen)} onOpenChange={open => { if (!open) setQrOpen(null); }}>
        <DialogContent className="pl-dialog">
          <DialogTitle>{qrOpen?.label}</DialogTitle>
          <DialogDescription>QR enregistré sur cet appareil. Vérifiez le bénéficiaire dans votre application de paiement.</DialogDescription>
          {feedback}
          {qrOpen?.qr && <Image className="pl-qr" width={280} height={280} src={qrOpen.qr} alt="QR enregistré" unoptimized/>}
          <div className="pl-actions"><button type="button" className="pl-outline" disabled={busy} onClick={() => qrOpen && saveQr(qrOpen)}><ArrowDownToLine size={17}/> Télécharger</button><button type="button" disabled={busy} onClick={() => qrOpen && saveQr(qrOpen, true)}><Share2 size={17}/> Partager</button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
