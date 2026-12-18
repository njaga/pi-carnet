import type { Metadata, Viewport } from "next";
import { appDescription, appTitle, siteUrl } from "@/lib/site-seo";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: appTitle, template: "%s | PI CARNET" },
  description: appDescription,
  applicationName: "PI CARNET",
  icons: { icon: "/icon.svg?v=5", apple: "/apple-touch-icon.png?v=5" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fbf7ef" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
