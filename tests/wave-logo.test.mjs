import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
test("Wave retains its genuine local logo in each listed country",async()=>{
 const data=JSON.parse(await readFile("src/lib/pi-participants.json","utf8"));
 const wave=data.items.filter(v=>/^WAVE\b/.test(v.name));
 assert.ok(wave.length>0);
 assert.ok(wave.some(v=>v.country==="SN"));
 assert.ok(wave.every(v=>v.logo==="/institutions/wave.webp"));
 const image=await readFile("public/institutions/wave.webp");
 assert.equal(image.toString("ascii",8,12),"WEBP");
});
