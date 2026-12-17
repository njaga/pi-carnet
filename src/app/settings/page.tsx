import {auth} from "@/auth";
import {redirect} from "next/navigation";
import {AppHeader} from "@/components/app-header";
import {SettingsClient} from "@/components/settings-client";
export const metadata={title:"Mon profil"};
export default async function Settings(){const session=await auth();if(!session?.user?.id)redirect("/login");return <div className="min-h-dvh"><AppHeader/><SettingsClient/></div>}
