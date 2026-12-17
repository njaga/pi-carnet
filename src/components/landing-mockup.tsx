import {Brand} from "@/components/brand";
import {ProviderIcon} from "@/components/providers";
import {Copy,ExternalLink,Globe2,LayoutGrid,LockKeyhole,Plus,Search,Settings2,ShieldCheck,Star} from "lucide-react";

const previewMethods=[
  {provider:"Wave",label:"Principal",alias:"•••• •••• 6184",favorite:true,share:true},
  {provider:"Orange Money",label:"Professionnel",alias:"•••• •••• 3902",favorite:false,share:true},
  {provider:"CBAO",label:"Personnel",alias:"•••• •••• 7715",favorite:false,share:false},
];

function AliasPreview({provider,label,alias,favorite,share}:{provider:string;label:string;alias:string;favorite:boolean;share:boolean}){
  return <div className="min-w-0 rounded-[15px] border border-[#eee9e1] bg-white px-4 py-3.5 shadow-[0_3px_12px_rgba(55,40,25,.03)]">
    <div className="flex min-w-0 items-center gap-3">
      <ProviderIcon name={provider} className="!size-10 !rounded-[12px] !border-[#eeeae3]"/>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold tracking-[-.02em] text-[#322820]">{provider}</p>
        <p className="mt-0.5 truncate text-[11px] text-[#93877a]">{label} · Sénégal</p>
      </div>
      <Star size={15} className={favorite?"fill-[#e5a900] text-[#e5a900]":"text-[#d5cbbd]"}/>
    </div>
    <div className="mt-3 flex items-center gap-3 rounded-[9px] bg-[#faf9f7] px-3 py-2.5">
      <span className="min-w-0 flex-1 truncate font-mono text-[11px] font-medium text-[#756a5d]">{alias}</span>
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#755634] shadow-[0_1px_3px_#2718090d]"><Copy size={13}/></span>
    </div>
    <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium">
      {share?<><span className="size-1.5 rounded-full bg-[#58936c]"/><span className="text-[#568166]">Visible sur mon profil</span></>:<><LockKeyhole size={11} className="text-[#928779]"/><span className="text-[#928779]">Privé</span></>}
    </div>
  </div>
}

function PublicMiniCard(){
  return <div className="w-[244px] overflow-hidden rounded-[21px] border border-[#ece5d8] bg-white shadow-[0_18px_50px_rgba(34,24,14,.17)]">
    <div className="flex items-center justify-between border-b border-[#f0ebe3] px-4 py-3">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#6e5941]"><Globe2 size={12}/> Profil public</div>
      <ExternalLink size={12} className="text-[#98836b]"/>
    </div>
    <div className="px-4 py-4">
      <div className="flex items-center gap-2.5">
        <div className="flex size-10 items-center justify-center rounded-[12px] bg-[#f5ead2] text-sm font-extrabold text-[#643d11]">AD</div>
        <div><div className="text-[12px] font-bold text-[#382a1d]">Awa Diop</div><div className="mt-0.5 text-[10px] text-[#948577]">pi-links.vercel.app/awa</div></div>
      </div>
      <div className="mt-4 text-[10px] font-semibold text-[#7c6b5e]">Recevoir un paiement</div>
      <div className="mt-2 space-y-1.5">
        {previewMethods.filter(x=>x.share).map(x=><div key={x.provider} className="flex items-center gap-2 rounded-xl border border-[#f1ebe2] px-2 py-1.5"><ProviderIcon name={x.provider} className="!size-7 !rounded-[8px] !p-0.5"/><span className="min-w-0 flex-1 truncate text-[10px] font-semibold text-[#514034]">{x.provider}</span><Copy size={12} className="text-[#8d7860]"/></div>)}
      </div>
    </div>
  </div>
}

export function LandingMockup(){
  return <div className="relative mx-auto w-full max-w-[1120px]" aria-label="Aperçu illustratif de PI CARNET sur ordinateur et mobile">
    {/* Responsive application mockup: desktop-sized product UI, not a stock illustration. */}
    <div className="relative overflow-hidden rounded-[18px] border border-[#e3ddd1] bg-[#fcfaf6] shadow-[0_30px_90px_rgba(60,40,17,.17)] sm:rounded-[24px]">
      <div className="flex h-10 items-center gap-3 border-b border-[#eee8dd] bg-[#f4f0e9] px-4">
        <div className="flex shrink-0 gap-1.5"><span className="size-2.5 rounded-full bg-[#d9a69d]"/><span className="size-2.5 rounded-full bg-[#e4c48d]"/><span className="size-2.5 rounded-full bg-[#a8c4a5]"/></div>
        <div className="mx-auto flex h-6 w-48 max-w-[52%] items-center justify-center rounded-md border border-[#eae2d7] bg-white text-[10px] text-[#9c8e7e] sm:w-64">pi-links.vercel.app/dashboard</div>
        <div className="w-11 shrink-0"/>
      </div>

      <div className="grid min-h-[395px] grid-cols-1 sm:min-h-[456px] sm:grid-cols-[178px_1fr] lg:grid-cols-[206px_1fr]">
        <aside className="hidden flex-col border-r border-[#f0e9dc] bg-[#fdfcf9] px-4 py-5 sm:flex">
          <Brand small/>
          <div className="mt-8 flex flex-col gap-1.5 text-xs font-semibold">
            <div className="flex items-center gap-2.5 rounded-xl bg-[#f9edd0] px-3 py-3 text-[#633c0e]"><LayoutGrid size={15}/> Mes alias</div>
            <div className="flex items-center gap-2.5 rounded-xl px-3 py-3 text-[#9e9181]"><Star size={15}/> Favoris</div>
            <div className="flex items-center gap-2.5 rounded-xl px-3 py-3 text-[#9e9181]"><Globe2 size={15}/> Profil public</div>
          </div>
          <div className="mt-auto flex items-center gap-2 border-t border-[#efe9de] px-2 pt-4 text-[11px] text-[#968a7c]"><Settings2 size={15}/> Paramètres</div>
        </aside>

        <div className="min-w-0 bg-[#fbfaf8] px-4 py-5 sm:px-5 sm:py-6 lg:px-8">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#a59682]">Mon espace</p>
              <h3 className="mt-1 text-[22px] font-extrabold tracking-[-.06em] text-[#34261a] sm:text-[25px]">Mes alias <span className="font-medium text-[#b5a390]">(3)</span></h3>
              <p className="mt-1 text-[11px] text-[#938779]">Tous vos moyens de paiement, au même endroit.</p>
            </div>
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#59310c] text-white sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3"><Plus size={15}/><span className="hidden text-[11px] font-bold sm:inline">Ajouter</span></div>
          </div>

          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex w-fit rounded-lg border border-[#eee6d9] bg-white p-1 text-[10px] font-semibold text-[#938679]"><span className="rounded-[5px] bg-[#f5ead7] px-3 py-1.5 text-[#6c481e]">Tous</span><span className="px-3 py-1.5">Favoris</span><span className="px-3 py-1.5">Partagés</span></div>
            <div className="flex h-9 w-full items-center gap-2 rounded-lg border border-[#eae4da] bg-white px-3 text-[11px] text-[#afa392] sm:max-w-[205px]"><Search size={13}/> Rechercher un alias</div>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {previewMethods.map(x=><AliasPreview key={x.provider} {...x}/>)}
            <div className="hidden flex-col items-center justify-center rounded-[15px] border border-dashed border-[#dfd0b8] bg-[#fffdf9] px-4 py-5 text-center lg:flex">
              <div className="flex size-9 items-center justify-center rounded-xl bg-[#f9efd9] text-[#986c20]"><Plus size={17}/></div>
              <div className="mt-3 text-[11px] font-semibold text-[#6d5940]">Ajouter un moyen de paiement</div>
              <div className="mt-1 text-[10px] text-[#aaa092]">Alias et QR code</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Public profile view appears alongside the real dashboard preview, without hiding its contents. */}
    <div className="absolute -bottom-14 right-5 hidden lg:block xl:-right-6"><PublicMiniCard/></div>
    <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#918273] lg:justify-start"><ShieldCheck size={13}/> Aperçu de l’interface — données fictives</div>
  </div>
}
