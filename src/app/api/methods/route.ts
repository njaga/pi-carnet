import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { paymentMethods } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import { methodSchema } from "@/lib/validations";
import { ApiError, apiError, rateLimit, readJson } from "@/lib/request-security";
export const runtime="nodejs";
export async function GET(){
  const session=await auth();if(!session?.user?.id)return NextResponse.json({error:"Non autorisé"},{status:401});
  try {const db=await getDb();const items=await db.select().from(paymentMethods).where(eq(paymentMethods.userId,session.user.id)).orderBy(desc(paymentMethods.isFavorite),desc(paymentMethods.createdAt));return NextResponse.json({items},{headers:{"Cache-Control":"private, no-store"}});}
  catch(e){return apiError(e,"Impossible de charger les alias.",503)}
}
export async function POST(req:Request){
  const session=await auth();if(!session?.user?.id)return NextResponse.json({error:"Non autorisé"},{status:401});
  try {
    await rateLimit("method-create",session.user.id,70,3_600_000);
    const data=methodSchema.safeParse(await readJson(req));
    if(!data.success)throw new ApiError(400,"Vérifiez les informations de l’alias et le QR code importé.");
    const db=await getDb();const id=crypto.randomUUID();
    await db.insert(paymentMethods).values({...data.data,id,userId:session.user.id,qrImage:data.data.qrImage||null,createdAt:new Date()});
    return NextResponse.json({id},{status:201,headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Impossible d’enregistrer l’alias.")}
}
