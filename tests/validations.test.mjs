import { test } from "node:test";
import assert from "node:assert/strict";
import { registrationSchema,methodSchema,patchMethodSchema,profileSchema,reservedSlugs } from "../src/lib/validations.ts";

const validMethod={provider:"Wave",country:"Sénégal",label:"Compte personnel",alias:"508977c6-7e00-4a75-8b3e-96196e201818",isPublic:false,isFavorite:false};

test("registration rejects weak passwords and unexpected keys",()=>{
  assert.equal(registrationSchema.safeParse({name:"Aminata",email:"a@b.test",password:"12345678"}).success,false);
  assert.equal(registrationSchema.safeParse({name:"Aminata",email:"a@b.test",password:"strong-password-123"}).success,true);
  assert.equal(registrationSchema.safeParse({name:"Aminata",email:"a@b.test",password:"strong-password-123",isAdmin:true}).success,false);
});

test("public profile slugs cannot be a protected application route",()=>{
  assert.equal(reservedSlugs.has("dashboard"),true);
  assert.equal(reservedSlugs.has("privacy"),true);
  assert.equal(profileSchema.safeParse({name:"Test",slug:"my-alias",bio:"",isPublic:true}).success,true);
  assert.equal(profileSchema.safeParse({name:"Test",slug:"../../admin",bio:"",isPublic:true}).success,false);
});

test("method schema disallows HTML or SVG data masquerading as QR images",()=>{
  assert.equal(methodSchema.safeParse({...validMethod,qrImage:"data:image/svg+xml;base64,PHN2Zz4="}).success,false);
  assert.equal(methodSchema.safeParse({...validMethod,qrImage:"data:image/png;base64,PHN2Zz4="}).success,false);
  assert.equal(methodSchema.safeParse({...validMethod,qrImage:null}).success,true);
  assert.equal(methodSchema.safeParse({...validMethod,userId:"injected"}).success,false);
});

test("method patch accepts a single boolean without rewriting unrelated values",()=>{
  assert.equal(patchMethodSchema.safeParse({isFavorite:true}).success,true);
  assert.equal(patchMethodSchema.safeParse({isPublic:"true"}).success,false);
});


test("verification tokens are high entropy and hashed before storage",async()=>{
  const {newToken,hashToken}=await import("../src/lib/email.ts");
  const first=newToken();const second=newToken();
  assert.equal(first.raw.length,64);
  assert.match(first.raw,/^[a-f0-9]{64}$/);
  assert.notEqual(first.raw,second.raw);
  assert.notEqual(first.raw,first.tokenHash);
  assert.equal(first.tokenHash,hashToken(first.raw));
});
