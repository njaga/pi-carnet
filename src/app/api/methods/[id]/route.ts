import { NextResponse } from "next/server";
import { and,eq } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { paymentMethods } from "@/lib/schema";
import { patchMethodSchema } from "@/lib/validations";
import { ApiError, apiError, checkOrigin, rateLimit, readJson } from "@/lib/request-security";

type Context={params:Promise<{id:string}>};
export const runtime="nodejs";
export async function PATCH(req:Request,ctx:Context){
  const session=await auth();if(!session?.user?.id)return NextResponse.json({error:"Non autorisé"},{status:401});
  const {id}=await ctx.params;
  try {
    await rateLimit("method-change",session.user.id,180,3_600_000);
    const data=patchMethodSchema.safeParse(await readJson(req));
    if(!data.success||!Object.keys(data.data).length)throw new ApiError(400,"Données invalides.");
    const db=await getDb();
    const result=await db.update(paymentMethods).set(data.data).where(and(eq(paymentMethods.id,id),eq(paymentMethods.userId,session.user.id))).returning({id:paymentMethods.id});
    if(!result.length)return NextResponse.json({error:"Alias introuvable"},{status:404});
    return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Modification impossible.")}
}
export async function DELETE(req:Request,ctx:Context){
  const session=await auth();if(!session?.user?.id)return NextResponse.json({error:"Non autorisé"},{status:401});
  const {id}=await ctx.params;
  try {
    checkOrigin(req);await rateLimit("method-delete",session.user.id,50,3_600_000);
    const db=await getDb();const result=await db.delete(paymentMethods).where(and(eq(paymentMethods.id,id),eq(paymentMethods.userId,session.user.id))).returning({id:paymentMethods.id});
    if(!result.length)return NextResponse.json({error:"Alias introuvable"},{status:404});
    return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Suppression impossible.")}
}
