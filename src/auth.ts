import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/lib/schema";
import { clientAddress, rateLimit } from "@/lib/request-security";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost:true,
  session:{strategy:"jwt",maxAge:7*24*3600},
  pages:{signIn:"/login"},
  providers:[Credentials({
    credentials:{email:{label:"E-mail",type:"email"},password:{label:"Mot de passe",type:"password"}},
    async authorize(credentials, request){
      const email=typeof credentials.email==="string"?credentials.email.trim().toLowerCase():"";
      const password=typeof credentials.password==="string"?credentials.password:"";
      if(!email || !password || email.length>160 || password.length>128) return null;
      try {
        const ip=clientAddress(request.headers);
        await rateLimit("login-ip",ip,35,15*60_000);
        await rateLimit("login-account",email,15,15*60_000);
        const db=await getDb();
        const account=await db.select().from(users).where(eq(users.email,email)).get();
        if(!account || !account.verifiedAt || !(await bcrypt.compare(password,account.passwordHash))) return null;
        return {id:account.id,name:account.name,email:account.email,sessionVersion:account.sessionVersion};
      }catch{return null;}
    }
  })],
  callbacks:{
    async jwt({token,user}){
      if(user?.id){token.sub=user.id;token.sessionVersion=user.sessionVersion??0;return token;}
      if(!token.sub)return null;
      try {
        const db=await getDb();
        const account=await db.select({sessionVersion:users.sessionVersion}).from(users).where(eq(users.id,token.sub)).get();
        if(!account || account.sessionVersion!==token.sessionVersion)return null;
        return token;
      } catch {return null;}
    },
    session({session,token}){if(session.user && token.sub)session.user.id=token.sub;return session;}
  }
});
