import type { Metadata, Viewport } from "next";
import { appDescription, appTitle, siteUrl } from "@/lib/site-seo";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: appTitle, template: "%s | Pi Links" },
  description: appDescription,
  applicationName: "Pi Links",
  icons: { icon: "/icon.svg?v=3", apple: "/apple-touch-icon.png?v=3" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fbf7ef" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
