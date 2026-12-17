import { createClient } from "@libsql/client";
const url=process.env.TURSO_DATABASE_URL;
const token=process.env.TURSO_AUTH_TOKEN;
if(!url||(!url.startsWith("file:")&&!token))process.exit(1);
const db=createClient({url,authToken:token||undefined});
try{
  const expired=Date.now();
  const oldLimits=await db.execute({sql:"DELETE FROM rate_limits WHERE expires_at < ?",args:[expired-86_400_000]});
  const emails=await db.execute({sql:"DELETE FROM email_verifications WHERE expires_at < ?",args:[expired]});
  const resets=await db.execute({sql:"DELETE FROM password_resets WHERE expires_at < ?",args:[expired]});
  console.log(`Pruned: rate-limits ${oldLimits.rowsAffected}, email links ${emails.rowsAffected}, password resets ${resets.rowsAffected}`);
}finally{db.close()}
