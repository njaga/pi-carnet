import {isDatabaseConfigured} from "@/lib/db";
import {Brand} from "@/components/brand";
import {AuthForm} from "@/components/auth-form";
import {SetupPending} from "@/components/setup-pending";
import {auth} from "@/auth";
import {redirect} from "next/navigation";
export const metadata={title:"Créer un compte"};
export default async function Register(){if(await auth()) redirect("/dashboard");return <main className="min-h-dvh px-5 py-8"><div className="mx-auto max-w-[460px]"><Brand/>{!isDatabaseConfigured()?<SetupPending/>:process.env.NODE_ENV === "production" && !(process.env.SIGNUPS_ENABLED === "true" && Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM))?<div className="card mt-14 p-8"><h1 className="text-2xl font-bold">Inscriptions bientôt disponibles.</h1><p className="mt-4 text-sm leading-7 text-[#7c6b5e]">Nous finalisons la mise en service. Revenez prochainement pour créer votre espace.</p></div>:<AuthForm mode="register"/>}</div></main>}
