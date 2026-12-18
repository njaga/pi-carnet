export const PUSH_TOKEN="pi-links-reminder-token-v1";
const PATH="/api/export-reminder";
let key:string|null=null;
async function request(body:object,method="POST") {
  const response=await fetch(PATH,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});
  if(!response.ok)throw Error("Le service de rappel est indisponible. Réessayez en ligne.");
  return response.json();
}
async function ready(){
  return Promise.race([navigator.serviceWorker.ready,new Promise<never>((_,reject)=>setTimeout(()=>reject(Error("Rouvrez l’application après l’installation.")),7000))]);
}
export async function subscribeReminder(days:number){
  if(![7,14,30].includes(days))throw Error("Choisissez d’abord une fréquence.");
  const permission=await Notification.requestPermission();
  if(permission!=="granted")throw Error("Les notifications ne sont pas autorisées sur cet appareil.");
  key||=(await (await fetch(PATH,{cache:"no-store"})).json()).key;
  if(!key)throw Error("Le service de rappel n’est pas encore disponible.");
  const registration=await ready();
  const appKey=Uint8Array.from(atob(key.replace(/-/g,"+").replace(/_/g,"/").padEnd(88,"=")),c=>c.charCodeAt(0));
  const existing=await registration.pushManager.getSubscription();
  const subscription=existing||await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:appKey});
  try {
    const result=await request({days,subscription:subscription.toJSON(),token:localStorage.getItem(PUSH_TOKEN)});
    localStorage.setItem(PUSH_TOKEN,result.token);
  } catch(e){if(!existing)await subscription.unsubscribe();throw e;}
}
export async function updateReminder(days:number){
  const token=localStorage.getItem(PUSH_TOKEN);
  if(token&&[7,14,30].includes(days))await request({days,token},"PATCH");
}
export async function removeReminder(){
  const token=localStorage.getItem(PUSH_TOKEN);
  if(token)await request({token},"DELETE");
  localStorage.removeItem(PUSH_TOKEN);
  void (async()=>{try{const reg=await ready();const subscription=await reg.pushManager.getSubscription();await subscription?.unsubscribe();}catch{}})();
}
