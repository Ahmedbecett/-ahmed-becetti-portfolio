// Exercise the submit handler with local mocks; never contacts Formspree.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile('public/assets/inquiry.js','utf8');
async function exercise(response){
 const status={textContent:''},button={textContent:'send',disabled:false};let handler,reset=false,events=[];
 const project={value:'gameverse'},kind={value:'acquisition'};
 const form={dataset:{projects:'gameverse,becetti-security',sending:'sending',error:'error',rate:'rate',success:'success',diagnostic:'code'},elements:{namedItem:n=>n==='project'?project:kind},querySelector:()=>button,addEventListener:(_,fn)=>handler=fn,reportValidity:()=>true,reset:()=>{reset=true},action:'https://formspree.io/f/moewwgov'};
 const doc={querySelector:q=>q==='#direct-inquiry'?form:status,dispatchEvent:e=>events.push(e.type)};
 const sandbox={document:doc,location:{href:'https://example.com/inquire/?project=gameverse'},URL,Set,AbortController,setTimeout,clearTimeout,FormData:class{},CustomEvent:class{constructor(type){this.type=type}},fetch:async()=>{if(response instanceof Error)throw response;return response}};
 vm.runInNewContext(source,sandbox);await handler({preventDefault(){}});return {text:status.textContent,reset,events,disabled:button.disabled};
}
const json=(status,body)=>({ok:status>=200&&status<300,status,headers:{get:()=> 'application/json'},json:async()=>body});
let r=await exercise(json(200,{next:'https://formspree.io/thanks'}));assert.equal(r.text,'success');assert(r.reset&&r.events.includes('ab:inquiry-accepted')&&!r.disabled);
r=await exercise(json(422,{errors:[{code:'INACTIVE',message:'private value should never appear'}]}));assert.match(r.text,/HTTP 422 \/ INACTIVE/);assert(!r.text.includes('private value'));assert(!r.reset&&r.events.length===0&&!r.disabled);
r=await exercise(json(429,{}));assert.match(r.text,/rate code: HTTP 429/);
r=await exercise(json(200,{unexpected:true}));assert.match(r.text,/RESPONSE_FORMAT/);assert(!r.reset);
r=await exercise(new TypeError('network detail'));assert.match(r.text,/NETWORK/);assert(!r.text.includes('network detail'));
console.log('✓ Inquiry diagnostics, errors and successful acceptance (mocked)');
