import type { Metadata } from "next";
import { primaryOrigin } from "./site-origin";
export const siteUrl = primaryOrigin;
export const appTitle = "PI CARNET | Carnet d’alias et de QR codes PI-SPI";
export const appDescription = "Regroupez vos alias PI-SPI et QR codes dans un carnet sans compte. Les codes restent sur votre appareil, avec une sauvegarde chiffrée à exporter.";
export const shareImage = { url: "/og-pi-carnet-qr.jpg", width: 1200, height: 630, alt: "PI CARNET : carnet d’alias et de QR codes, sans compte" };
export const publicPages = ["/", "/privacy", "/terms"] as const;
export function pageMetadata(path: (typeof publicPages)[number], title: string, description: string): Metadata {
  const url = new URL(path, siteUrl).href;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: "PI CARNET", locale: "fr_SN", url, title, description, images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}
