"use client";

import {useEffect,useRef, type RefObject} from "react";
import {gsap} from "gsap";

const motionAllowed = "(prefers-reduced-motion: no-preference)";

export function useCarnetMotion(scope:RefObject<HTMLElement|null>,view:string,ready:boolean,locked:boolean){
  const previous=useRef<string|undefined>(undefined);
  useEffect(()=>{
    const root=scope.current;
    if(!root||!ready||locked)return;
    const first=previous.current===undefined;
    previous.current=view;
    const media=gsap.matchMedia(root);
    media.add(motionAllowed,()=>{
      const heading=root.querySelector(".pl-heading");
      const panels=[...root.querySelectorAll(".pl-empty, .pl-entry, .pl-setting")].slice(0,6);
      const timeline=gsap.timeline({defaults:{ease:"power2.out",clearProps:"opacity,transform"}});
      if(heading)timeline.fromTo(heading,{opacity:.9,y:first?6:4},{opacity:1,y:0,duration:.2},0);
      if(panels.length)timeline.fromTo(panels,{opacity:.84,y:9},{opacity:1,y:0,duration:.28,stagger:.034},.035);
    });
    return ()=>media.revert();
  },[scope,view,ready,locked]);
}

export function useCarnetDialogMotion(open:boolean){
  useEffect(()=>{
    if(!open)return;
    let media: ReturnType<typeof gsap.matchMedia>|undefined;
    const frame=requestAnimationFrame(()=>{
      const active=document.querySelector<HTMLElement>(".pl-dialog[data-state='open']");
      if(!active)return;
      media=gsap.matchMedia(active);
      media.add(motionAllowed,()=>{
        gsap.fromTo(active,{opacity:.84,y:10,scale:.988},{opacity:1,y:0,scale:1,duration:.24,ease:"power2.out",clearProps:"opacity,transform"});
      });
    });
    return ()=>{cancelAnimationFrame(frame);media?.revert();};
  },[open]);
}
