import { NextResponse } from "next/server";
import { getClient } from "@/lib/db";
export const runtime="nodejs";
export async function GET(){
  try{
    const connection=getClient();
    await connection.execute("SELECT id FROM users LIMIT 1");
    return NextResponse.json({app:"pi-links",status:"ready"},{headers:{"Cache-Control":"no-store"}});
  }catch{
    return NextResponse.json({app:"pi-links",status:"not-ready"},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
