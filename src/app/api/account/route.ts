import {auth} from "@/auth";
import {getDb} from "@/lib/db";
import {users,paymentMethods,emailVerifications,passwordResets} from "@/lib/schema";
import {eq} from "drizzle-orm";
import bcrypt from "bcryptjs";
import {z} from "zod";
import {ApiError,apiError,rateLimit,readJson} from "@/lib/request-security";
export const runtime="nodejs";
export async function DELETE(request:Request){
  const session=await auth();if(!session?.user?.id)return Response.json({error:"Non autorisé"},{status:401});
  try {
    await rateLimit("account-delete",session.user.id,8,3_600_000);
    const parsed=z.object({password:z.string().min(1).max(128)}).strict().safeParse(await readJson(request,5000));
    if(!parsed.success) throw new ApiError(400,"Confirmez votre mot de passe.");
    const db=await getDb();
    const account=await db.select({passwordHash:users.passwordHash}).from(users).where(eq(users.id,session.user.id)).get();
    if(!account||!(await bcrypt.compare(parsed.data.password,account.passwordHash)))throw new ApiError(403,"Mot de passe incorrect.");
    await db.transaction(async(tx)=>{
      await tx.delete(paymentMethods).where(eq(paymentMethods.userId,session.user.id));
      await tx.delete(passwordResets).where(eq(passwordResets.userId,session.user.id));
      await tx.delete(emailVerifications).where(eq(emailVerifications.userId,session.user.id));
      await tx.delete(users).where(eq(users.id,session.user.id));
    });
    return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Suppression du compte impossible.")}
}
