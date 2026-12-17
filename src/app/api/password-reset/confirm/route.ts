import bcrypt from "bcryptjs";
import {eq,sql} from "drizzle-orm";
import {z} from "zod";
import {getDb} from "@/lib/db";
import {users,passwordResets,emailVerifications} from "@/lib/schema";
import {hashToken} from "@/lib/email";
import {ApiError,apiError,clientAddress,rateLimit,readJson} from "@/lib/request-security";
export const runtime="nodejs";
export async function POST(request:Request){
  try{
    await rateLimit("reset-confirm-ip",clientAddress(request.headers),18,15*60_000);
    const parsed=z.object({token:z.string().regex(/^[a-f0-9]{64}$/),password:z.string().min(12).max(128)}).strict().safeParse(await readJson(request,5000));
    if(!parsed.success)throw new ApiError(400,"Lien ou mot de passe invalide (12 caractères minimum).");
    const db=await getDb();const token=await db.select().from(passwordResets).where(eq(passwordResets.tokenHash,hashToken(parsed.data.token))).get();
    if(!token||token.expiresAt<Date.now())throw new ApiError(400,"Ce lien a expiré ou a déjà été utilisé.");
    const passwordHash=await bcrypt.hash(parsed.data.password,12);
    await db.transaction(async tx=>{
      const used=await tx.delete(passwordResets).where(eq(passwordResets.tokenHash,hashToken(parsed.data.token))).returning({tokenHash:passwordResets.tokenHash});
      if(!used.length)throw new ApiError(400,"Ce lien a déjà été utilisé.");
      await tx.update(users).set({passwordHash,verifiedAt:new Date(),sessionVersion:sql`${users.sessionVersion} + 1`}).where(eq(users.id,token.userId));
      await tx.delete(emailVerifications).where(eq(emailVerifications.userId,token.userId));
    });
    return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Impossible de réinitialiser le mot de passe.")}
}
