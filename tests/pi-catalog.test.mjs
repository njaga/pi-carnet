import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile,access} from "node:fs/promises";
import {decryptBackup,encryptBackup} from "../src/lib/local-vault.ts";
test("official PI-SPI registry exposes all 175 items with unique country keys",async()=>{
 const data=JSON.parse(await readFile("src/lib/pi-participants.json","utf8"));
 const counts={}; const ids=new Set();
 for(const row of data.items){
   assert.match(row.id,/^[a-z0-9-]{1,96}$/); assert.ok(!ids.has(row.id));ids.add(row.id);
   counts[row.country]=(counts[row.country]||0)+1;
   if(row.logo)await access("public"+row.logo);
 }
 assert.deepEqual(counts,{BJ:18,BF:20,CI:38,GW:7,ML:19,NE:13,SN:43,TG:17});
 for(const country of Object.keys(counts))await access("public/flags/"+country.toLowerCase()+".svg");
});
test("old backups remain readable and new code metadata survives a round trip",async()=>{
 const pass="un test uniquement", old={id:"test1",kind:"own",label:"Test",provider:"Bonjour",alias:"synthetic",qr:null,favorite:false,updatedAt:1};
 const next={...old,id:"test2",country:"SN",tag:"Travail",providerId:"sn-test",favorite:true};
 const restored=await decryptBackup(await encryptBackup([old,next],pass),pass);
 assert.deepEqual(restored,[old,next]);
 await assert.rejects(encryptBackup([{...next,country:"XX"}],pass));
});
