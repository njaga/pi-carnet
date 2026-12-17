import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name:"PI CARNET",
    short_name:"PI CARNET",
    description:"Carnet local pour alias PI-SPI et QR codes, sans compte.",
    id:"/",start_url:"/",scope:"/",
    display:"standalone",
    background_color:"#fbf7ef",
    theme_color:"#fbf7ef",
    icons:[{src:"/icon.svg?v=5",sizes:"any",type:"image/svg+xml"},{src:"/icon-192.png?v=5",sizes:"192x192",type:"image/png"},{src:"/icon-512.png?v=5",sizes:"512x512",type:"image/png"}]
  };
}
