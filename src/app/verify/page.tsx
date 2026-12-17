import {Brand} from "@/components/brand";
import {TokenForm} from "@/components/token-form";
export const metadata={title:"Vérifier mon e-mail",robots:{index:false,follow:false},referrer:"no-referrer"};
export default async function Verify({searchParams}:{searchParams:Promise<{token?:string}>}){
  const {token=""}=await searchParams;
  return <main className="mx-auto min-h-dvh max-w-lg px-5 py-10"><Brand/><TokenForm mode="verify" token={token}/></main>;
}
