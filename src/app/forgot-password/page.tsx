import {Brand} from "@/components/brand";
import {TokenForm} from "@/components/token-form";
export const metadata={title:"Mot de passe oublié",robots:{index:false,follow:false}};
export default function Forgot(){return <main className="mx-auto min-h-dvh max-w-lg px-5 py-10"><Brand/><TokenForm mode="forgot"/></main>}
