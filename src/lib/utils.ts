import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function initials(name: string) { return name.trim().split(/\s+/).slice(0,2).map(s=>s.charAt(0)).join("").toUpperCase() || "P"; }
export function cleanSlug(value: string) { return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0,30); }
export function publicUrl(slug: string) { const base=(process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, ""); return base ? `${base}/${slug}` : `/${slug}`; }
