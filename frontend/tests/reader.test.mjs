import {readFile} from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
const source=await readFile(new URL('../src/reader.ts',import.meta.url),'utf8')
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText
const {pickText,isExplanation}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
test('only the sentence containing the word is sent',()=>{
 const t='Кеше жаңбыр жауды. Мен мектептен үйге келдім. Ертең демаламын.'
 const i=t.indexOf('мектептен')
 assert.deepEqual(pickText(t,i,i+9),{selection:'мектептен',context:'Мен мектептен үйге келдім.',start:i,end:i+9})
})
test('whitespace, repeated words, punctuation, and multi-sentence selections',()=>{
 const t='Бұл үй.\nҮйде үй бар! Одан кейін ше?'
 const i=t.lastIndexOf(' үй ')
 assert.equal(pickText(t,i,i+4).context,'Үйде үй бар!')
 assert.equal(pickText(t,i,i+4).selection,'үй')
 assert.equal(pickText(t,0,7).context,'Бұл үй.')
 assert.equal(pickText(t,i,t.length).context,'Үйде үй бар! Одан кейін ше?')
})
test('empty and invalid selection ranges are ignored',()=>{
 for(const range of [[0,0],[-1,1],[4,2],[1,2],[0,10]]) assert.equal(pickText('a b',...range),null)
})
test('rejects malformed explanations, accepts demo response',()=>{
 const data={source:'demo',translation:'из школы',grammar:'Исходный падеж.',morphology:[{part:'-тен',meaning:'из'}],vocabulary:[],examples:[]}
 assert.ok(isExplanation(data))
 for(const bad of [null,[],{...data,examples:{}},{...data,translation:null},{...data,source:'other'},{...data,morphology:[null]}])assert.equal(isExplanation(bad),false)
})
