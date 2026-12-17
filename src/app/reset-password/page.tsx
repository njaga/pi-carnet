import {Brand} from "@/components/brand";
import {TokenForm} from "@/components/token-form";
export const metadata={title:"Réinitialiser le mot de passe",robots:{index:false,follow:false},referrer:"no-referrer"};
export default async function Reset({searchParams}:{searchParams:Promise<{token?:string}>}){
  const {token=""}=await searchParams;
  return <main className="mx-auto min-h-dvh max-w-lg px-5 py-10"><Brand/><TokenForm mode="reset" token={token}/></main>;
}
