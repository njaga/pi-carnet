import { test } from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import {spawnSync} from "node:child_process";
import {DatabaseSync} from "node:sqlite";

test("SQLite migration is idempotent and creates privacy ownership constraints",async()=>{
  const temp=mkdtempSync(join(tmpdir(),"pi-links-sqlite-"));
  const databasePath=join(temp,"test.db");
  const url=pathToFileURL(databasePath).href;
  const env={...process.env,TURSO_DATABASE_URL:url,TURSO_AUTH_TOKEN:""};
  let db;
  try{
    for(let i=0;i<2;i++){
      const job=spawnSync(process.execPath,["scripts/migrate.mjs"],{cwd:process.cwd(),env,encoding:"utf8"});
      assert.equal(job.status,0,job.stderr||job.stdout);
    }
    db=new DatabaseSync(databasePath);
    const tables=db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    const names=tables.map(row=>row.name);
    for(const name of ["users","payment_methods","rate_limits","email_verifications","password_resets"])assert.ok(names.includes(name),`Missing ${name}`);
    const columns=db.prepare("PRAGMA table_info(users)").all();
    assert.ok(columns.some(row=>row.name==="verified_at"));
    assert.ok(columns.some(row=>row.name==="session_version"));
    db.prepare("INSERT INTO users (id,email,password_hash,name,slug,created_at) VALUES (?,?,?,?,?,?)").run("u1","test@pi-links.invalid","hashed","Example","example",Date.now());
    db.prepare("INSERT INTO payment_methods (id,user_id,provider,alias,created_at) VALUES (?,?,?,?,?)").run("m1","u1","Wave","a-test-alias",Date.now());
    const method=db.prepare("SELECT user_id FROM payment_methods WHERE id='m1'").get();
    assert.equal(method?.user_id,"u1");
    db.prepare("INSERT INTO email_verifications (token_hash,user_id,expires_at) VALUES (?,?,?)").run("test-token","u1",Date.now()+60_000);
    const limits=db.prepare("INSERT INTO rate_limits (id,attempts,expires_at) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=rate_limits.attempts+1 RETURNING attempts").get("test",Date.now()+60_000);
    assert.equal(Number(limits?.attempts),1);

  } finally {db?.close(); rmSync(temp,{recursive:true,force:true,maxRetries:5,retryDelay:150});}
});
