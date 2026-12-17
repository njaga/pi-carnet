import {auth} from "@/auth";
import {getDb} from "@/lib/db";
import {paymentMethods,users} from "@/lib/schema";
import {eq} from "drizzle-orm";
import {apiError} from "@/lib/request-security";
export const runtime="nodejs";
export async function GET(){
  const session=await auth();if(!session?.user?.id)return Response.json({error:"Non autorisé"},{status:401});
  try {
    const db=await getDb();
    const account=await db.select({email:users.email,name:users.name,bio:users.bio,slug:users.slug,isPublic:users.isPublic,createdAt:users.createdAt}).from(users).where(eq(users.id,session.user.id)).get();
    if(!account)return Response.json({error:"Compte introuvable"},{status:404});
    const methods=await db.select({provider:paymentMethods.provider,label:paymentMethods.label,country:paymentMethods.country,alias:paymentMethods.alias,qrImage:paymentMethods.qrImage,isPublic:paymentMethods.isPublic,isFavorite:paymentMethods.isFavorite,createdAt:paymentMethods.createdAt}).from(paymentMethods).where(eq(paymentMethods.userId,session.user.id));
    return new Response(JSON.stringify({schemaVersion:1,exportedAt:new Date().toISOString(),profile:account,methods},null,2),{
      headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":"attachment; filename=pi-links-export.json","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}
    });
  }catch(e){return apiError(e,"Export temporairement indisponible.",503)}
}
