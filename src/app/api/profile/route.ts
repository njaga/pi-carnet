import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/schema";
import { profileSchema,reservedSlugs } from "@/lib/validations";
import { ApiError, apiError, rateLimit, readJson } from "@/lib/request-security";
export const runtime="nodejs";
export async function GET(){
  const session=await auth();if(!session?.user?.id)return NextResponse.json({error:"Non autorisé"},{status:401});
  try {
    const db=await getDb();const profile=await db.select({name:users.name,email:users.email,slug:users.slug,bio:users.bio,isPublic:users.isPublic}).from(users).where(eq(users.id,session.user.id)).get();
    if(!profile)return NextResponse.json({error:"Compte introuvable"},{status:404});
    return NextResponse.json(profile,{headers:{"Cache-Control":"private, no-store"}});
  }catch(e){return apiError(e,"Profil indisponible.",503)}
}
export async function PATCH(req:Request){
  const session=await auth();if(!session?.user?.id)return NextResponse.json({error:"Non autorisé"},{status:401});
  try {
    await rateLimit("profile-change",session.user.id,30,3_600_000);
    const data=profileSchema.safeParse(await readJson(req,6000));
    if(!data.success||reservedSlugs.has(data.data.slug))throw new ApiError(400,"Nom ou identifiant invalide.");
    const db=await getDb();const existing=await db.select({id:users.id}).from(users).where(eq(users.slug,data.data.slug)).get();
    if(existing&&existing.id!==session.user.id)throw new ApiError(409,"Cet identifiant est déjà utilisé.");
    try {await db.update(users).set(data.data).where(eq(users.id,session.user.id));}
    catch(e){if(e instanceof Error&&/unique|constraint/i.test(e.message))throw new ApiError(409,"Cet identifiant est déjà utilisé.");throw e}
    return NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e,"Impossible d’enregistrer le profil.")}
}
