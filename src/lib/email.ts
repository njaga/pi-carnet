import {createHash,randomBytes} from "node:crypto";

export function newToken(){
  const raw=randomBytes(32).toString("hex");
  return {raw,tokenHash:hashToken(raw)};
}
export function hashToken(raw:string){return createHash("sha256").update(raw).digest("hex")}

export async function sendTransactionalEmail(to:string,subject:string,url:string,action:string){
  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.EMAIL_FROM;
  if(!apiKey||!from)throw new Error("E-mail transactionnel non configuré.");
  // URL only contains an opaque randomly generated token. It contains no user data.
  const safeUrl=new URL(url).toString();
  const response=await fetch("https://api.resend.com/emails",{
    method:"POST",
    headers:{"Authorization":`Bearer ${apiKey}`,"Content-Type":"application/json"},
    body:JSON.stringify({from,to:[to],subject,
      html:`<div style="font-family:Arial,sans-serif;color:#2f2118;max-width:560px;margin:auto"><h1>PI CARNET</h1><p>Vous avez demandé une action sur votre compte PI CARNET.</p><p><a href="${safeUrl}" style="display:inline-block;background:#5f3413;color:#fff;border-radius:10px;padding:14px 20px;text-decoration:none">${action}</a></p><p>Ce lien expire sous 60 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.</p><p style="font-size:12px;color:#7c6b5e">PI CARNET est indépendant des établissements financiers et de la BCEAO.</p></div>`})
  });
  if(!response.ok)throw new Error("Le service d'envoi d'e-mails a rejeté la demande.");
}

export function appUrl(path:string){
  const base=process.env.NEXT_PUBLIC_APP_URL;
  if(!base)throw new Error("NEXT_PUBLIC_APP_URL doit être défini pour les e-mails.");
  const parsed=new URL(base);
  if(parsed.protocol!=="https:" && parsed.hostname!=="localhost")throw new Error("Un domaine HTTPS est obligatoire pour les liens envoyés par e-mail.");
  return new URL(path,parsed).toString();
}
