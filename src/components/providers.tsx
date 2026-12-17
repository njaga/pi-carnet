import {cn} from "@/lib/utils";

export const suggestions=["Wave","Orange Money","CBAO","Free Money","Ecobank","UBA","Banque Atlantique"];
const official:Record<string,string>={
  "wave":"wave",
  "orange money":"orange-money",
  "orange":"orange-money",
  "cbao":"cbao",
  "ecobank":"ecobank"
};

const frameStyles:Record<string,string>={
  wave:"bg-white",
  "orange-money":"bg-[#2a241d]",
  cbao:"bg-white",
  ecobank:"bg-white"
};

const imageStyles:Record<string,string>={
  wave:"max-h-[82%] max-w-[82%]",
  "orange-money":"max-h-[56%] max-w-[82%]",
  cbao:"max-h-[58%] max-w-[86%]",
  ecobank:"max-h-[44%] max-w-[88%]"
};

export function ProviderIcon({name,className}:{name:string;className?:string}){
  const key=official[name.trim().toLowerCase()];
  return (
    <span
      aria-label={`Logo ${name}`}
      className={cn(
        "relative inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#eadbc5] p-1.5 shadow-sm",
        key ? frameStyles[key] : "bg-white",
        className
      )}
    >
      {key ? (
        <img
          src={`/api/provider-logo?name=${key}`}
          alt={name}
          width={96}
          height={56}
          loading="lazy"
          referrerPolicy="no-referrer"
          className={cn("h-auto w-auto object-contain", imageStyles[key])}
        />
      ) : (
        <span className="text-[13px] font-extrabold tracking-tight text-[#5f3413]">{name.slice(0,2).toUpperCase()}</span>
      )}
    </span>
  );
}
