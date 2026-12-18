const {reminderConfig,dispatch}=require("./reminder-store.cjs");
const config=reminderConfig();
if(!config){console.error("PI CARNET: reminder config unavailable");process.exitCode=1;}
else{
  const push=require("web-push");
  push.setVapidDetails(config.subject,config.publicKey,config.privateKey);
  dispatch(config,sub=>push.sendNotification({endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth}},JSON.stringify({kind:"export-reminder"}),{TTL:14400,urgency:"normal",timeout:8000}))
    .then(n=>console.log("PI CARNET reminders sent:",n)).catch(()=>{console.error("PI CARNET reminders failed");process.exitCode=1;});
}
