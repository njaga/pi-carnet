import {eq} from "drizzle-orm";
import {z} from "zod";
import {getDb} from "@/lib/db";
import {users,passwordResets} from "@/lib/schema";
import {appUrl,newToken,sendTransactionalEmail} from "@/lib/email";
import {apiError,clientAddress,rateLimit,readJson} from "@/lib/request-security";
export const runtime="nodejs";
export async function POST(request:Request){
  try{
    await rateLimit("reset-request-ip",clientAddress(request.headers),8,3_600_000);
    const parsed=z.object({email:z.email().max(160)}).strict().safeParse(await readJson(request,5000));
    if(!parsed.success)return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
    const email=parsed.data.email.trim().toLowerCase();
    await rateLimit("reset-request-email",email,4,3_600_000);
    const db=await getDb();const user=await db.select({id:users.id}).from(users).where(eq(users.email,email)).get();
    if(user && process.env.RESEND_API_KEY && process.env.EMAIL_FROM){
      const {raw,tokenHash}=newToken();
      await db.transaction(async tx=>{
        await tx.delete(passwordResets).where(eq(passwordResets.userId,user.id));
        await tx.insert(passwordResets).values({tokenHash,userId:user.id,expiresAt:Date.now()+60*60_000});
      });
      try{await sendTransactionalEmail(email,"Réinitialisez votre mot de passe PI CARNET",appUrl(`/reset-password?token=${raw}`),"Réinitialiser mon mot de passe")}
      catch{await db.delete(passwordResets).where(eq(passwordResets.tokenHash,tokenHash));}
    }
    return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Service momentanément indisponible.")}
}
