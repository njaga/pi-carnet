export const LOCK_KEY = "pi-links-lock-v1";
export const REMINDER_KEY = "pi-links-export-interval-v1";
export const EXPORT_KEY = "pi-links-last-export-v1";
export const START_KEY = "pi-links-first-use-v1";
export const IDLE_MS = 180000;
async function proof(secret: string, salt: Uint8Array<ArrayBuffer>) {
  const key = await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),"PBKDF2",false,["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:600000},key,256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
export async function createLock(secret: string) {
  if (secret.length<8 || secret.length>128) throw Error("Choisissez au moins 8 caractères.");
  const salt=crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...salt))+"."+await proof(secret,salt);
}
export async function verifyLock(secret:string, verifier:string) {
  if(secret.length>128 || verifier.length!==69)return false;
  try{
    const [s,p]=verifier.split(".");
    const salt=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    if(salt.length!==16||p.length!==44)return false;
    const a=await proof(secret,salt);let diff=0;
    for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^p.charCodeAt(i);
    return diff===0;
  }catch{return false;}
}
export function reminderDue(days:number, from:number, now=Date.now()){
  return [7,14,30].includes(days)&&Number.isFinite(from)&&from>0&&now-from>=days*86400000;
}
