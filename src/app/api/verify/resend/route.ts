import {eq} from "drizzle-orm";
import {z} from "zod";
import {getDb} from "@/lib/db";
import {users,emailVerifications} from "@/lib/schema";
import {appUrl,newToken,sendTransactionalEmail} from "@/lib/email";
import {apiError,clientAddress,rateLimit,readJson} from "@/lib/request-security";
export const runtime="nodejs";
export async function POST(request:Request){
  try{
    await rateLimit("verify-resend-ip",clientAddress(request.headers),8,3_600_000);
    const parsed=z.object({email:z.email().max(160)}).strict().safeParse(await readJson(request,5000));
    if(!parsed.success)return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
    const email=parsed.data.email.trim().toLowerCase();
    await rateLimit("verify-resend-email",email,4,3_600_000);
    const db=await getDb();
    const account=await db.select({id:users.id,verifiedAt:users.verifiedAt}).from(users).where(eq(users.email,email)).get();
    if(account&&!account.verifiedAt&&process.env.RESEND_API_KEY&&process.env.EMAIL_FROM){
      const {raw,tokenHash}=newToken();
      await db.transaction(async tx=>{
        await tx.delete(emailVerifications).where(eq(emailVerifications.userId,account.id));
        await tx.insert(emailVerifications).values({tokenHash,userId:account.id,expiresAt:Date.now()+60*60_000});
      });
      try{await sendTransactionalEmail(email,"Validez votre adresse e-mail PI CARNET",appUrl(`/verify?token=${raw}`),"Vérifier mon adresse e-mail")}
      catch{await db.delete(emailVerifications).where(eq(emailVerifications.tokenHash,tokenHash));}
    }
    return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Impossible de traiter cette demande.")}
}
