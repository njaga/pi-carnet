import {eq} from "drizzle-orm";
import {z} from "zod";
import {getDb} from "@/lib/db";
import {users,emailVerifications} from "@/lib/schema";
import {hashToken} from "@/lib/email";
import {ApiError,apiError,readJson,rateLimit,clientAddress} from "@/lib/request-security";
export const runtime="nodejs";
export async function POST(request:Request){
  try{
    await rateLimit("verify-ip",clientAddress(request.headers),20,15*60_000);
    const parsed=z.object({token:z.string().regex(/^[a-f0-9]{64}$/)}).strict().safeParse(await readJson(request,5000));
    if(!parsed.success)throw new ApiError(400,"Lien de vérification invalide.");
    const db=await getDb();
    const token=await db.select().from(emailVerifications).where(eq(emailVerifications.tokenHash,hashToken(parsed.data.token))).get();
    if(!token||token.expiresAt<Date.now())throw new ApiError(400,"Ce lien a expiré ou a déjà été utilisé.");
    await db.transaction(async tx=>{
      const consumed=await tx.delete(emailVerifications).where(eq(emailVerifications.tokenHash,hashToken(parsed.data.token))).returning({tokenHash:emailVerifications.tokenHash});
      if(!consumed.length)throw new ApiError(400,"Ce lien a déjà été utilisé.");
      await tx.update(users).set({verifiedAt:new Date()}).where(eq(users.id,token.userId));
      await tx.delete(emailVerifications).where(eq(emailVerifications.userId,token.userId));
    });
    return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"La vérification a échoué.")}
}
