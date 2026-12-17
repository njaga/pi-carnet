import {auth} from "@/auth";
import {redirect} from "next/navigation";
import {AppHeader} from "@/components/app-header";
import {DashboardClient} from "@/components/dashboard-client";
export const metadata={title:"Mes alias"};
export default async function Dashboard(){const session=await auth();if(!session?.user?.id)redirect("/login");return <div className="min-h-dvh"><AppHeader/><DashboardClient name={session.user.name||""}/></div>}
