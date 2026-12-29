import React,{useRef,useState,useEffect} from 'react'
import '@material/web/menu/menu.js'
import type {MdMenu} from '@material/web/menu/menu.js'
import '@material/web/menu/menu-item.js'
import {languageChoices,names,codes,translate} from './language'
import {Icon} from './Icon'

export function LanguageMenu({lang,choose}:{lang:number;choose:(i:number)=>void}){
 const ref=useRef<MdMenu>(null)
 const [open,setOpen]=useState(false)
 useEffect(()=>{
  const menu=ref.current!
  const close=()=>setOpen(false)
  const outside=(e:PointerEvent)=>{if(menu.open&&!e.composedPath().includes(menu.parentElement!))menu.close()}
  const escape=(e:KeyboardEvent)=>{if(menu.open&&e.key==='Escape')menu.close()}
  menu.addEventListener('closed',close)
  window.addEventListener('pointerdown',outside,true)
  window.addEventListener('keydown',escape,true)
  return ()=>{
   menu.removeEventListener('closed',close)
   window.removeEventListener('pointerdown',outside,true)
   window.removeEventListener('keydown',escape,true)
  }
 },[])
 const title=translate(lang)('介面語言')
 return <div className="picker">
 <button id="locale-trigger" className="language" aria-label={title+' '+names[lang]} aria-haspopup="menu" aria-expanded={open}
 onClick={()=>{const menu=ref.current!;if(menu.open){menu.close()}else{setOpen(true);menu.show()}}}>
 <Icon name="language"/><span className="caption">{names[lang]}</span><Icon name="expand_more"/>
 </button>
 {React.createElement('md-menu',{ref,quick:true,anchor:'locale-trigger','aria-label':title,'y-offset':6},
 languageChoices.map(({name:v,i})=>React.createElement('md-menu-item',{key:i,lang:codes[i],className:i===lang?'chosen':'',onClick:()=>{choose(i);ref.current?.close()}},
 <span slot="headline">{v}</span>,i===lang?<span slot="end"><Icon name="check"/></span>:null)))}
 </div>
}
