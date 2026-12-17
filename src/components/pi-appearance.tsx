"use client";
import {useEffect,useId,useMemo,useRef,useState,type KeyboardEvent,type ReactNode} from "react";
import {Banknote,Check,ChevronDown,Globe,Monitor,Moon,Search,Star,Sun} from "lucide-react";
import data from "@/lib/pi-participants.json";
import type { LocalCode } from "@/lib/local-vault";
export const THEME_KEY="pi-links-theme";
export type Theme="system"|"light"|"dark";
export const isTheme=(value:unknown):value is Theme=>value==="system"||value==="light"||value==="dark";
export const COUNTRIES=[["BJ","Bénin"],["BF","Burkina Faso"],["CI","Côte d’Ivoire"],["GW","Guinée-Bissau"],["ML","Mali"],["NE","Niger"],["SN","Sénégal"],["TG","Togo"]] as const;
type Institution={id:string;name:string;country:string;logo?:string};
const providers=(data as {items:Institution[]}).items;
export const countryName=(country?:string)=>COUNTRIES.find(c=>c[0]===country)?.[1];
const normalized=(value:string)=>value.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
export function Flag({country}:{country?:string}){
  const name=countryName(country);
  return name&&country?<img className="pl-flag" src={"/flags/"+country.toLowerCase()+".svg"} width={24} height={18} alt=""/>:null;
}
export function InstitutionIcon({code}:{code:Pick<LocalCode,"provider"|"providerId"|"country">}){
  const p=providers.find(v=>v.id===code.providerId&&v.country===code.country);
  const matching=code.provider ? providers.filter(v=>normalized(v.name)===normalized(code.provider)&&(!code.country||v.country===code.country)) : []; const fallback=[...new Set(matching.map(v=>v.logo).filter(Boolean))]; const waveAlias=/^wave(?: digital finance)?$/i.test(code.provider.trim()); const src=p?.logo||(waveAlias?"/institutions/wave.webp":undefined)||(fallback.length===1?fallback[0]:undefined);
  const [failed,setFailed]=useState<string>();
  const initials=(p?.name||code.provider).split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0,2).map(x=>x.slice(0,1)).join("").toUpperCase();
  return <span className="pl-institution">{src&&failed!==src?<img alt="" width={34} height={34} loading="lazy" src={src} onError={()=>setFailed(src)}/>:initials||<Banknote size={24}/>}</span>;
}
type SelectChoice = {value:string;label:string;icon?:ReactNode};
export function StyledSelect({label,value,options,onChange,className=""}:{label:string;value:string;options:SelectChoice[];onChange:(value:string)=>void;className?:string}){
  const id=useId(), root=useRef<HTMLDivElement>(null), trigger=useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false),[active,setActive]=useState(0);
  const selected=Math.max(0,options.findIndex(option=>option.value===value));
  const current=options[selected];
  const optionRef=useRef<(HTMLLIElement|null)[]>([]);
  useEffect(()=>{
    if(!open)return;
    const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    document.addEventListener("pointerdown",outside);
    return ()=>document.removeEventListener("pointerdown",outside);
  },[open]);
  useEffect(()=>{if(open)optionRef.current[active]?.scrollIntoView({block:"nearest",inline:"nearest"});},[active,open]);
  function choose(index:number){
    if(!options[index])return;
    onChange(options[index].value);setOpen(false);trigger.current?.focus({preventScroll:true});
  }
  function keys(event:KeyboardEvent<HTMLButtonElement>){
    const {key}=event;
    if(key==="Tab"){setOpen(false);return;}
    if(key==="Escape"&&open){event.preventDefault();event.stopPropagation();setOpen(false);return;}
    if(key==="ArrowDown"||key==="ArrowUp"||key==="Home"||key==="End"){
      event.preventDefault();
      const next=key==="Home"?0:key==="End"?options.length-1:Math.min(options.length-1,Math.max(0,(open?active:selected)+(open?(key==="ArrowDown"?1:-1):0)));
      setActive(next);setOpen(true);return;
    }
    if(key==="Enter"||key===" "){
      event.preventDefault();
      if(open)choose(active);else{setActive(selected);setOpen(true);}
      return;
    }
    if(key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      const q=normalized(key);const start=open?active:selected;
      for(let i=1;i<=options.length;i++){
        const index=(start+i)%options.length;
        if(normalized(options[index].label).startsWith(q)){event.preventDefault();setActive(index);setOpen(true);break;}
      }
    }
  }
  return <div className={`pl-picker ${className}`} ref={root} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setOpen(false);}}>
    <span id={id+"-label"} className="pl-picker-label">{label}</span>
    <button type="button" ref={trigger} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open?id+"-list":undefined} aria-activedescendant={open?id+"-"+active:undefined} aria-labelledby={id+"-label "+id+"-value"} className="pl-picker-trigger" onKeyDown={keys} onClick={()=>{if(!open)setActive(selected);setOpen(!open);}}>
      {current?.icon}<span id={id+"-value"}>{current?.label}</span><ChevronDown className="pl-picker-chevron" size={17} aria-hidden="true"/>
    </button>
    {open&&<ul id={id+"-list"} className="pl-picker-list" role="listbox" aria-labelledby={id+"-label"}>
      {options.map((option,index)=><li key={option.value} ref={element=>{optionRef.current[index]=element;}} id={id+"-"+index} role="option" aria-selected={index===selected} data-active={index===active} onMouseDown={e=>e.preventDefault()} onMouseEnter={()=>setActive(index)} onClick={()=>choose(index)}>
        {option.icon}<span>{option.label}</span>{index===selected&&<Check size={16} aria-hidden="true"/>}
      </li>)}
    </ul>}
  </div>;
}


export function CodeFields({country,provider,providerId,tag,favorite,onCountry,onProvider,onTag,onFavorite}:{country:string;provider:string;providerId:string;tag:string;favorite:boolean;onCountry:(v:string)=>void;onProvider:(name:string,id:string)=>void;onTag:(tag:string)=>void;onFavorite:(favorite:boolean)=>void}){
  const [filter,setFilter]=useState(""),[show,setShow]=useState(false);
  const list=useMemo(()=>{
    const q=normalized(filter.trim());
    return providers.filter(v=>(!country||v.country===country)&&(!q||normalized(v.name).includes(q)));
  },[country,filter]);
  return <>
    <div className="pl-field-grid">
      <StyledSelect label="Pays" value={country} options={[{value:"",label:"Non précisé",icon:<Globe size={18} aria-hidden="true"/>},...COUNTRIES.map(([value,label])=>({value,label,icon:<Flag country={value}/> }))]} onChange={value=>{onCountry(value);setFilter("");setShow(false);}}/>
      <label>Étiquette<input maxLength={48} value={tag} onChange={e=>onTag(e.target.value)} placeholder="Ex. Perso, Boutique"/></label>
    </div>
    <div className="pl-provider-field">
      <label>Établissement<span className="pl-provider-input"><input value={provider} maxLength={100} onFocus={()=>{setFilter("");setShow(true);}} onChange={e=>{onProvider(e.target.value,"");setFilter(e.target.value);setShow(true);}} placeholder="Ex. banque ou service mobile" aria-describedby="pl-provider-help" onKeyDown={e=>{if(e.key==="Escape"&&show){e.stopPropagation();setShow(false);}}}/><Search size={17} aria-hidden/></span></label>
      <p id="pl-provider-help">Choisissez un établissement PI-SPI ou saisissez son nom.</p>
      {show&&<div className="pl-provider-list" role="group" aria-label="Établissements proposés">
        {!list.length&&<p>Aucun résultat. Vous pouvez garder le nom saisi.</p>}
        {list.map(v=><button type="button" key={v.id} aria-pressed={providerId===v.id} onClick={()=>{onProvider(v.name,v.id);if(!country)onCountry(v.country);setShow(false);}}><InstitutionIcon code={{provider:v.name,providerId:v.id,country:v.country}}/><span>{v.name}<small>{countryName(v.country)}</small></span><Flag country={v.country}/></button>)}
        <button type="button" className="pl-outline" onClick={()=>setShow(false)}>Fermer les suggestions</button>
      </div>}
    </div>
    <label className="pl-switch-field"><span><Star size={17} aria-hidden/> Favori</span><input type="checkbox" checked={favorite} onChange={e=>onFavorite(e.target.checked)}/><span aria-hidden="true" className="pl-switch-track"/></label>
  </>;
}
export function ThemeControls({choice,onChange}:{choice:Theme;onChange:(mode:Theme)=>void}){
  return <section className="pl-card pl-setting pl-theme-setting"><span className="pl-setting-icon"><Sun size={22}/></span><div><h2>Apparence</h2><p>Le thème choisi reste sur cet appareil.</p><div className="pl-theme-options" role="group" aria-label="Thème de Pi Links">
    <button type="button" aria-pressed={choice==="light"} onClick={()=>onChange("light")}><Sun size={17}/> Clair</button><button type="button" aria-pressed={choice==="dark"} onClick={()=>onChange("dark")}><Moon size={17}/> Sombre</button><button type="button" aria-pressed={choice==="system"} onClick={()=>onChange("system")}><Monitor size={17}/> Système</button>
  </div></div></section>;
}



