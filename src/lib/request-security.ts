import { createHash } from "node:crypto";
import { getClient } from "./db";

export class ApiError extends Error {
  constructor(public status:number, public publicMessage:string){ super(publicMessage); }
}

export function clientAddress(headers:Headers){
  // x-vercel-forwarded-for is set by Vercel's trusted routing layer. For other hosts
  // use the standard forwarded-for only as a best-effort anti-abuse signal.
  return (headers.get("x-vercel-forwarded-for") || headers.get("x-real-ip") || headers.get("x-forwarded-for") || "unknown")
    .split(",")[0].trim().slice(0,80);
}

export function checkOrigin(request:Request){
  const origin = request.headers.get("origin");
  if(!origin) return; // Non-browser clients don't always include Origin.
  if(origin !== new URL(request.url).origin) throw new ApiError(403,"Origine de la requête non autorisée.");
}

export async function readJson(request:Request, maxBytes=380_000):Promise<unknown>{
  checkOrigin(request);
  if(request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    throw new ApiError(415,"Envoyez un document JSON.");
  }
  const announced = Number(request.headers.get("content-length"));
  if(Number.isFinite(announced) && announced > maxBytes) throw new ApiError(413,"Requête trop volumineuse.");
  const text = await request.text();
  if(Buffer.byteLength(text,"utf-8") > maxBytes) throw new ApiError(413,"Requête trop volumineuse.");
  try { return JSON.parse(text); } catch { throw new ApiError(400,"JSON invalide."); }
}

/** Atomic, distributed rate limit in the same persistent SQLite store. */
export async function rateLimit(scope:string, subject:string, max:number, windowMs:number){
  const now=Date.now();
  const bucket=Math.floor(now/windowMs);
  const id=createHash("sha256").update(`${scope}:${bucket}:${subject}`).digest("hex");
  const expiresAt=(bucket+1)*windowMs;
  const result=await getClient().execute({
    sql:"INSERT INTO rate_limits (id, attempts, expires_at) VALUES (?, 1, ?) ON CONFLICT(id) DO UPDATE SET attempts = rate_limits.attempts + 1 RETURNING attempts",
    args:[id,expiresAt]
  });
  const count=Number(result.rows[0]?.attempts||0);
  if(count>max) throw new ApiError(429,"Trop de tentatives. Réessayez plus tard.");
}

export function apiError(error:unknown, fallback:string, fallbackStatus=500){
  if(error instanceof ApiError) return Response.json({ error:error.publicMessage },{status:error.status,headers:{"Cache-Control":"no-store", ...(error.status===429?{"Retry-After":"900"}:{})}});
  console.error(fallback,error instanceof Error?error.message:"Erreur non identifiable");
  return Response.json({error:fallback},{status:fallbackStatus,headers:{"Cache-Control":"no-store"}});
}
