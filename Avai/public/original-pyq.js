// Rights-cleared, user-supplied bilingual question data. The answer is always
// derived from the bundled official final key, never trusted from the import.
(()=>{
'use strict';
const FORMAT='avai-original-pyq-v1',levels=['Easy','Hard','Advanced'];
const paperMap=new Map((window.AVAI_PAPERS?.papers||[]).map(p=>[p.id,p]));
const topics=new Set(window.AVAI_DATA.TOPICS.map(t=>t.id));
const missing={en:'No explanation was supplied. The accepted answer comes from the official final key.',ta:'விளக்கம் வழங்கப்படவில்லை. இறுதி அதிகாரப்பூர்வ விடைக்குறிப்பிலிருந்து சரியான விடை பெறப்படுகிறது.'};
function pair(x,label,limit=16000){
 if(!x||typeof x.en!=='string'||typeof x.ta!=='string'||!x.en.trim()||!x.ta.trim()||x.en.length>limit||x.ta.length>limit)throw Error(label+': both English and Tamil text required / தமிழ், ஆங்கிலம் இரண்டும் தேவை.');
 return {en:x.en.trim(),ta:x.ta.trim()};
}
function validate(data){
 if(data?.format!==FORMAT||!Array.isArray(data.papers)||!data.papers.length)throw Error('Use the original PYQ JSON template: '+FORMAT);
 const meta=new Map(),ids=new Set(),out=[],excluded=[];
 for(const block of data.papers){
  const p=paperMap.get(block?.paperId),series=block?.series;
  if(!p||typeof series!=='string'||!Object.hasOwn(p.series,series))throw Error('Unknown paper ID or booklet series: '+String(block?.paperId)+' / '+String(series));
  if(meta.has(p.id)&&meta.get(p.id)!==series)throw Error('Use only one booklet series per paper version: '+p.id);
  meta.set(p.id,series);
  if(!Array.isArray(block.questions)||!block.questions.length)throw Error(p.id+': questions are empty.');
  if(!['official-bilingual','translated'].includes(block.languageSource))throw Error(p.id+': languageSource must be official-bilingual or translated.');
  for(const q of block.questions){
   const n=q?.number,label=p.id+' Q'+n;
   if(!Number.isInteger(n)||n<1||n>p.n)throw Error(label+': number out of range.');
   if(!topics.has(q.topic)||!levels.includes(q.difficulty))throw Error(label+': use a supported topic and difficulty.');
   if(p.track==='upsc'&&['tn','tamil','english'].includes(q.topic))throw Error(label+': topic does not match UPSC.');
   const question=pair(q.question,label),options=Array.isArray(q.options)&&q.options.length===4?q.options.map((x,i)=>pair(x,label+' option '+(i+1))):null;
   if(!options)throw Error(label+': exactly four A–D options in original order required.');
   const explanation=q.explanation==null?missing:pair(q.explanation,label+' explanation');
   const key=p.series[series][n-1],accepted=typeof key==='string'?key.split('/').map(c=>'ABCD'.indexOf(c)).filter(i=>i>=0):[];
   const id='orig-'+p.id+'-'+encodeURIComponent(series)+'-'+n;
   if(ids.has(id))throw Error(label+': duplicate question number.');
   ids.add(id);
   if(key==='ALL'||accepted.length===4||!accepted.length){excluded.push(label+' ('+key+')');continue;}
   if(q.answer!==undefined&&(!Number.isInteger(q.answer)||!accepted.includes(q.answer)))throw Error(label+': provided answer conflicts with official final key ('+key+').');
   const source=p.parts?.find(part=>n<=part.end)?.url||p.paper;
   out.push({id,base:id,topic:q.topic,difficulty:q.difficulty,question,options,accepted,answer:accepted[0],explanation,source,paperId:p.id,stage:p.stage,keyText:key,originalImported:true,languageSource:block.languageSource,pyq:{year:p.year,exam:p.title,track:p.track,paper:p.booklet||series,series,number:n,key:p.key,verified:true}});
  }
 }
 return {questions:out,excluded};
}
// Merge raw blocks without changing a prior question's identity or answer order.
// A second series for the same paper is rejected, not silently duplicated.
function merge(previous,incoming){
 validate(incoming);
 const byPaper=new Map();
 for(const data of [previous,incoming])for(const p of data?.papers||[]){
  const old=byPaper.get(p.paperId);
  if(old&&(old.series!==p.series||old.languageSource!==p.languageSource))throw Error('Existing import uses another booklet or language provenance: '+p.paperId);
  const questions=new Map((old?.questions||[]).map(q=>[q.number,q]));
  for(const q of p.questions){if(questions.has(q.number)&&JSON.stringify(questions.get(q.number))!==JSON.stringify(q))throw Error('Question already imported with different content: '+p.paperId+' Q'+q.number);questions.set(q.number,q);}
  byPaper.set(p.paperId,{paperId:p.paperId,series:p.series,languageSource:p.languageSource,questions:[...questions.values()].sort((a,b)=>a.number-b.number)});
 }
 const data={format:FORMAT,papers:[...byPaper.values()]};return {data,...validate(data)};
}
window.AVAI_ORIGINALS={FORMAT,validate,merge,papers:[...paperMap.values()],topics:[...topics],levels};
})();
