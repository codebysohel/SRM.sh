// Local sentence retrieval using MiniLM, BERT WordPiece and attention-mask mean pooling.
import * as ort from './ai/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths=new URL('./ai/',import.meta.url).href;
ort.env.wasm.numThreads=1;
let vocab,session;
function tokenize(text){
 const words=text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').match(/[a-z0-9]+|[^\sa-z0-9]/g)||[];
 const ids=[101];
 for(const word of words){
   const pieces=[];
   let start=0;
   while(start<word.length){
     let end=word.length;
     while(end>start&&!vocab.has((start?'##':'')+word.slice(start,end)))end--;
     if(end===start){pieces.splice(0,pieces.length,100);break}
     pieces.push(vocab.get((start?'##':'')+word.slice(start,end)));
     start=end;
   }
   ids.push(...pieces);
 }
 return [...ids.slice(0,63),102];
}
async function embed(texts){
 const rows=texts.map(tokenize);
 const n=Math.max(...rows.map(t=>t.length));
 const tensor=fn=>new ort.Tensor('int64',BigInt64Array.from(rows.flatMap(r=>Array.from({length:n},(_,i)=>BigInt(fn(r,i))))),[rows.length,n]);
 const inputs={input_ids:tensor((r,i)=>r[i]||0),attention_mask:tensor((r,i)=>Number(i<r.length)),token_type_ids:tensor(()=>0)};
 const result=await session.run(inputs);
 const out=result.last_hidden_state||Object.values(result)[0];
 const width=out.dims[2];
 const vectors=rows.map((row,b)=>{
   const vector=new Float32Array(width);
   for(let i=0;i<row.length;i++)for(let k=0;k<width;k++)vector[k]+=out.data[(b*n+i)*width+k];
   const norm=Math.hypot(...vector)||1;
   return vector.map(v=>v/norm);
 });
 [...Object.values(inputs),...Object.values(result)].forEach(t=>t.dispose());
 return vectors;
}
export async function loadBrain(examples){
 const response=await fetch(new URL('./ai/vocab.txt',import.meta.url));
 vocab=new Map((await response.text()).split(/\r?\n/).map((word,i)=>[word,i]));
 session=await ort.InferenceSession.create(new URL('./ai/mini.onnx',import.meta.url).href,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
 const entries=Object.entries(examples).flatMap(([label,phrases])=>phrases.map(text=>({label,text})));
 const vectors=[];
 for(let i=0;i<entries.length;i+=8)vectors.push(...await embed(entries.slice(i,i+8).map(e=>e.text)));
 return async query=>{
   const [v]=await embed([query]);
   const scores=vectors.map(a=>a.reduce((s,x,i)=>s+x*v[i],0));
   const best=Math.max(...scores);
   return best>.37?entries[scores.indexOf(best)].label:null;
 };
}
