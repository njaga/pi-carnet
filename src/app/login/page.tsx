import {isDatabaseConfigured} from "@/lib/db";
import {Brand} from "@/components/brand";
import {AuthForm} from "@/components/auth-form";
import {SetupPending} from "@/components/setup-pending";
import {auth} from "@/auth";
import {redirect} from "next/navigation";
export const metadata={title:"Connexion"};
export default async function Login(){if(await auth()) redirect("/dashboard");return <main className="min-h-dvh px-5 py-8"><div className="mx-auto max-w-[460px]"><Brand/>{!isDatabaseConfigured()?<SetupPending/>:<AuthForm mode="login"/>}</div></main>}
