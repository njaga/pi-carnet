import { LocalCarnet } from "@/components/local-carnet";
import { appDescription, appTitle, pageMetadata, shareImage, siteUrl } from "@/lib/site-seo";
export const metadata = pageMetadata("/", appTitle, appDescription);
const schema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "PI CARNET",
  url: siteUrl + "/",
  description: appDescription,
  image: new URL(shareImage.url, siteUrl).href,
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  inLanguage: "fr",
  isAccessibleForFree: true,
};
export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <LocalCarnet />
  </>;
}
