import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users,emailVerifications } from "@/lib/schema";
import { cleanSlug } from "@/lib/utils";
import { registrationSchema, reservedSlugs } from "@/lib/validations";
import { ApiError, apiError, clientAddress, rateLimit, readJson } from "@/lib/request-security";
import {appUrl,newToken,sendTransactionalEmail} from "@/lib/email";

export const runtime="nodejs";
export async function POST(req:Request){
  try {
    if(process.env.NODE_ENV==="production"&&process.env.SIGNUPS_ENABLED!=="true")throw new ApiError(403,"Les inscriptions sont momentanément fermées.");
    if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)throw new ApiError(503,"La vérification des e-mails n’est pas encore configurée.");
    await rateLimit("signup-ip",clientAddress(req.headers),8,3_600_000);
    const parsed=registrationSchema.safeParse(await readJson(req,5000));
    if(!parsed.success)throw new ApiError(400,"Vérifiez le nom, l’e-mail et le mot de passe (12 caractères minimum).");
    const {name,password}=parsed.data;const email=parsed.data.email.toLowerCase();
    await rateLimit("signup-email",email,4,3_600_000);
    const db=await getDb();
    const old=await db.select({id:users.id}).from(users).where(eq(users.email,email)).get();
    if(old)throw new ApiError(409,"Cette adresse e-mail est déjà utilisée.");
    const normalized=cleanSlug(name).slice(0,22);
    const base=(normalized.length>=3?normalized:`utilisateur-${normalized}`).replace(/-+$/," ").trim();
    let slug=reservedSlugs.has(base)?`${base}-profil`:base;
    for(let i=0;i<12;i++){
      const found=await db.select({id:users.id}).from(users).where(eq(users.slug,slug)).get();
      if(!found)break;
      slug=`${base}-${crypto.randomUUID().slice(0,6)}`;
    }
    const userId=crypto.randomUUID();const {raw,tokenHash}=newToken();
    try{
      await db.transaction(async tx=>{
        await tx.insert(users).values({id:userId,name,email,slug,passwordHash:await bcrypt.hash(password,12),bio:"",isPublic:false,verifiedAt:null,createdAt:new Date()});
        await tx.insert(emailVerifications).values({tokenHash,userId,expiresAt:Date.now()+60*60_000});
      });
    }catch(e){if(e instanceof Error&&/unique|constraint/i.test(e.message))throw new ApiError(409,"Ce compte ou cet identifiant est déjà enregistré.");throw e}
    try{
      await sendTransactionalEmail(email,"Validez votre adresse e-mail PI CARNET",appUrl(`/verify?token=${raw}`),"Vérifier mon adresse e-mail");
    }catch{
      // Do not leave a stranded, unverified account if mail delivery fails.
      await db.transaction(async tx=>{await tx.delete(emailVerifications).where(eq(emailVerifications.userId,userId));await tx.delete(users).where(eq(users.id,userId));});
      throw new ApiError(503,"L'e-mail de validation n'a pas pu être envoyé. Réessayez.");
    }
    return NextResponse.json({ok:true,verificationRequired:true},{status:201,headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Création du compte momentanément indisponible.")}
}
