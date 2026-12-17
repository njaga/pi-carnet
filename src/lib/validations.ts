import { z } from "zod";

const qrSchema = z.union([
  z.string()
    .max(350000)
    .regex(/^data:image\/(png|jpeg|webp);base64,(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/)
    .refine(value => {
      const [,kind,payload] = value.match(/^data:image\/(png|jpeg|webp);base64,(.*)$/) || [];
      if(!kind || !payload) return false;
      try {
        const bytes=Buffer.from(payload,"base64");
        if(bytes.length<16 || bytes.length>256_000) return false;
        if(kind==="png")return bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
        if(kind==="jpeg")return bytes[0]===0xff && bytes[1]===0xd8 && bytes[2]===0xff;
        return bytes.toString("ascii",0,4)==="RIFF" && bytes.toString("ascii",8,12)==="WEBP";
      } catch {return false;}
    },"L’image QR est invalide."),
  z.null()
]);
export const registrationSchema = z.object({
  name:z.string().trim().min(2).max(80),
  email:z.email().trim().max(160),
  password:z.string().min(12).max(128),
}).strict();
export const methodSchema = z.object({
  provider:z.string().trim().min(2).max(60),
  label:z.string().trim().max(80).default(""),
  country:z.string().trim().min(2).max(70).default("Sénégal"),
  alias:z.string().trim().min(3).max(200),
  qrImage:qrSchema.optional(),
  isFavorite:z.boolean().default(false),
  isPublic:z.boolean().default(false),
}).strict();
export const patchMethodSchema=methodSchema.partial().strict();
export const profileSchema=z.object({
  name:z.string().trim().min(2).max(80),
  slug:z.string().regex(/^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/),
  bio:z.string().trim().max(200),
  isPublic:z.boolean(),
}).strict();
export const reservedSlugs = new Set(["dashboard","settings","login","register","api","p","www","help","about","terms","privacy","mentions-legales","manifest.webmanifest","robots.txt","favicon.ico","support","admin","health","ready","verify","reset-password","forgot-password","resend-verification"]);
