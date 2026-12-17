import type {NextConfig} from "next";
const nextConfig:NextConfig={
  reactStrictMode:true,
  poweredByHeader:false,
  async redirects(){
    return [
      ...["/dashboard","/login","/register","/forgot-password","/reset-password","/verify","/resend-verification"].map(source=>({source,destination:"/",permanent:false})),
      {source:"/settings",destination:"/?vue=reglages",permanent:false}
    ];
  },
  async headers(){
    return [{source:"/(.*)",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(self), microphone=(), geolocation=()"},
      {key:"Content-Security-Policy",value:"base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"},
      {key:"Strict-Transport-Security",value:"max-age=63072000; includeSubDomains; preload"}
    ]}];
  }
};
export default nextConfig;
