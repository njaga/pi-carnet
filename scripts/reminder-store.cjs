const {createHash,randomBytes}=require("node:crypto");
const {mkdirSync,readFileSync}=require("node:fs");
const {join,isAbsolute}=require("node:path");
const {homedir}=require("node:os");
const DAY=86400000;
function reminderConfig(){
  const dir=process.env.PILINKS_REMINDER_DIR||join(homedir(),".pi-links-reminders");
  try{
    if(!isAbsolute(dir))return null;
    const {publicKey,privateKey,subject,origin}=JSON.parse(readFileSync(join(dir,"settings.json"),"utf8"));
    if(!/^[A-Za-z0-9_-]{87}$/.test(publicKey)||!/^[A-Za-z0-9_-]{43}$/.test(privateKey)||!/^mailto:[^ ]+@[^ ]+$/.test(subject)||new URL(origin).origin!==origin||!origin.startsWith("https://"))return null;
    return {dir,publicKey,privateKey,subject,origin};
  }catch{return null;}
}
function dbFor(config){
  mkdirSync(config.dir,{recursive:true,mode:0o700});
  const {DatabaseSync}=require("node:sqlite");
  const db=new DatabaseSync(join(config.dir,"subscriptions.sqlite"));
  db.exec("PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS reminders (hash TEXT PRIMARY KEY, endpoint TEXT UNIQUE NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, days INTEGER NOT NULL, due INTEGER NOT NULL, touched INTEGER NOT NULL, failures INTEGER NOT NULL DEFAULT 0);");
  return db;
}
function digest(token){
  if(typeof token!=="string"||!(/^[A-Za-z0-9_-]{43}$/).test(token))throw Error("Invalid token");
  return createHash("sha256").update(token).digest("hex");
}
function freq(days){if(![7,14,30].includes(days))throw Error("Invalid cadence");return days;}
function checked(sub){
  if(typeof sub?.endpoint!=="string"||sub.endpoint.length>1800||typeof sub.keys?.p256dh!=="string"||!/^B[A-Za-z0-9_-]{86}$/.test(sub.keys.p256dh)||typeof sub.keys?.auth!=="string"||!/^[A-Za-z0-9_-]{22}$/.test(sub.keys.auth))throw Error("Invalid subscription");
  const u=new URL(sub.endpoint);
  const allowed=["fcm.googleapis.com","updates.push.services.mozilla.com","web.push.apple.com"].includes(u.hostname)||/^[a-z0-9-]+\.notify\.windows\.com$/.test(u.hostname);
  if(u.protocol!=="https:"||!allowed||u.port||u.username||u.password||u.hash)throw Error("Invalid push service");
  return {endpoint:u.href, p256dh:sub.keys.p256dh, auth:sub.keys.auth};
}
function enroll(config,body){
  const sub=checked(body.subscription),days=freq(body.days);
  const now=Date.now(), db=dbFor(config);
  try{
    db.exec("BEGIN IMMEDIATE");
    try{
      const old=db.prepare("SELECT hash FROM reminders WHERE endpoint=?").get(sub.endpoint);
      let token=body.token;
      if(old){if(digest(token)!==old.hash)throw Error("Invalid token");}
      else{
        if(db.prepare("SELECT count(*) AS total FROM reminders").get().total>=5000)throw Error("Limit");
        token=randomBytes(32).toString("base64url");
      }
      db.prepare("INSERT INTO reminders(hash,endpoint,p256dh,auth,days,due,touched) VALUES(?,?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh, auth=excluded.auth,days=excluded.days,due=excluded.due,touched=excluded.touched,failures=0").run(digest(token),sub.endpoint,sub.p256dh,sub.auth,days,now+days*DAY,now);
      db.exec("COMMIT");return token;
    }catch(e){db.exec("ROLLBACK");throw e;}
  }finally{db.close();}
}
function revise(config,body){
  const days=freq(body.days),now=Date.now(),db=dbFor(config);
  try{if(!db.prepare("UPDATE reminders SET days=?,due=?,touched=?,failures=0 WHERE hash=?").run(days,now+days*DAY,now,digest(body.token)).changes)throw Error("Invalid token");}finally{db.close();}
}
function cancel(config,token){
  const db=dbFor(config);try{db.prepare("DELETE FROM reminders WHERE hash=?").run(digest(token));}finally{db.close();}
}
async function dispatch(config,send,now=Date.now()){
  const db=dbFor(config);let delivered=0;
  try{
    db.prepare("DELETE FROM reminders WHERE touched<?").run(now-180*DAY);
    const rows=db.prepare("SELECT * FROM reminders WHERE due<=? ORDER BY due LIMIT 40").all(now);
    for(const row of rows){
      const claim=now+30*60000;
      if(!db.prepare("UPDATE reminders SET due=? WHERE hash=? AND due=?").run(claim,row.hash,row.due).changes)continue;
      try{
        await send(checked({endpoint:row.endpoint,keys:{p256dh:row.p256dh,auth:row.auth}}));delivered++;
        db.prepare("UPDATE reminders SET due=?,failures=0 WHERE hash=? AND due=?").run(now+row.days*DAY,row.hash,claim);
      }catch(e){
        if([404,410].includes(e?.statusCode)||row.failures>=4){db.prepare("DELETE FROM reminders WHERE hash=? AND due=?").run(row.hash,claim);}
        else db.prepare("UPDATE reminders SET due=?,failures=failures+1 WHERE hash=? AND due=?").run(now+Math.min(12,2**row.failures)*3600000,row.hash,claim);
      }
    }
  }finally{db.close();}
  return delivered;
}
module.exports={reminderConfig,enroll,revise,cancel,dispatch};
