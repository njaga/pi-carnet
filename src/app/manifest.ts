import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name:"Pi Links",
    short_name:"Pi Links",
    description:"Tous vos moyens de paiement au même endroit.",
    id:"/",start_url:"/",scope:"/",
    display:"standalone",
    background_color:"#fbf7ef",
    theme_color:"#fbf7ef",
    icons:[{src:"/icon.svg?v=3",sizes:"any",type:"image/svg+xml"},{src:"/icon-192.png?v=3",sizes:"192x192",type:"image/png"},{src:"/icon-512.png?v=3",sizes:"512x512",type:"image/png"}]
  };
}

