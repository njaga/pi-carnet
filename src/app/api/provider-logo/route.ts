/**
 * Brand logos are loaded server-side from the respective provider's own website.
 * We do not commit or redistribute their trademarked artwork under the app's MIT license.
 * Known providers only: the URL cannot be supplied by clients (no open proxy / SSRF).
 */
const logos:Record<string,{url?:string; mime:string; fallback?:string}>= {
  "wave":{url:"https://www.wave.com/img/terms/logo.png",mime:"image/png"},
  "orange-money":{url:"https://www.orange.sn/sites/default/files/images/orange-money-white.svg",mime:"image/svg+xml"},
  "cbao":{url:"https://cbaobank.com/themes/cbao/logo.png",mime:"image/png"},
  "ecobank":{mime:"image/svg+xml",fallback:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 48"><rect width="160" height="48" rx="11" fill="#1C5AA6"/><text x="80" y="30" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#ffffff">Ecobank</text></svg>`}
};
const headers={"Cache-Control":"public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400","X-Content-Type-Options":"nosniff"};
function genericFallback(label:string){
  const safe=label.toUpperCase().slice(0,2).replace(/[^A-Z0-9]/g,"");
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#f8edda"/><text x="32" y="39" font-family="Arial,sans-serif" font-weight="bold" font-size="22" text-anchor="middle" fill="#5f3413">${safe}</text></svg>`;
  return new Response(svg,{status:200,headers:{...headers,"Content-Type":"image/svg+xml; charset=utf-8"}});
}
function providerFallback(key:string){
  const item=logos[key];
  if(item?.fallback){
    return new Response(item.fallback,{status:200,headers:{...headers,"Content-Type":"image/svg+xml; charset=utf-8"}});
  }
  return genericFallback(key);
}
export const runtime="nodejs";
export async function GET(request:Request){
  const key=new URL(request.url).searchParams.get("name")||"";
  const item=logos[key];
  if(!item) return genericFallback(key);
  if(!item.url) return providerFallback(key);
  try {
    const response=await fetch(item.url,{redirect:"error",signal:AbortSignal.timeout(3500),headers:{"Accept":"image/png,image/svg+xml"},next:{revalidate:86400}});
    const mime=response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if(!response.ok || mime!==item.mime || Number(response.headers.get("content-length")||0)>150000) return providerFallback(key);
    const bytes=await response.arrayBuffer();
    if(!bytes.byteLength||bytes.byteLength>150000)return providerFallback(key);
    return new Response(bytes,{headers:{...headers,"Content-Type":item.mime}});
  }catch{return providerFallback(key)}
}
