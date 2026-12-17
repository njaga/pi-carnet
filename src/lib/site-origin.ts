export const primaryOrigin = "https://pi-carnet.ndiagandiaye.com";
export const legacyOrigin = "https://pi-links.ndiagandiaye.com";
export const projectGithub = "https://github.com/njaga/pi-carnet";

export function getLegacyMove(hostname: string, pathname: string, params: URLSearchParams) {
  if (hostname !== new URL(legacyOrigin).hostname) return null;
  if (pathname === "/" || ["/privacy", "/terms", "/sitemap.xml", "/settings"].includes(pathname)) {
    const target = new URL(pathname, primaryOrigin);
    if (pathname === "/" && params.get("vue") === "reglages") target.searchParams.set("vue", "reglages");
    return { destination: target.href, status: pathname === "/" || pathname === "/settings" ? 307 : 308 } as const;
  }
  return null;
}

export function isPiCarnetPushOrigin(origin: string | null, configuredOrigin: string, host: string | null) {
  if (!origin) return false;
  if (origin === configuredOrigin) return true;
  if (configuredOrigin !== legacyOrigin && configuredOrigin !== primaryOrigin) return false;
  return (origin === legacyOrigin || origin === primaryOrigin) &&
    new URL(origin).host === host?.toLowerCase();
}
