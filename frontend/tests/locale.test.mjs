import {readFile} from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'
import ts from 'typescript'
const source=await readFile(new URL('../src/locale.ts',import.meta.url),'utf8')
const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText
const {messages,errorKey}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
test('both locales cover every UI message',()=>{
 assert.deepEqual(Object.keys(messages.ru).sort(),Object.keys(messages.en).sort())
 for(const copy of Object.values(messages))assert.ok(Object.values(copy).every(v=>typeof v==='string'&&v.trim().length>0))
})
test('all service error codes have RU and EN messages independent of explanation language',()=>{
 const codes=['invalid_input','demo_unsupported','busy','api_key_missing','provider_rate_limited','provider_auth','provider_model_unavailable','provider_billing','provider_unavailable','provider_timeout','bad_output']
 for(const code of codes){
   const key=errorKey(code,500)
   assert.equal(key,code==='busy'?'busyError':code)
   assert.match(messages.ru[key],/[А-Яа-я]/)
   assert.match(messages.en[key],/[A-Za-z]/)
 }
 assert.equal(errorKey('arbitrary-detail',400),'failure')
 assert.equal(errorKey(undefined,422),'invalid_input')
})
