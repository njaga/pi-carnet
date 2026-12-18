import { NextResponse } from "next/server";
export function GET(){return NextResponse.json({app:"pi-links",status:"online"},{headers:{"Cache-Control":"no-store"}})}
