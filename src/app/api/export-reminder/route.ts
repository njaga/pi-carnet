import {NextResponse} from "next/server";
import {isPiCarnetPushOrigin} from "@/lib/site-origin";
import { reminderConfig, enroll, revise, cancel } from "../../../../scripts/reminder-store.cjs";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const opts={headers:{"Cache-Control":"no-store"}};
export function GET(){return NextResponse.json({key:reminderConfig()?.publicKey??null},opts);}
async function change(r:Request){
  const config=reminderConfig();
  if(!config)return NextResponse.json({ok:false}, {...opts,status:503});
  if(!isPiCarnetPushOrigin(r.headers.get("origin"),config.origin,r.headers.get("host")) || !r.headers.get("content-type")?.startsWith("application/json"))return NextResponse.json({ok:false},{...opts,status:403});
  const reader=r.body?.getReader();
  if(!reader)return NextResponse.json({ok:false},{...opts,status:400});
  const decoder=new TextDecoder();let data="",count=0;
  try{
    for(;;){
      const next=await reader.read();if(next.done)break;
      count+=next.value.length;if(count>4096){await reader.cancel();return NextResponse.json({ok:false},{...opts,status:413});}
      data+=decoder.decode(next.value,{stream:true});
    }
    const body=JSON.parse(data+decoder.decode());
    if(r.method==="POST")return NextResponse.json({token:enroll(config,body)},opts);
    if(r.method==="DELETE"){cancel(config,body.token);return NextResponse.json({ok:true},opts);}
    revise(config,body);return NextResponse.json({ok:true},opts);
  }catch{return NextResponse.json({ok:false},{...opts,status:400});}
}
export const POST=change;
export const PATCH=change;
export const DELETE=change;

