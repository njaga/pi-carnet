import type {Metadata,Viewport} from "next";
import "./globals.css";
export const metadata:Metadata={title:{default:"Pi Links — Carnet local de codes de paiement",template:"%s · Pi-links"},description:"Retrouvez vos alias et QR codes. Sans compte, avec vos données conservées sur votre téléphone.",applicationName:"Pi-links",robots:{index:true,follow:true},icons:{icon:"/icon.svg?v=3",apple:"/apple-touch-icon.png?v=3"}};
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#fbf7ef"};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="fr"><body>{children}</body></html>}

