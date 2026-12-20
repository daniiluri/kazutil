import { useCallback, useEffect, useRef, useState } from 'react'
import {Arrow,Chevron} from './Art'
import type { Copy } from './locale'
export type Health = {provider:'demo'|'gemini'|'hosted'; status:'ready'|'unchecked'|'unavailable'; model?:string|null; code?:string|null}
export function useHealth(){
  const [health,setHealth]=useState<Health|null>(null), [checking,setChecking]=useState(true)
  const current=useRef<AbortController|null>(null)
  const refresh=useCallback(async()=>{
    current.current?.abort()
    const ctl=new AbortController();current.current=ctl;setChecking(true)
    const timer=window.setTimeout(()=>ctl.abort(),8000)
    try{const r=await fetch('/health',{signal:ctl.signal,cache:'no-store'});const v=r.ok?await r.json():null
      if(current.current===ctl)setHealth(v&&['demo','gemini','hosted'].includes(v.provider)&&['ready','unchecked','unavailable'].includes(v.status)?v:null)
    }catch{if(current.current===ctl)setHealth(null)}
    finally{clearTimeout(timer);if(current.current===ctl){current.current=null;setChecking(false)}}
  },[])
  useEffect(()=>{void refresh();return()=>{const ctl=current.current;current.current=null;ctl?.abort()}},[refresh])
  return {health,checking,refresh}
}
export const repo = 'https://github.com/daniiluri/kazutil/blob/feat/kazutil-reader/'
export function Connection({c,health,checking,refresh}:{c:Copy;health:Health|null;checking:boolean;refresh:()=>void}){
  const badge=health?c[health.provider]:checking?c.checking:c.unknown
  return <details id="provider-help" className="connection"><summary>
    <span className="status-wrap"><i className={'indicator '+(health?.status==='ready'?'ready':'')}/><b id="provider-status">{badge}</b>{health?.status==='unavailable'&&<span> · {c.unavailable}</span>}</span>
    <span className="summary-title">{c.setup} <Chevron/></span></summary>
    <div className="connection-body">
    <div className="provider-meta" role="status">{health&&<span>{c[health.status]}{health.model&&<> · {c.model}: {health.model}</>}</span>}<button id="refresh-health" className="link-btn" disabled={checking} onClick={refresh}>{checking?c.checking:c.check}</button></div>
    {health?.status==='unavailable'&&<p className="inline-warning">{health.code==='api_key_missing'?c.api_key_missing:c.provider_unavailable}</p>}
    <div className="guides"><div><h3>{c.freeTitle}</h3><p>{c.freeBody}</p><a id="provider-guide" href={repo+'FREE_API.md'} target="_blank" rel="noreferrer">{c.guide} <Arrow/></a></div>
    <div><h3>{c.cloudTitle}</h3><code className="command" dir="ltr">python3 run.py --gemini</code><p>{c.cloudBody}</p><a href={repo+'README.md'} target="_blank" rel="noreferrer">{c.config} <Arrow/></a></div></div></div></details>
}
