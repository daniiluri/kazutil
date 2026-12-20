import {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import {SAMPLE, DEMO_WORDS, pickText, isExplanation, type Explanation, type Language, type Pick} from './reader'
import './style.css'

function Mark({small = false}: {small?: boolean}) {
  return <svg width={small?27:34} height={small?27:34} aria-hidden="true" viewBox="0 0 34 34" fill="none"><rect width="34" height="34" rx="9" fill="#263e35"/><path d="M8 10.4c3.5-.7 6.5.2 9 2.2 2.5-2 5.5-2.9 9-2.2v12.4c-3.4-.6-6.6.1-9 2.1-2.4-2-5.6-2.7-9-2.1V10.4Z" stroke="#f8f6ec" strokeWidth="1.5" strokeLinejoin="round"/><path d="M17 12.8v11.5" stroke="#f8f6ec" strokeWidth="1.4"/></svg>
}
function Arrow() {return <span aria-hidden="true">↗</span>}
const same = (a:Pick|null,b:Pick|null) => a?.start===b?.start && a?.end===b?.end && a?.context===b?.context
function App(){
  const [text,setText]=useState(SAMPLE), [chosen,setChosen]=useState<Pick|null>(null)
  const [language,setLanguage]=useState<Language>('ru'), [mode,setMode]=useState<'demo'|'ai'|'unknown'>('unknown')
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  const [answer,setAnswer]=useState<{word:string;lang:Language;data:Explanation}|null>(null)
  const reader=useRef<HTMLTextAreaElement>(null), active=useRef<AbortController|null>(null)
  useEffect(()=>{ const ctl=new AbortController();fetch('/health',{signal:ctl.signal}).then(r=>r.ok?r.json():null).then(j=>{if(j?.mode==='demo'||j?.mode==='ai')setMode(j.mode)}).catch(()=>{});return ()=>{ctl.abort();active.current?.abort()}},[])
  function clearResponse(){active.current?.abort(); active.current=null;setBusy(false);setError('');setAnswer(null)}
  function choose(next:Pick|null){if(same(next,chosen))return;clearResponse();setChosen(next)}
  function chooseWord(word:string){const at=text.indexOf(word);if(at<0)return;reader.current?.focus();reader.current?.setSelectionRange(at,at+word.length);choose(pickText(text,at,at+word.length))}
  async function explain(){
    if(!chosen||busy)return
    clearResponse()
    const ctl=new AbortController();active.current=ctl;setBusy(true)
    const timer=window.setTimeout(()=>ctl.abort('timeout'),65000)
    try{
      const r=await fetch('/explain',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctl.signal,body:JSON.stringify({selection:chosen.selection,context:chosen.context,language})})
      const j=await r.json().catch(()=>null)
      if(!r.ok)throw new Error(typeof j?.detail==='string'?j.detail:r.status===422?'This selection could not be explained. Try a shorter word or phrase.':'The explanation service is unavailable. Check that the backend is running and try again.')
      if(!isExplanation(j))throw new Error('The service returned an incomplete explanation. Please try again.')
      if(active.current===ctl){setAnswer({word:chosen.selection,lang:language,data:j});setMode(j.source)}
    }catch(e){if(active.current===ctl){setError(ctl.signal.aborted?'The request timed out. Please try again.':(e instanceof Error&&!(e instanceof TypeError)?e.message:'Could not reach the backend. Start the API, then try again.'))}}
    finally{clearTimeout(timer);if(active.current===ctl){setBusy(false);active.current=null}}
  }
  const sample=text===SAMPLE
  return <><header className="top"><div className="top-inner"><div className="brand"><Mark/><span>KazUtil</span></div><span className="line"></span><span className="brand-caption">Reading studio</span><span className="mode"><i className={mode}/>{mode==='demo'?'Curated demo':mode==='ai'?'AI mode':'Reader'}</span></div></header>
  <main><section className="intro"><div className="eyebrow"><span className="dash"/> LANGUAGE TOOLS <span className="slash">/</span> ҚАЗАҚША</div><h1>Kazakh reader<span>.</span></h1><p>Understand the meaning and grammar of a word without leaving the sentence.</p></section>
  <div className="workspace"><section className="card reader"><div className="cap"><span>01 <b>/</b> READER</span><span lang="kk">Қазақша</span></div>
    <div className="inside"><label className="title" htmlFor="passage">Your passage</label><p id="read-help" className="help">Paste Kazakh text, then highlight a word or phrase.</p>
    <textarea id="passage" ref={reader} lang="kk" spellCheck={false} value={text} aria-describedby="read-help" placeholder="Қазақша мәтінді осында қойыңыз…" onChange={e=>{clearResponse();setChosen(null);setText(e.target.value)}} onSelect={e=>{const el=e.currentTarget;choose(pickText(el.value,el.selectionStart,el.selectionEnd))}}/>
    <div className="under"><span>{Array.from(text).length.toLocaleString()} characters</span><button className="text-btn" disabled={sample} onClick={()=>{clearResponse();setChosen(null);setText(SAMPLE)}}>Load sample</button></div>
    {sample && <div className="chips"><span>Try a word</span>{DEMO_WORDS.map(w=><button key={w} lang="kk" aria-pressed={chosen?.selection===w} onClick={()=>chooseWord(w)}>{w}</button>)}</div>}
    </div><div className="actions"><div className="selected"><small>SELECTION</small><span lang="kk">{chosen?.selection||'Nothing selected'}</span></div><button className="primary" disabled={!chosen||busy} onClick={explain}>{busy?'Explaining…':'Explain'} {!busy&&<Arrow/>}</button></div></section>
  <section className="card result" aria-label="Explanation"><div className="cap"><span>02 <b>/</b> EXPLANATION</span><div className="langs" aria-label="Explanation language">{(['ru','en'] as const).map(l=><button key={l} aria-label={l==='ru'?'Explain in Russian':'Explain in English'} aria-pressed={l===language} onClick={()=>{if(language!==l){clearResponse();setLanguage(l)}}}>{l.toUpperCase()}</button>)}</div></div>
    <div className="inside output" aria-live="polite" aria-busy={busy}>
    {busy?<div className="blank"><span className="kicker">READING IN CONTEXT</span><h2>Preparing your notes…</h2></div>:error?<div role="alert" className="feedback"><span className="kicker">READER NOTE</span><h2>No explanation yet</h2><p>{error}</p></div>:answer?<Result answer={answer}/>:<div className="blank"><span className="glyph" aria-hidden="true">Ә</span><span className="kicker">MARGIN NOTES</span><h2>Your explanation lives here.</h2><p>Choose a word and press Explain to explore its translation, endings, and use in context.</p></div>}
    </div></section></div>
  <aside className="privacy"><span aria-hidden="true">◇</span><p>{mode==='demo'?'Demo mode uses curated examples. Select a suggested word from the sample sentence to try it.':mode==='ai'?'AI explanations can make mistakes. Only the selection and its surrounding sentence are sent when you click Explain.':'Only the selected text and its surrounding sentence are sent when you click Explain.'}</p></aside>
  <footer><span>KazUtil</span><span>Kazakh reading companion</span></footer></main></>
}
function Result({answer:{word,lang,data}}:{answer:{word:string;lang:Language;data:Explanation}}){
  return <article><div className="kicker">TRANSLATION <span>· {data.source==='demo'?'CURATED EXAMPLE':'AI GENERATED'}</span></div><span className="lemma" lang="kk">{word}</span><h2 className="translation" lang={lang}>{data.translation}</h2><section><h3>Grammar</h3><p lang={lang}>{data.grammar}</p></section>
    {!!data.morphology.length&&<section><h3>Word parts</h3><dl>{data.morphology.map((x,i)=><div key={i}><dt lang="kk">{x.part}</dt><dd lang={lang}>{x.meaning}</dd></div>)}</dl></section>}
    {!!data.vocabulary.length&&<section><h3>Vocabulary</h3><dl>{data.vocabulary.map((x,i)=><div key={i}><dt lang="kk">{x.word}</dt><dd lang={lang}>{x.meaning}</dd></div>)}</dl></section>}
    {!!data.examples.length&&<section><h3>In another sentence</h3>{data.examples.map((x,i)=><blockquote key={i}><span lang="kk">{x.kazakh}</span><span lang={lang}>{x.translation}</span></blockquote>)}</section>}</article>
}
createRoot(document.getElementById('root')!).render(<App/>)
