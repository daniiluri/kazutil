import {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {SAMPLE, DEMO_WORDS, pickText, isExplanation, type Explanation, type Language, type Pick} from './reader'
import {messages, errorKey, type Copy, type ErrorKey} from './locale'
import {Connection,useHealth,repo} from './Connection'
import {BrandMark,MarginArt,Arrow} from './Art'
import './style.css'

const same=(a:Pick|null,b:Pick|null)=>a?.start===b?.start&&a?.end===b?.end&&a?.context===b?.context
function useLanguage(key:string):[Language,(v:Language)=>void]{
  const [language,setLanguage]=useState<Language>(()=>{try{return localStorage.getItem(key)==='en'?'en':'ru'}catch{return 'ru'}})
  return [language,v=>{setLanguage(v);try{localStorage.setItem(key,v)}catch{/* Reader works without storage. */}}]
}
function App(){
  const [ui,setUi]=useLanguage('kazutil:v2:ui'),[language,setLanguage]=useLanguage('kazutil:v2:answer')
  const c=messages[ui], {health,checking,refresh}=useHealth()
  const [text,setText]=useState(SAMPLE), [chosen,setChosen]=useState<Pick|null>(null)
  const [busy,setBusy]=useState(false),[error,setError]=useState<ErrorKey|null>(null)
  const [answer,setAnswer]=useState<{word:string;lang:Language;data:Explanation}|null>(null)
  const reader=useRef<HTMLTextAreaElement>(null), result=useRef<HTMLElement>(null), active=useRef<AbortController|null>(null)
  useEffect(()=>()=>active.current?.abort(),[])
  useEffect(()=>{document.documentElement.lang=ui;document.title=c.title;document.querySelector('meta[name="description"]')?.setAttribute('content',c.description)},[ui,c])
  function clear(){const ctl=active.current;active.current=null;ctl?.abort();setBusy(false);setError(null);setAnswer(null)}
  function choose(next:Pick|null){if(!same(next,chosen)){clear();setChosen(next)}}
  function sampleWord(word:string){const at=text.indexOf(word);if(at<0)return;reader.current?.focus();reader.current?.setSelectionRange(at,at+word.length);choose(pickText(text,at,at+word.length))}
  async function explain(){
    if(!chosen||busy)return
    clear()
    if([...chosen.selection].length>500||[...chosen.context].length>3000){setError('invalid_input');return}
    const ctl=new AbortController();active.current=ctl;setBusy(true)
    const timer=window.setTimeout(()=>ctl.abort('timeout'),65000)
    try{
      const r=await fetch('/explain',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,body:JSON.stringify({selection:chosen.selection,context:chosen.context,language})})
      const j=await r.json().catch(()=>null)
      if(active.current!==ctl)return
      if(!r.ok){setError(errorKey(j?.code,r.status));return}
      if(!isExplanation(j)){setError('bad_output');return}
      setAnswer({word:chosen.selection,lang:language,data:j})
      if(matchMedia('(max-width:680px)').matches)requestAnimationFrame(()=>{if(result.current&&result.current.getBoundingClientRect().top>innerHeight*.7)result.current.scrollIntoView({block:'start'})})
    }catch{if(active.current===ctl)setError(ctl.signal.aborted?'provider_timeout':'network')}
    finally{clearTimeout(timer);if(active.current===ctl){setBusy(false);active.current=null}}
  }
  const sample=text===SAMPLE
  const privacy=health?.provider==='demo'?c.demoPrivacy:health?c.hostedPrivacy:c.unknownPrivacy
  return <><a className="skip" href="#passage">{c.skip}</a><header className="top"><div className="top-inner"><div className="brand"><BrandMark/><span>KazUtil</span></div><span className="line"/><span className="brand-caption">{c.brand}</span>
    <label className="ui-lang"><span>{c.uiShort}</span><select id="ui-language" aria-label={c.uiLanguage} value={ui} onChange={e=>setUi(e.target.value as Language)}><option value="ru" lang="ru">Русский</option><option value="en" lang="en">English</option></select></label>
    </div></header><main>
    <section className="hero"><div><div className="eyebrow"><span className="dash"/>{c.eyebrow}</div><h1>{c.hero}<span>.</span></h1><p>{c.intro}</p></div><MarginArt/></section>
    <div className="workspace"><section className="card reader"><div className="cap"><span>01 <b>/</b> {c.reader}</span><span lang="kk">Қазақша</span></div>
    <div className="inside"><label className="title" htmlFor="passage">{c.yourText}</label><p id="read-help" className="help">{c.tip}</p>
    <textarea id="passage" ref={reader} lang="kk" spellCheck={false} value={text} aria-describedby="read-help" placeholder={c.placeholder} onChange={e=>{clear();setChosen(null);setText(e.target.value)}} onSelect={e=>{const el=e.currentTarget;choose(pickText(el.value,el.selectionStart,el.selectionEnd))}} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();void explain()}}}/>
    <div className="under"><span>{c.count} {Array.from(text).length.toLocaleString(ui)}</span><button id="load-sample" className="link-btn" disabled={sample} onClick={()=>{clear();setChosen(null);setText(SAMPLE)}}>{c.reset}</button></div>
    {sample&&<div className="chips"><span>{c.tryWord}</span>{DEMO_WORDS.map(w=><button key={w} lang="kk" aria-pressed={chosen?.selection===w} onClick={()=>sampleWord(w)}>{w}</button>)}</div>}</div>
    <div className="actions"><div className="selected"><small>{c.selected}</small><span lang={chosen?'kk':ui}>{chosen?.selection||c.nothing}</span></div><button id="explain" className="primary" title={c.shortcut} aria-keyshortcuts="Control+Enter Meta+Enter" disabled={!chosen||busy} onClick={explain}>{busy?c.busy:c.explain}<Arrow/></button></div></section>
    <section ref={result} className="card result" aria-label={c.resultRegion}><div className="cap"><span>02 <b>/</b> {c.notes}</span><label className="answer-lang"><span>{c.languageShort}</span><select id="answer-language" value={language} aria-label={c.answerLanguage} onChange={e=>{clear();setLanguage(e.target.value as Language)}}><option value="ru">{c.ru}</option><option value="en">{c.en}</option></select></label></div>
    <div className="inside output" aria-live="polite" aria-busy={busy}>
    {busy?<div className="blank"><span className="spool" aria-hidden="true"/><h2>{c.waiting}</h2><p>{c.waitingHint}</p><button className="link-btn" onClick={clear}>{c.cancel}</button></div>:
    error?<div role="alert" className="feedback"><span className="kicker">{c.note}</span><h2>{c.noAnswer}</h2><p>{c[error]}</p></div>:
    answer?<Result answer={answer} c={c}/>:<div className="blank"><span className="glyph" aria-hidden="true">Ә</span><h2>{c.emptyTitle}</h2><p>{c.emptyBody}</p></div>}
    </div></section></div>
    <p className="privacy"><span className="privacy-dot" aria-hidden="true"/><span>{privacy} {health?.provider==='demo'&&<a className="connect-link" href={repo+'FREE_API.md'} target="_blank" rel="noreferrer">{c.connect} <Arrow/></a>}</span></p>
    <Connection c={c} health={health} checking={checking} refresh={refresh}/>
    <footer><span>KazUtil</span><span>{c.footer}</span></footer></main></>
}
function Result({answer:{word,lang,data},c}:{answer:{word:string;lang:Language;data:Explanation};c:Copy}){
  return <article><div className="kicker">{c.translation} <span>· {data.source==='demo'?c.demoAnswer:c.aiAnswer}</span></div><span className="lemma" lang="kk">{word}</span><h2 className="translation" lang={lang}>{data.translation}</h2><section><h3>{c.grammar}</h3><p lang={lang}>{data.grammar}</p></section>
    {!!data.morphology.length&&<section><h3>{c.morphology}</h3><dl>{data.morphology.map((x,i)=><div key={i}><dt lang="kk">{x.part}</dt><dd lang={lang}>{x.meaning}</dd></div>)}</dl></section>}
    {!!data.vocabulary.length&&<section><h3>{c.vocabulary}</h3><dl>{data.vocabulary.map((x,i)=><div key={i}><dt lang="kk">{x.word}</dt><dd lang={lang}>{x.meaning}</dd></div>)}</dl></section>}
    {!!data.examples.length&&<section><h3>{c.examples}</h3>{data.examples.map((x,i)=><blockquote key={i}><span lang="kk">{x.kazakh}</span><span lang={lang}>{x.translation}</span></blockquote>)}</section>}</article>
}
createRoot(document.getElementById('root')!).render(<App/>)
