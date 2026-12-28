(()=>{
'use strict';
const {TOPICS,bank:practiceBank}=window.AVAI_DATA;
const {patterns,archives,syllabus,prompts}=window.AVAI_EXAMS;
const publishedPYQ=Array.isArray(window.AVAI_PYQ)?window.AVAI_PYQ:[];
const bank=[...practiceBank,...publishedPYQ];
// Official-paper references point to the original question and factual final key.
// One documented booklet series per source; no reconstructed question text or invented topic/difficulty.
const referenceBank=(window.AVAI_PAPERS?.papers||[]).flatMap(p=>{
 const series=p.randomSeries,keys=p.series?.[series];if(!keys)return [];
 return keys.flatMap((key,i)=>{
  const accepted=key.split('/').map(c=>'ABCD'.indexOf(c)).filter(n=>n>=0);
  if(key==='ALL'||accepted.length===4||!accepted.length)return [];
  const number=i+1,id='ref-'+p.id+'-'+series.replace(/[^a-zA-Z0-9_-]/g,'-')+'-'+number;
  const source=p.parts?.find(part=>number<=part.end)?.url||p.paper;
  return [{id,base:id,topic:'official-pyq',difficulty:'Unrated',question:{en:'Question '+number+' — '+p.title,ta:'வினா '+number+' — '+p.title},options:['A','B','C','D'].map(c=>({en:'Option '+c+' in the official paper',ta:'அசல் தாளில் விடை '+c})),answer:accepted[0],accepted,explanation:{en:'The final published key accepts '+key+'. Read the original question and source; no invented explanation.',ta:'வெளியிடப்பட்ட இறுதி விடை: '+key+'. அசல் வினா மற்றும் ஆதாரத்தைப் படிக்கவும்; உருவாக்கப்பட்ட விளக்கம் இல்லை.'},source,reference:true,language:p.language||'bi',paperId:p.id,stage:p.stage,pyq:{year:p.year,exam:p.title,track:p.track,paper:p.booklet||series,series,number,key:p.key,verified:true},keyText:key}];
 });
});
const ORIGINAL_STORE='avai-original-pyq-v1';
let originalRaw=null,bundledRaw=window.AVAI_ORIGINAL_QUESTION_DATA||null,originalBank=[],originalLoadError='';
try{
 originalRaw=JSON.parse(localStorage.getItem(ORIGINAL_STORE)||'null');
 if(bundledRaw&&originalRaw)originalBank=window.AVAI_ORIGINALS.merge(bundledRaw,originalRaw).questions;
 else if(bundledRaw||originalRaw)originalBank=window.AVAI_ORIGINALS.validate(bundledRaw||originalRaw).questions;
}catch(e){originalLoadError=e.message}
const QMAP=new Map([...bank,...referenceBank,...originalBank].map(q=>[q.id,q]));
const TRACKS=[{id:'all',en:'UPSC + TNPSC',ta:'UPSC + TNPSC'},{id:'upsc',en:'UPSC CSE',ta:'UPSC குடிமைப் பணித் தேர்வு'},{id:'g1',en:'TNPSC Group I',ta:'TNPSC தொகுதி I'},{id:'g2',en:'TNPSC Group II / IIA',ta:'TNPSC தொகுதி II / IIA'},{id:'g4',en:'TNPSC Group IV',ta:'TNPSC தொகுதி IV'}];
const LEVELS=['Easy','Hard','Advanced'];
const levelTa={Easy:'எளிது',Hard:'கடினம்',Advanced:'மேம்பட்டது',Mixed:'கலவை',Unrated:'சிரமம் வகுக்கப்படவில்லை'};
let STORE='avai-daily-v3';
const $=s=>document.querySelector(s);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaults={name:'',track:'all',difficulty:'Mixed',count:20,topics:null,lang:'both',model:'upsc-gs',modelCount:20,pyqExam:'all',pyqYear:'all',prompt:0,studyTrack:'upsc',planDay:null,paperTrack:'all',paperYear:'all',sourceMode:'mixed'};
let saved={};
try{saved=JSON.parse(localStorage.getItem(STORE)||'{}')}catch{}
let prefs={...defaults,...saved.prefs},attempts=Array.isArray(saved.attempts)?saved.attempts:[],active=saved.active||null;
let signedUser=null,cloudStatus='not-configured',cloudError='',lastSynced=saved.lastSynced||0,pendingSync=Boolean(saved.pendingSync),studyRecords=saved.studyRecords||{},paperAttempts=Array.isArray(saved.paperAttempts)?saved.paperAttempts:[],paperActive=saved.paperActive||null,paperResultId=null;
let view=active?'test':paperActive?'paper-run':'home',resultId=null,reviewFilter='all',storageOK=true,news=window.AVAI_NEWS||null,timerToken=0,toastTimer=0,dialogFocus=null;
if(!TRACKS.some(t=>t.id===prefs.track))prefs.track='all';
if(!['en','ta','both'].includes(prefs.lang))prefs.lang='both';
if(!['Mixed',...LEVELS].includes(prefs.difficulty))prefs.difficulty='Mixed';
if(![10,20,50].includes(prefs.count))prefs.count=20;
const tt=(en,ta)=>prefs.lang==='ta'?escape(ta):prefs.lang==='en'?escape(en):escape(en)+(ta&&en!==ta?'<span class="ta" lang="ta">'+escape(ta)+'</span>':'');
const tr=p=>tt(p.en,p.ta);
const plain=(en,ta)=>prefs.lang==='ta'?ta:en;
const topic=id=>id==='official-pyq'?{id,en:'Official PYQ',ta:'அசல் முந்தைய வினா'}:TOPICS.find(x=>x.id===id)||{id,en:id,ta:id};
const track=id=>TRACKS.find(x=>x.id===id)||TRACKS[0];
const dateKey=(now=new Date())=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(now);const get=t=>p.find(x=>x.type===t).value;return get('year')+'-'+get('month')+'-'+get('day')};
const today=()=>dateKey();
const fmtDate=s=>{const d=new Date(s+'T12:00:00+05:30');return isNaN(d)?s:d.toLocaleDateString(prefs.lang==='ta'?'ta-IN':'en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})};
const fmtTime=ms=>new Date(ms).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
const percent=(a,b)=>b?Math.round(a/b*100):0;
const keyName=n=>String(n||'').trim().toLowerCase();
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function save(){try{localStorage.setItem(STORE,JSON.stringify({prefs,attempts,active,studyRecords,paperAttempts,paperActive,pendingSync,lastSynced}));storageOK=true}catch{storageOK=false;toast('Browser storage is full or unavailable. Export your history. / சேமிக்க முடியவில்லை. வரலாற்றைப் பதிவிறக்கவும்.')}}
function toast(msg){const e=$('#toast');e.textContent=msg;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,4800)}
function activeTrackTopics(){return TOPICS.filter(t=>prefs.track!=='upsc'||t.track==='all')}
function selectedTopics(){let all=activeTrackTopics().map(x=>x.id);return prefs.topics===null?all:prefs.topics.filter(x=>all.includes(x))}
function myAttempts(name=prefs.name){const k=keyName(name);return signedUser?attempts:k?attempts.filter(a=>keyName(a.name)===k):[]}
function totals(a){const correct=a.items.filter(i=>i.status==='correct').length,wrong=a.items.filter(i=>i.status==='wrong').length,skip=a.items.filter(i=>i.status==='skip').length;const pattern=a.mode==='model'?patterns.find(p=>p.id===a.model):null,points=pattern?pattern.marks/pattern.n:1,neg=pattern?.negative||0;const net=correct*points-wrong*points*neg,max=a.items.length*points;return {correct,wrong,skip,total:a.items.length,net,max,pct:percent(net,max),accuracy:percent(correct,correct+wrong)}}
function stats(name=prefs.name){const mine=myAttempts(name),dates=new Set(mine.filter(a=>!['revision','smart'].includes(a.mode)).map(a=>a.date));let streak=0;const d=new Date(today()+'T12:00:00+05:30');if(!dates.has(dateKey(d)))d.setUTCDate(d.getUTCDate()-1);while(dates.has(dateKey(d))){streak++;d.setUTCDate(d.getUTCDate()-1)}const avg=mine.length?Math.round(mine.reduce((n,a)=>n+totals(a).pct,0)/mine.length):0;return {mine,streak,avg,today:mine.filter(a=>a.date===today()&&!['revision','smart'].includes(a.mode)).length,best:mine.length?Math.max(...mine.map(a=>totals(a).pct)):0,questions:mine.reduce((n,a)=>n+a.items.length,0),dailyQuestions:mine.filter(a=>a.date===today()&&!['revision','smart'].includes(a.mode)).reduce((n,a)=>n+a.items.length,0)}}
function mistakes(name=prefs.name){const latest=new Map();for(const a of myAttempts(name).slice().sort((a,b)=>a.finished-b.finished)){for(const item of a.items)latest.set(item.id,item.status)}return [...latest].filter(([id,status])=>status!=='correct'&&QMAP.has(id)&&!QMAP.get(id).reference).map(([id])=>id)}
function rng(seed){let h=2166136261;for(const ch of seed){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,random){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function quotas(n,diff){return diff==='Mixed'?{Easy:n*.4,Hard:n*.4,Advanced:n*.2}:{[diff]:n}}
function getPool(){const ids=new Set(selectedTopics());return [...bank,...originalBank].filter(q=>ids.has(q.topic)&&(!q.pyq||q.pyq.verified)&&(!q.pyq||prefs.track==='all'||q.pyq.track===prefs.track))}
function referencePool(trackId=prefs.track,year='all'){
 // Do not double-count the GS portion of Tamil and English forms. Choose one form per exam/year/stage according to interface preference.
 const papers=window.AVAI_PAPERS?.papers||[],chosen=new Map(),wanted=prefs.lang==='en'?'en':'ta';
 for(const p of papers){if(!p.randomSeries||(trackId!=='all'&&p.track!==trackId)||(year!=='all'&&String(p.year)!==String(year)))continue;
  const group=p.language==='ta'||p.language==='en'?p.track+'|'+p.year+'|'+p.stage:p.id,old=chosen.get(group);
  if(!old||p.language===wanted&&old.language!==wanted)chosen.set(group,p);
 }
 const ids=new Set([...chosen.values()].map(p=>p.id));
 return referenceBank.filter(q=>ids.has(q.paperId));
}
function distribute(n,diff){if(diff!=='Mixed')return {[diff]:n};const weights=[.4,.4,.2],counts=weights.map(w=>Math.floor(w*n)),left=n-counts.reduce((a,b)=>a+b,0);const rank=weights.map((w,i)=>[i,w*n-counts[i]]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<left;i++)counts[rank[i][0]]++;return Object.fromEntries(LEVELS.map((l,i)=>[l,counts[i]]))}
function dailyPlan(){
 const mode=['mixed','official','practice'].includes(prefs.sourceMode)?prefs.sourceMode:'mixed',need=distribute(prefs.count,prefs.difficulty);
 const pool=getPool().filter(q=>mode==='official'?q.originalImported:mode==='practice'?!q.originalImported:true);
 const counts=Object.fromEntries(LEVELS.map(l=>[l,pool.filter(q=>q.difficulty===l).length]));
 const originalCount=pool.filter(q=>q.originalImported).length;
 return {mode,need,pool,counts,originalCount,total:pool.length,ok:Object.entries(need).every(([l,n])=>counts[l]>=n)};
}
function available(){return dailyPlan()}
const nonce=()=>{if(globalThis.crypto?.getRandomValues){const buf=new Uint32Array(2);globalThis.crypto.getRandomValues(buf);return buf[0].toString(36)+'-'+buf[1].toString(36)}return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)};
function buildTest(){
 const valid=available(),pool=valid.pool;if(!valid.ok)return null;
 const mine=myAttempts(),seen=new Map();for(const a of mine)for(const item of a.items)seen.set(item.id,Math.max(seen.get(item.id)||0,a.finished));
 const seed=[today(),signedUser?.uid||keyName(prefs.name),prefs.track,prefs.difficulty,prefs.count,valid.mode,[...selectedTopics()].sort().join(','),mine.filter(a=>a.date===today()).length,nonce()].join('|');
 const random=rng(seed),topicsUsed=new Map(),bases=new Set(),used=new Set(),picked=[],examUse=new Map(),yearUse=new Map(),paperUse=new Map();
 const order=shuffle(Object.entries(valid.need).flatMap(([l,n])=>Array(n).fill(l)),random);
 let originalCount=0;const target=valid.mode==='official'?prefs.count:valid.mode==='mixed'?Math.round(prefs.count*.2):0;
 for(const level of order){
  const all=shuffle(pool.filter(q=>q.difficulty===level&&!used.has(q.id)),random);
  const prefer=q=>originalCount<target?!q.originalImported:!!q.originalImported;
  all.sort((a,b)=>{const score=q=>[prefer(q)?1:0,bases.has(q.base)?1:0,seen.has(q.id)?1:0,q.originalImported?(examUse.get(q.pyq.track)||0)+(yearUse.get(q.pyq.year)||0)+(paperUse.get(q.paperId)||0):(topicsUsed.get(q.topic)||0),seen.get(q.id)||0];const x=score(a),y=score(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0});
  const q=all[0];if(!q)return null;
  picked.push({id:q.id,order:q.pyq?[0,1,2,3]:shuffle([0,1,2,3],random),topic:q.topic,difficulty:q.difficulty});used.add(q.id);bases.add(q.base);topicsUsed.set(q.topic,(topicsUsed.get(q.topic)||0)+1);
  if(q.originalImported){originalCount++;examUse.set(q.pyq.track,(examUse.get(q.pyq.track)||0)+1);yearUse.set(q.pyq.year,(yearUse.get(q.pyq.year)||0)+1);paperUse.set(q.paperId,(paperUse.get(q.paperId)||0)+1);}
 }
 return shuffle(picked,random)
}
const quotes=[
 ['Small steps every day create extraordinary journeys.','தினசரி சிறு முயற்சிகள் பெரிய சாதனைகளை உருவாக்கும்.'],
 ['You don’t have to be perfect. You only have to keep showing up.','நீங்கள் முழுமையாக இருக்க வேண்டியதில்லை. தொடர்ந்து முயற்சி செய்தால் போதும்.'],
 ['Focus on what you can learn today, not what you missed yesterday.','நேற்று தவறியதை நினைக்காமல் இன்று கற்க வேண்டியதில் கவனம் செலுத்துங்கள்.'],
 ['The discipline you build today becomes the strength you rely on tomorrow.','இன்று உருவாக்கும் ஒழுக்கமே நாளைய வலிமையாகும்.'],
 ['Every mistake is a map to what you should learn next.','ஒவ்வொரு தவறும் அடுத்து எதைக் கற்க வேண்டும் என்பதற்கான வழிகாட்டி.'],
 ['Success is built in quiet moments of consistent effort.','அமைதியான தொடர்ச்சியான முயற்சிகளில்தான் வெற்றி உருவாகிறது.'],
 ['Today’s effort is a promise to your future self.','இன்றைய முயற்சி உங்கள் எதிர்காலத்திற்கான உறுதிமொழி.']
];
function chrome(){document.body.dataset.lang=prefs.lang;document.documentElement.lang=prefs.lang==='ta'?'ta':'en';$('#date').textContent=new Date().toLocaleDateString(prefs.lang==='ta'?'ta-IN':'en-IN',{timeZone:'Asia/Kolkata',weekday:'short',month:'short',day:'numeric'});document.querySelectorAll('[data-action="lang"]').forEach(b=>{b.classList.toggle('active',b.dataset.lang===prefs.lang);b.setAttribute('aria-pressed',String(b.dataset.lang===prefs.lang))});$('.history-label').textContent=plain('History','வரலாறு');$('#accountLabel').textContent=signedUser?plain('Account','கணக்கு'):plain('Sign in','உள்நுழை');$('#sectionNav').innerHTML=[['home','Daily test','தினசரி தேர்வு'],['mentor','Study plan','படிப்பு திட்டம்'],['model','Exam model','தேர்வு முறை'],['papers','Paper sources','வினாத்தாள் ஆதாரங்கள்'],['pyq','PYQ bank','முந்தைய வினாக்கள்'],['syllabus','Syllabus & Mains','பாடத்திட்டம்'],['history','Progress','முன்னேற்றம்']].map(([id,en,ta])=>'<button class="section-tab '+(view===id?'active':'')+'" data-action="section" data-view="'+id+'">'+tt(en,ta)+'</button>').join('')}
function sTitle(en,ta,desc='',descTa=''){return '<div class="section-title"><div><h2>'+tt(en,ta)+'</h2>'+(desc?'<p>'+tt(desc,descTa)+'</p>':'')+'</div></div>'}
function stat(value,en,ta){return '<div class="stat"><strong>'+escape(value)+'</strong><div class="small muted">'+tt(en,ta)+'</div></div>'}
function btn(en,ta,action,style='',data=''){return '<button class="btn '+style+'" data-action="'+action+'" '+data+'>'+tt(en,ta)+'</button>'}
function label(en,ta,forId=''){return '<label '+(forId?'for="'+forId+'"':'')+'>'+tt(en,ta)+'</label>'}
function tag(str,cls=''){return '<span class="tag '+cls+'">'+escape(str)+'</span>'}
function levelTag(level){return '<span class="tag '+(level==='Unrated'?'gray':level.toLowerCase())+'">'+tt(level,levelTa[level])+'</span>'}
function nav(title,subtitle,action='home'){return '<div class="intro"><div><h1>'+title+'</h1><p class="muted">'+subtitle+'</p></div>'+btn('Back to setup','அமைப்பிற்குத் திரும்பு',action,'outline')+'</div>'}
function renderNews(){const items=(news?.items||[]).filter(n=>{try{const u=new URL(n.url);return u.protocol==='https:'&&['pib.gov.in','www.pib.gov.in','www.isro.gov.in','rbi.org.in','www.rbi.org.in','static.pib.gov.in'].includes(u.hostname)}catch{return false}}).slice(0,3);return '<section class="card news-card">'+sTitle('Current affairs brief','நடப்பு நிகழ்வுகள்','Official reading links','அதிகாரப்பூர்வ வாசிப்பு இணைப்புகள்')+(items.length?items.map(n=>'<div class="news-item"><span class="news-date">'+escape(n.date||'')+' · '+escape(n.source||'PIB')+'</span><a href="'+escape(n.url)+'" target="_blank" rel="noopener noreferrer">'+escape(prefs.lang==='ta'&&n.titleTa?n.titleTa:n.title)+'</a>'+(prefs.lang==='both'&&n.titleTa?'<span class="ta">'+escape(n.titleTa)+'</span>':'')+'</div>').join(''):'<p class="muted small">'+tt('News will appear after a verified source update.','சரிபார்க்கப்பட்ட செய்தி புதுப்பிப்புக்குப் பிறகு நிகழ்வுகள் தோன்றும்.')+'</p>')+'<div class="divider"></div><p class="caption">'+tt('Source-linked reading. Latest refresh: '+(news?.updated||'not available')+'. Quiz questions are separately curated.','ஆதார இணைப்புடன் வாசிப்பு. கடைசிப் புதுப்பிப்பு: '+(news?.updated||'இல்லை')+'. வினாக்கள் தனியாகத் தொகுக்கப்படுகின்றன.')+'</p><div class="btn-group mt">'+btn('10 current affairs questions','10 நடப்பு நிகழ்வு வினாக்கள்','affairs-practice','outline')+'<a class="btn outline" href="https://www.pib.gov.in/" target="_blank" rel="noopener noreferrer">PIB</a><a class="btn outline" href="https://www.isro.gov.in/" target="_blank" rel="noopener noreferrer">ISRO</a></div></section>'}
function renderHome(){
 view='home';const st=stats(),q=quotes[Number(today().replaceAll('-',''))%quotes.length],sel=selectedTopics(),avail=available(),mix=avail.need,all=activeTrackTopics();
 const $app=$('#app');
 $app.innerHTML='<div class="intro"><div><div class="eyebrow">DAILY CHALLENGE · தினசரி தேர்வு</div><h1>'+tt('A little better, every day.','ஒவ்வொரு நாளும் ஒரு முன்னேற்றம்.')+'</h1><p class="muted">'+tt('Your bilingual UPSC & TNPSC practice space. Start with today’s test and learn from every answer.','UPSC மற்றும் TNPSC இருமொழிப் பயிற்சி. இன்றைய தேர்வைத் தொடங்கி ஒவ்வொரு பதிலிலிருந்தும் கற்றுக்கொள்ளுங்கள்.')+'</p></div><span class="status-chip"><span class="status-dot"></span>'+tt(st.today?'Practice completed today':'New day, new practice',st.today?'இன்று பயிற்சி முடிந்தது':'புதிய நாள், புதிய பயிற்சி')+'</span></div>'+
 (active?'<div class="notice mb-14">'+tt('Your test is still running.','உங்கள் தேர்வு தொடர்ந்து நடைபெறுகிறது.')+' '+btn('Resume test','தேர்வைத் தொடர்','resume','outline')+'</div>':'')+'<div class="layout"><section class="card setup-card">'+sTitle('Set up your test','உங்கள் தேர்வை அமைக்கவும்','Choose your exam, topic and difficulty.','தேர்வு, பாடம், சிரம நிலையைத் தேர்வு செய்யுங்கள்.')+
 '<form id="setupForm" class="form"><div class="field">'+label('Your name','உங்கள் பெயர்','name')+'<input class="input" id="name" name="name" value="'+escape(prefs.name)+'" maxlength="60" autocomplete="given-name" required placeholder="'+escape(plain('Enter your name','உங்கள் பெயரை உள்ளிடவும்'))+'"></div>'+
 '<div class="select-row"><div class="field">'+label('Exam track','தேர்வு வகை','track')+'<select id="track">'+TRACKS.map(t=>'<option value="'+t.id+'" '+(prefs.track===t.id?'selected':'')+'>'+escape(plain(t.en,t.ta))+'</option>').join('')+'</select></div><div class="field">'+label('Difficulty','சிரம நிலை','difficulty')+'<select id="difficulty">'+['Mixed',...LEVELS].map(l=>'<option value="'+l+'" '+(prefs.difficulty===l?'selected':'')+'>'+escape(plain(l,levelTa[l]))+'</option>').join('')+'</select></div></div>'+
 '<div class="field">'+label('Question source','வினா மூலம்','sourceMode')+'<select id="sourceMode">'+[['mixed','Mixed · practice + imported original PYQs','கலவை · பயிற்சி + அசல் PYQ'],['official','Original PYQs only · on-screen','அசல் PYQ மட்டும் · திரையில்'],['practice','Practice only','பயிற்சி மட்டும்']].map(([id,en,ta])=>'<option value="'+id+'" '+(avail.mode===id?'selected':'')+'>'+escape(plain(en,ta))+'</option>').join('')+'</select><p class="caption">'+tt(avail.mode==='practice'?'Practice questions only.':avail.mode==='official'?'Only imported bilingual questions matched to official final keys; '+avail.originalCount+' match the selected topics.':avail.originalCount?'Up to about 20% imported original PYQs when the selected difficulty and topic pools permit; exact difficulty mix.':'No matching original question text imported yet. All test questions will be on-screen practice. Import PYQs to add originals.',avail.mode==='practice'?'பயிற்சி வினாக்கள் மட்டும்.':avail.mode==='official'?'இறுதி விடைக்குறிப்புடன் பொருந்திய இருமொழி வினாக்கள் மட்டும்; '+avail.originalCount+' பொருந்துகின்றன.':avail.originalCount?'பாடம் மற்றும் சிரமத்திற்கு ஏற்ப சுமார் 20% அசல் PYQ; சரியான சிரமக் கலவை.':'அசல் வினா உரை இன்னும் ஏற்றப்படவில்லை. திரையில் பயிற்சி வினாக்கள் மட்டும் வரும்.')+'</p>'+((avail.mode!=='practice'&&!avail.originalCount)?'<button type="button" class="text-btn" data-action="section" data-view="pyq">'+tt('Import original PYQs','அசல் PYQ ஏற்று')+'</button>':'')+'</div>'+
 '<div class="field"><div class="field-label">'+tt('How many questions?','எத்தனை வினாக்கள்?')+'</div><div class="count-options">'+[10,20,50].map(n=>'<button type="button" class="count-button '+(n===prefs.count?'active':'')+'" data-action="count" data-count="'+n+'" aria-pressed="'+(n===prefs.count)+'"><strong>'+n+'</strong><small>'+tt(n*2+' min',n*2+' நிமி')+'</small>'+(n===20?'<small class="goal-tag">'+tt('Daily goal','தினசரி இலக்கு')+'</small>':'')+'</button>').join('')+'</div></div>'+
 '<div class="field"><div class="range-label"><div class="field-label">'+tt('Topics','பாடப்பிரிவுகள்')+'</div><button type="button" class="text-btn" data-action="all-topics">'+tt(sel.length===all.length?'Clear selection':'Select all',sel.length===all.length?'தேர்வை நீக்கு':'அனைத்தையும் தேர்வு செய்')+'</button></div><div class="topics">'+all.map(t=>'<button type="button" class="topic-pill '+(sel.includes(t.id)?'active':'')+'" data-action="topic" data-id="'+t.id+'" aria-pressed="'+sel.includes(t.id)+'"><span class="tick">'+(sel.includes(t.id)?'✓':'')+'</span><span>'+tr(t)+'</span></button>').join('')+'</div><div class="small muted">'+tt(sel.length===all.length?'All available subjects mixed':sel.length+' subject(s) selected',sel.length===all.length?'அனைத்து பாடங்களும் கலந்து வரும்':sel.length+' பாடங்கள் தேர்வு செய்யப்பட்டுள்ளன')+'</div></div>'+
 '<div class="config-summary"><div class="summary-line"><strong>'+tt('Today’s test','இன்றைய தேர்வு')+'</strong><span>'+prefs.count+' '+plain('questions','வினாக்கள்')+' · '+prefs.count*2+' '+plain('min','நிமி')+'</span></div><div class="summary-line"><span>'+tt('Difficulty mix','சிரம நிலைக் கலவை')+'</span><span>'+Object.entries(mix).filter(([l,n])=>n>0).map(([l,n])=>n+' '+plain(l,levelTa[l])).join(' · ')+'</span></div><div class="summary-line"><span>'+tt('Marks','மதிப்பெண்கள்')+'</span><strong>+1 / 0 / 0</strong></div></div>'+
 (!avail.ok?'<div class="notice">'+(avail.mode==='official'?tt('Not enough imported original questions for these difficulty quotas. Import more, broaden topics or choose fewer.','பொருந்திய அசல் வினாக்கள் போதவில்லை. தேர்வு வகையை விரிவாக்கவும் அல்லது எண்ணிக்கையைக் குறைக்கவும்.'):tt('Not enough questions at this difficulty for the selected topics. Add topics or choose fewer questions.','தேர்ந்தெடுத்த பாடம் மற்றும் சிரமத்திற்கு போதுமான வினாக்கள் இல்லை. பாடங்களைச் சேர்க்கவும் அல்லது வினா எண்ணிக்கையைக் குறைக்கவும்.'))+'<br>'+LEVELS.map(l=>l+' '+avail.counts[l]).join(' · ')+'</div>':'')+
 '<button class="btn full" type="submit" '+(!avail.ok?'disabled':'')+'>'+tt(st.today?'Start another practice':'Start today’s test',st.today?'மற்றொரு பயிற்சியைத் தொடங்கவும்':'இன்றைய தேர்வைத் தொடங்கவும்')+'</button>'+
 '<p class="caption">'+tt('Two minutes per question. Timer ending submits your selected answer or marks it skipped.','ஒரு வினாவிற்கு இரண்டு நிமிடங்கள். நேரம் முடிந்ததும் தேர்ந்தெடுத்த பதில் பதிவு செய்யப்படும்; இல்லையெனில் தவிர்க்கப்பட்டதாகக் குறிக்கப்படும்.')+'</p></form></section>'+
 '<aside class="stack"><section class="card hero"><div class="eyebrow">TODAY’S MOTIVATION · இன்றைய ஊக்கம்</div><h2>'+tt(q[0],q[1])+'</h2><div class="hero-bottom"><div class="target-number">20<small>'+tt('questions a day','தினமும் வினாக்கள்')+'</small></div><span class="small">'+tt('Build consistency, not perfection.','முழுமையை விட தொடர்ச்சியான முயற்சியே முக்கியம்.')+'</span></div></section>'+
 '<section class="card stats-card">'+sTitle('Your practice','உங்கள் பயிற்சி',prefs.name?'Saved for '+prefs.name:'Enter your name to track progress.',prefs.name?prefs.name+' பெயரில் சேமிக்கப்பட்டது':'முன்னேற்றத்தைக் காண பெயரை உள்ளிடவும்.')+'<div class="stats-grid">'+stat(st.streak, 'Day streak','நாள் தொடர்')+stat(st.mine.length,'Tests completed','முடித்த தேர்வுகள்')+stat(st.avg+'%','Average score','சராசரி மதிப்பெண்')+stat(mistakes().length,'To revise','மீள்பயிற்சி')+'</div><div class="analysis-row mt"><div class="analysis-top"><strong>'+tt('Today’s 20-question goal','இன்றைய 20 வினா இலக்கு')+'</strong><span>'+Math.min(st.dailyQuestions,20)+'/20</span></div><div class="mini-meter"><span data-width="'+Math.min(100,percent(st.dailyQuestions,20))+'"></span></div></div><div class="btn-group mt">'+btn('Test history','தேர்வு வரலாறு','history','outline')+btn('Revise mistakes','தவறுகள் மீள்பயிற்சி','revision','outline')+'</div></section>'+
 '<section class="card">'+sTitle('Test rules','தேர்வு விதிகள்')+'<div class="rule-list"><div class="rule"><span class="rule-symbol">+1</span><div>'+tt('Correct answer','சரியான பதில்')+'</div></div><div class="rule"><span class="rule-symbol red">0</span><div>'+tt('Wrong answer · no negative marks','தவறான பதில் · எதிர்மறை மதிப்பெண் இல்லை')+'</div></div><div class="rule"><span class="rule-symbol gray">X</span><div>'+tt('Skip · 0 marks, counted as incorrect','தவிர் · 0 மதிப்பெண்; தவறாகக் கணக்கிடப்படும்')+'</div></div><div class="rule"><span class="rule-symbol gold">2m</span><div>'+tt('Per question · training pace','ஒவ்வொரு வினாவிற்கும் · பயிற்சி வேகம்')+'</div></div></div><p class="note">'+tt('This is independent practice, not an official exam simulation. UPSC Prelims has 2-hour papers; TNPSC timings vary by exam. See official notices.','இது தனிப்பட்ட பயிற்சி; அதிகாரப்பூர்வ தேர்வு முறை அல்ல. UPSC முதல்நிலைத் தாள்கள் 2 மணி நேரம்; TNPSC நேரம் தேர்வைப் பொறுத்து மாறும்.')+' <a href="https://www.upsc.gov.in/about-us/divisions/examination/" target="_blank" rel="noopener">UPSC</a> · <a href="https://tnpsc.gov.in/english/scheme.html" target="_blank" rel="noopener">TNPSC</a></p></section>'+renderNews()+'</aside></div>';
 if(paperActive)$app.insertAdjacentHTML?.('afterbegin',resumeNotice());
 $app.insertAdjacentHTML?.('beforeend','<div class="quick-links mt"><section class="card quick-card"><div><h3>'+tt('Study plan & smart revision','படிப்பு திட்டம் & மீள்பயிற்சி')+'</h3><p class="small muted">'+tt(smartDue().length+' scheduled questions due today',smartDue().length+' வினாக்கள் இன்று மீள்பயிற்சி')+'</p></div>'+btn('Open plan','திட்டத்தைத் திற','section','outline','data-view="mentor"')+'</section><section class="card quick-card"><div><h3>'+tt('Official full papers','அதிகாரப்பூர்வ முழு வினாத்தாள்கள்')+'</h3><p class="small muted">'+tt(paperData().papers.length+' final-key scored papers',paperData().papers.length+' இறுதி விடை மதிப்பீட்டுத் தாள்கள்')+'</p></div>'+btn('Explore papers','தாள்களைப் பார்','section','outline','data-view="papers"')+'</section></div>');
 applyDynamicStyles();
}
function start(items,mode='daily',model=null){
 if(paperActive){toast(plain('Finish the running full paper first.','நடக்கும் முழுத் தேர்வை முதலில் முடிக்கவும்.'));go('paper-run');return}
 const name=prefs.name.trim();
 if(!name){toast(plain('Please enter your name first.','முதலில் உங்கள் பெயரை உள்ளிடவும்.'));go('home');$('#name')?.focus();return}
 if(!items||!items.length){toast(plain('No questions are available.','வினாக்கள் இல்லை.'));return}
 prefs.name=name;active={id:uid(),name,date:today(),track:model?model.track:mode==='pyq'?prefs.pyqExam:prefs.track,difficulty:prefs.difficulty,topics:[...new Set(items.map(i=>i.topic))],mode,model:model?.id||null,items,index:0,selected:null,started:Date.now(),questionStarted:Date.now(),duration:model?Math.round(model.min*60*items.length/model.n):120,deadline:Date.now()+(model?Math.round(model.min*60*items.length/model.n)*1000:120000),answers:[]};save();go('test')
}
function validateActive(a){return a&&typeof a.id==='string'&&Array.isArray(a.items)&&a.items.length>0&&a.items.length<=200&&Number.isInteger(a.index)&&a.index>=0&&a.index<a.items.length&&Array.isArray(a.answers)&&a.answers.length===a.index&&a.items.every(i=>QMAP.has(i.id)&&Array.isArray(i.order)&&i.order.length===4)&&Number.isFinite(a.deadline)}
if(active&&(!validateActive(active)||active.items.some(i=>QMAP.get(i.id)?.reference))){active=null;view='home';save()}
function referencePrompt(q){return '<div class="pyq-original"><div><strong>'+tt('Read the original question','அசல் வினாவைப் படிக்கவும்')+'</strong><p>'+escape(q.pyq.year+' · '+q.pyq.paper+' · '+q.pyq.series+' · Q'+q.pyq.number)+'</p><p class="caption">'+tt(q.language==='en-hi'?'Official UPSC PDF is English/Hindi. Match booklet A.':'Match the printed booklet and question number. Some commission specimens show tentative answer marks.','வினாத்தாளின் குறியீடு மற்றும் வினா எண்ணைப் பொருத்தவும். சில மாதிரி தாள்களில் தற்காலிக விடைகள் குறிக்கப்பட்டிருக்கும்.')+'</p></div>'+(safeURL(q.source)?'<a class="btn outline" href="'+escape(q.source)+'" target="_blank" rel="noopener noreferrer">'+tt('Open official PDF / paper ↗','அதிகாரப்பூர்வ PDF / தாள் ↗')+'</a>':'')+'</div>'}
function renderTest(){
 if(!active){go('home');return}
 view='test';const item=active.items[active.index],q=QMAP.get(item.id);
 $('#app').innerHTML='<div class="quiz-shell"><div class="quiz-top"><div><h1>'+tt(active.mode==='smart'?'Smart revision':active.mode==='revision'?'Mistake revision':active.mode==='model'?'Exam model':active.mode==='pyq'?'Previous-year practice':'Daily practice',active.mode==='smart'?'திட்டமிட்ட மீள்பயிற்சி':active.mode==='revision'?'தவறுகள் மீள்பயிற்சி':active.mode==='model'?'மாதிரித் தேர்வு':active.mode==='pyq'?'முந்தைய ஆண்டு பயிற்சி':'தினசரி பயிற்சி')+'</h1><div class="small muted">'+escape(active.name)+' · '+tr(track(active.track))+'</div></div>'+btn('End test','தேர்வை முடிக்க','end-test','outline')+'</div>'+
 '<div class="range-label small muted mb-7"><span>'+tt('Question '+(active.index+1)+' of '+active.items.length,'வினா '+(active.index+1)+' / '+active.items.length)+'</span><span>'+percent(active.index,active.items.length)+'%</span></div><div class="progress"><span data-width="'+percent(active.index,active.items.length)+'"></span></div>'+
 '<section class="card question-card"><div class="question-meta"><div class="labels">'+levelTag(q.difficulty)+'<span class="tag gray">'+tr(topic(q.topic))+'</span>'+pyqTag(q)+(active.mode==='model'?tag(modelMarks(active.model),'mark-tag'):'')+'</div><div class="timer" id="timer" aria-label="Time remaining"><div class="timer-dial" data-time-progress="100"><span>◷</span></div><div><strong id="timerTime">02:00</strong><small>'+plain(active.mode==='model'?'paper time':'remaining',active.mode==='model'?'மொத்த நேரம்':'மீதம்')+'</small></div></div></div><div class="question-title">'+tr(q.question)+'</div>'+(q.reference?referencePrompt(q):q.originalImported?'<p class="caption">'+tt(q.languageSource==='translated'?'Imported translation · official final key matched.':'Imported bilingual text · official final key matched.',q.languageSource==='translated'?'ஏற்றப்பட்ட மொழிபெயர்ப்பு · இறுதி விடை பொருந்தியது.':'ஏற்றப்பட்ட இருமொழி உரை · இறுதி விடை பொருந்தியது.')+'</p>':'')+'<div class="options" role="group" aria-label="'+plain('Answer choices','பதில் தேர்வுகள்')+'">'+item.order.map((o,i)=>'<button class="option '+(active.selected===o?'selected':'')+'" data-action="answer" data-answer="'+o+'" aria-pressed="'+(active.selected===o)+'"><span class="letter">'+'ABCD'[i]+'</span><span class="option-text">'+tr(q.options[o])+'</span><span class="radio-circle" aria-hidden="true"></span></button>').join('')+'<button class="option skip '+(active.selected===-1?'selected':'')+'" data-action="answer" data-answer="-1" aria-pressed="'+(active.selected===-1)+'"><span class="letter">X</span><span class="option-text">'+tt('Skip — I don’t know','தவிர் — எனக்குத் தெரியாது')+'</span><span class="radio-circle" aria-hidden="true"></span></button></div>'+
 '<div class="quiz-bottom"><div class="quiz-note">'+tt('The answer is locked when you submit or time runs out.','பதிவுசெய்ததும் அல்லது நேரம் முடிந்ததும் பதிலை மாற்ற முடியாது.')+'</div><button id="submitAnswer" class="btn" data-action="submit-answer" '+(active.selected===null?'disabled':'')+'>'+tt(active.index===active.items.length-1?'Submit test':'Submit & next',active.index===active.items.length-1?'தேர்வைச் சமர்ப்பி':'பதிவுசெய்து அடுத்து')+'</button></div></section><p class="note">'+tt('Your progress is saved on this device. Leaving or refreshing the page does not pause the timer.','முன்னேற்றம் இந்தச் சாதனத்தில் சேமிக்கப்படுகிறது. பக்கத்திலிருந்து வெளியேறினாலும் அல்லது புதுப்பித்தாலும் நேரம் நிற்காது.')+'</p></div>';
 applyDynamicStyles();
 updateClock();
}
function updateChoice(){if(!active)return;for(const b of document.querySelectorAll('[data-action="answer"]')){const yes=Number(b.dataset.answer)===active.selected;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes))}const submit=$('#submitAnswer');if(submit)submit.disabled=active.selected===null}
function recordAnswer(timedOut=false,now=Date.now(),continueRendering=true){
 if(!active)return;const item=active.items[active.index],q=QMAP.get(item.id),chosen=active.selected;
 const elapsed=Math.max(0,Math.min(active.duration||120,Math.round((now-(active.questionStarted??(active.deadline-120000)))/1000)));
 active.answers.push({id:item.id,order:item.order,topic:item.topic,difficulty:item.difficulty,chosen:chosen===null||chosen===-1?null:chosen,status:chosen===null||chosen===-1?'skip':(q.accepted?q.accepted.includes(chosen):chosen===q.answer)?'correct':'wrong',seconds:elapsed,timedOut:!!timedOut});
 active.index++;active.selected=null;
 if(active.index>=active.items.length){finish();return}
 active.questionStarted=now;if(active.mode!=='model')active.deadline=now+120000;save();if(continueRendering&&view==='test')renderTest()
}
function updateClock(){
 if(!active)return;
 let now=Date.now(),changed=false;
 while(active&&now>=active.deadline){const deadline=active.deadline;recordAnswer(true,deadline,false);changed=true}
 if(!active)return;
 if(changed&&view==='test'){renderTest();return}
 const left=Math.max(0,Math.ceil((active.deadline-Date.now())/1000)),el=$('#timerTime');
 if(el){el.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');const timer=$('#timer');timer.classList.toggle('urgent',left<=15);timer.querySelector('.timer-dial').style.setProperty('--time-progress',left/(active.duration||120)*100+'%')}
}
setInterval(updateClock,250);document.addEventListener('visibilitychange',updateClock);
function finish(){
 if(!active)return;const a=active;
 const entry={id:a.id,name:a.name,date:a.date,track:a.track,difficulty:a.difficulty,topics:a.topics,mode:a.mode,model:a.model,started:a.started,finished:Date.now(),items:a.answers};
 attempts=[entry,...attempts.filter(x=>x.id!==entry.id)].slice(0,500);
 active=null;resultId=entry.id;markCloudDirty();save();closeDialog();go('result');
}
function endEarly(){if(!active)return;recordAnswer(false,Date.now(),false);while(active){active.selected=null;recordAnswer(false,active.questionStarted??active.deadline-120000,false)}}
function reviewItem(i,index){
 const q=QMAP.get(i.id),isSkip=i.status==='skip',correct=i.status==='correct';
 if(!q)return '<article class="review-item"><div class="review-q">'+tt('Archived question '+(index+1),'காப்பகப்படுத்தப்பட்ட வினா '+(index+1))+'</div>'+tag(i.status)+'</article>';
 const your=isSkip?{en:'Skipped (X)',ta:'தவிர்க்கப்பட்டது (X)'}:q.options[i.chosen];
 return '<article class="review-item"><div class="labels">'+tag('#'+(index+1),'gray')+levelTag(q.difficulty)+pyqTag(q)+tag(plain(topic(q.topic).en,topic(q.topic).ta),'gray')+tag(correct?plain('Correct','சரி'):isSkip?plain('Skipped X','தவிர் X'):plain('Wrong','தவறு'),correct?'':isSkip?'gray':'red')+(i.timedOut?tag(plain('Time up','நேரம் முடிந்தது'),'gray'):'')+'</div><div class="review-q">'+tr(q.question)+'</div><div class="review-answer '+(correct?'':isSkip?'skip':'wrong')+'"><strong>'+tt('Your answer','உங்கள் பதில்')+'</strong>'+tr(your||{en:'Not recorded',ta:'பதிவு இல்லை'})+'</div><div class="review-answer"><strong>'+tt('Correct answer','சரியான பதில்')+'</strong>'+(q.reference?escape(q.keyText):(q.accepted||[q.answer]).map(i=>tr(q.options[i])).join(' / '))+'</div><div class="review-explain"><strong>'+tt('Explanation','விளக்கம்')+'</strong><p>'+tr(q.explanation)+'</p></div>'+(safeURL(q.source)?'<a class="review-source" href="'+escape(q.source)+'" target="_blank" rel="noopener noreferrer">'+tt(q.date?'Official source · '+q.date:'Reference source',q.date?'அதிகாரப்பூர்வ ஆதாரம் · '+q.date:'குறிப்பு ஆதாரம்')+'</a>':'')+(safeURL(q.pyq?.key)?'<a class="review-source" href="'+escape(q.pyq.key)+'" target="_blank" rel="noopener noreferrer">'+tt('Answer-key source','விடைக்குறிப்பு ஆதாரம்')+'</a>':'')+'</article>'
}
function topicAnalysis(a){let map=new Map();for(const i of a.items){let v=map.get(i.topic)||{topic:i.topic,total:0,correct:0};v.total++;if(i.status==='correct')v.correct++;map.set(i.topic,v)}return [...map.values()].sort((x,y)=>x.correct/x.total-y.correct/y.total||y.total-x.total)}
function motivation(res){if(res.pct===100)return ['Perfect score! Keep challenging yourself with new and advanced questions.','முழு மதிப்பெண்! புதிய மற்றும் மேம்பட்ட வினாக்களுடன் உங்களைத் தொடர்ந்து சவாலுக்கு உட்படுத்துங்கள்.'];if(res.pct>=80)return ['Strong progress. Review the few missed questions and keep your daily rhythm.','சிறந்த முன்னேற்றம். தவறிய சில வினாக்களை மீண்டும் படித்து தினசரிப் பயிற்சியைத் தொடருங்கள்.'];if(res.pct>=50)return ['Good effort. Review the missed concepts, stay focused and try again tomorrow.','நல்ல முயற்சி. தவறிய கருத்துகளை மீண்டும் படித்து, கவனத்துடன் நாளை மீண்டும் முயலுங்கள்.'];return ['Every mistake shows where to improve. You still have time. Study steadily, revise the basics, and come back stronger.','ஒவ்வொரு தவறும் மேம்படுத்த வேண்டிய இடத்தைக் காட்டுகிறது. இன்னும் நேரம் உள்ளது. அடிப்படைகளை மீண்டும் படித்து, கவனத்துடன் தொடர்ந்து முயற்சி செய்யுங்கள்.']}
function renderResult(){
 view='result';const a=attempts.find(x=>x.id===resultId);if(!a){go('history');return}
 const r=totals(a),m=motivation(r),anal=topicAnalysis(a),bad=anal.filter(x=>x.correct<x.total),duration=a.items.reduce((n,i)=>n+i.seconds,0);
 $('#app').innerHTML='<div class="result-head"><div class="eyebrow">TEST COMPLETE · தேர்வு நிறைவு</div><h1>'+tt('Well done, '+a.name+'!','வாழ்த்துகள், '+a.name+'!')+'</h1><p>'+tt('Here is how you performed. Learn from every answer.','உங்கள் தேர்வு முடிவு. ஒவ்வொரு பதிலிலிருந்தும் கற்றுக்கொள்ளுங்கள்.')+'</p></div><div class="result-layout"><section class="card result-card"><div class="score-ring" data-correct="'+r.correct/r.total*100+'" data-wrong="'+(r.correct+r.wrong)/r.total*100+'"><div><strong>'+r.pct+'%</strong><small>'+plain('score','மதிப்பெண்')+'</small></div></div><div class="flex-1"><div class="result-score">'+formatMark(r.net)+' / '+formatMark(r.max)+'</div><p class="muted">'+tt(a.mode==='model'?'Net model marks · '+modelMarks(a.model):'Total marks · no negative marking',a.mode==='model'?'நிகர மாதிரி மதிப்பெண் · '+modelMarks(a.model):'மொத்த மதிப்பெண் · எதிர்மறை மதிப்பெண் இல்லை')+qualification(a,r)+'</p><div class="legend-grid"><div><strong class="green-text">'+r.correct+'</strong><small>'+tt('Correct','சரி')+'</small></div><div><strong class="red-text">'+r.wrong+'</strong><small>'+tt('Wrong','தவறு')+'</small></div><div><strong class="gray-text">'+r.skip+' X</strong><small>'+tt('Skipped','தவிர்')+'</small></div></div><p class="note">'+tt('Attempted accuracy: '+r.accuracy+'% · Time: '+Math.floor(duration/60)+'m '+duration%60+'s','முயன்ற வினாக்களின் துல்லியம்: '+r.accuracy+'% · நேரம்: '+Math.floor(duration/60)+' நிமி '+duration%60+' வி')+'</p></div></section>'+
 '<section class="card">'+sTitle('Topic analysis','பாடப்பிரிவு பகுப்பாய்வு')+anal.slice(0,7).map(x=>'<div class="analysis-row"><div class="analysis-top"><strong>'+tr(topic(x.topic))+'</strong><span>'+x.correct+'/'+x.total+' · '+percent(x.correct,x.total)+'%</span></div><div class="mini-meter"><span data-width="'+percent(x.correct,x.total)+'"></span></div></div>').join('')+(anal.length>7?'<details><summary class="small muted">'+tt('More topics','மேலும் பாடங்கள்')+'</summary>'+anal.slice(7).map(x=>'<div class="analysis-row"><div class="analysis-top"><strong>'+tr(topic(x.topic))+'</strong><span>'+x.correct+'/'+x.total+'</span></div><div class="mini-meter"><span data-width="'+percent(x.correct,x.total)+'"></span></div></div>').join('')+'</details>':'')+'</section></div>'+
 '<div class="motivation"><span class="motivation-icon">✓</span><div><p>'+tt(m[0],m[1])+'</p>'+(bad.length?'<div class="small muted">'+tt('Focus first on '+bad.slice(0,2).map(x=>topic(x.topic).en).join(', ')+'.','முதலில் '+bad.slice(0,2).map(x=>topic(x.topic).ta).join(', ')+' பாடங்களில் கவனம் செலுத்தவும்.')+'</div>':'')+'</div></div><div class="btn-group mb-18">'+btn('Review mistakes','தவறுகளை மீள்பயிற்சி','revision-result','', 'data-id="'+escape(a.id)+'"')+btn('New test','புதிய தேர்வு','home','outline')+btn('View history','வரலாற்றைப் பார்','history','outline')+btn('Print / save result','முடிவைப் பதிவிறக்கு','print','outline')+'</div>'+
 '<section class="card">'+sTitle('Answer review','பதில் மறுஆய்வு','Questions, your answers and explanations','வினாக்கள், உங்கள் பதில்கள் மற்றும் விளக்கங்கள்')+'<div class="history-filter">'+[['all','All','அனைத்தும்'],['correct','Correct','சரி'],['wrong','Wrong','தவறு'],['skip','Skipped','தவிர்']].map(([id,en,ta])=>'<button class="pill '+(reviewFilter===id?'active':'')+'" data-action="review-filter" data-filter="'+id+'">'+tt(en,ta)+'</button>').join('')+'</div><div id="reviews">'+ (a.items.map((i,n)=>({i,n})).filter(({i})=>reviewFilter==='all'||i.status===reviewFilter).map(({i,n})=>reviewItem(i,n)).join('')||'<div class="history-empty">'+tt('No questions in this group.','இந்தப் பிரிவில் வினாக்கள் இல்லை.')+'</div>')+'</div></section>';
 // Keep the review empty message and enclosing tags well-formed.
 applyDynamicStyles();
 if(!$('#reviews'))return;
}
function renderHistory(){
 view='history';const st=stats(),mine=st.mine.slice().sort((a,b)=>b.finished-a.finished),mis=mistakes();
 $('#app').innerHTML=nav(tt('My test history','என் தேர்வு வரலாறு'),tt('See your progress, revisit mistakes and keep a backup.','முன்னேற்றத்தைக் காணவும், தவறுகளை மீண்டும் படிக்கவும், காப்புப்பிரதி வைத்திருக்கவும்.'))+
 '<div class="history-layout"><div class="stack"><section class="card">'+sTitle('Saved attempts','சேமித்த தேர்வுகள்',prefs.name?'History for '+prefs.name:'Enter your name to see your saved tests.',prefs.name?prefs.name+' பெயரின் தேர்வு வரலாறு':'சேமித்த தேர்வுகளைக் காண பெயரை உள்ளிடவும்.')+'<div class="field"><label for="historyName">'+tt('Name or learner profile','பெயர் அல்லது பயனர்')+'</label><input id="historyName" class="input" maxlength="60" value="'+escape(prefs.name)+'" placeholder="'+plain('Enter name used in test','தேர்வில் பயன்படுத்திய பெயரை உள்ளிடவும்')+'"></div><div class="btn-group mt">'+btn('Load history','வரலாற்றைத் திற','load-history','outline')+'</div><div class="divider"></div>'+
 (mine.length?mine.map(a=>{const r=totals(a);return '<div class="history-row"><div class="flex-1"><strong>'+escape(fmtDate(a.date))+' · '+escape(fmtTime(a.finished))+'</strong><small>'+escape(track(a.track).en)+' · '+a.items.length+' '+plain('questions','வினாக்கள்')+' · '+(a.mode==='smart'?plain('Smart revision','திட்டமிட்ட மீள்பயிற்சி'):a.mode==='revision'?plain('Revision','மீள்பயிற்சி'):a.mode==='model'?plain('Exam model','மாதிரி தேர்வு'):a.mode==='pyq'?'PYQ':plain('Practice','பயிற்சி'))+'</small></div><span class="history-score">'+formatMark(r.net)+'/'+formatMark(r.max)+'</span><button class="text-btn" data-action="view-result" data-id="'+escape(a.id)+'">'+tt('Review','பார்')+'</button></div>'}).join(''):'<div class="history-empty"><h3>'+tt('No tests yet','இதுவரை தேர்வுகள் இல்லை')+'</h3><p>'+tt('Start a practice to create your history.','வரலாற்றை உருவாக்க பயிற்சியைத் தொடங்கவும்.')+'</p></div>')+'</section>'+
 '<section class="card">'+sTitle('Recent score trend','சமீபத்திய மதிப்பெண் போக்கு')+(mine.length?mine.slice(0,7).reverse().map(a=>'<div class="analysis-row"><div class="analysis-top"><span>'+fmtDate(a.date)+' · '+fmtTime(a.finished)+'</span><strong>'+totals(a).pct+'%</strong></div><div class="mini-meter"><span data-width="'+Math.max(0,totals(a).pct)+'"></span></div></div>').join(''):'<p class="muted small">'+tt('A trend will appear after your first test.','முதல் தேர்வுக்குப் பிறகு மதிப்பெண் போக்கு தோன்றும்.')+'</p>')+'</section></div><aside class="stack"><section class="card">'+sTitle('Your statistics','உங்கள் புள்ளிவிவரம்')+'<div class="stats-grid">'+stat(st.streak,'Day streak','நாள் தொடர்')+stat(st.best+'%','Best score','சிறந்த மதிப்பெண்')+stat(st.avg+'%','Average score','சராசரி மதிப்பெண்')+stat(st.questions,'Questions practised','பயிற்சி வினாக்கள்')+'</div></section><section class="card">'+sTitle('Mistake revision','தவறு மீள்பயிற்சி')+'<div class="result-score">'+mis.length+'</div><p class="muted small">'+tt('Unresolved missed questions. Correct answers during revision clear them from the list.','இன்னும் சரியாகப் பதிலளிக்காத வினாக்கள். மீள்பயிற்சியில் சரியான பதில் அளித்தால் பட்டியலில் இருந்து நீக்கப்படும்.')+'</p><div class="mt">'+btn('Start revision','மீள்பயிற்சி தொடங்கு','revision','full')+'</div></section><section class="card">'+sTitle('History backup','வரலாற்றுக் காப்புப்பிரதி')+'<p class="muted small">'+(signedUser?tt('Only your previous scores and seen question IDs sync privately to your own Google Drive (hidden app folder). Use Sync now on another device or export a JSON backup.','உங்கள் முந்தைய மதிப்பெண்கள் மற்றும் வந்த வினாக்கள் மட்டுமே உங்கள் சொந்த Google Drive மறைவான app folder-இல் சேமிக்கப்படும். வேறு சாதனத்தில் Sync now பயன்படுத்தவும் அல்லது காப்புப்பிரதி எடுக்கவும்.'):tt('History is stored in this browser. Export a copy before clearing browser data or moving to another device.','வரலாறு இந்த உலாவியில் சேமிக்கப்படும். உலாவித் தரவை அழிக்குமுன் அல்லது வேறு சாதனத்திற்கு மாறுமுன் காப்புப்பிரதியைப் பதிவிறக்கவும்.'))+'</p><div class="btn-group mt">'+btn('Export backup','காப்புப்பிரதி பதிவிறக்கு','export','outline')+btn('Import backup','காப்புப்பிரதி ஏற்று','import','outline')+'</div></section></aside></div>';
 $('#app').insertAdjacentHTML?.('beforeend',paperHistoryHTML()+'<section class="card mt quick-card"><div><h3>'+tt('Smart revision','திட்டமிட்ட மீள்பயிற்சி')+'</h3><p class="small muted">'+tt(smartDue().length+' questions due today',smartDue().length+' வினாக்கள் இன்று')+'</p></div>'+btn('View study plan','படிப்பு திட்டம்','section','outline','data-view="mentor"')+'</section>');
 applyDynamicStyles();
}
function formatMark(n){return String(Math.round(n*100)/100)}
function modelMarks(id){const p=patterns.find(x=>x.id===id);if(!p)return '+1 / 0 / 0';const m=p.marks/p.n;return '+'+formatMark(m)+' / '+(p.negative?'−'+formatMark(m*p.negative):'0')+' / 0'}
function qualification(a,r){const p=patterns.find(x=>x.id===a.model);if(!p)return '';if(p.qualify)return '<br>'+tt('CSAT practice threshold: '+(r.net/r.max>=.33?'met':'not met')+' (33%)','CSAT பயிற்சித் தகுதி: '+(r.net/r.max>=.33?'எட்டப்பட்டது':'எட்டவில்லை')+' (33%)');if(p.languageGate){const lang=a.items.filter(i=>p.groups[0].topics.includes(i.topic)),c=lang.filter(i=>i.status==='correct').length;return '<br>'+tt('Language practice threshold: '+c+'/'+lang.length+' · '+(c/lang.length>=.4?'met':'not met')+' (40%); official rules apply','மொழிப் பயிற்சித் தகுதி: '+c+'/'+lang.length+' · '+(c/lang.length>=.4?'எட்டப்பட்டது':'எட்டவில்லை')+' (40%)')}return ''}
function pyqTag(q){return q.pyq?tag(q.pyq.year+' · '+q.pyq.exam+' · '+(q.reference?'Legacy paper reference · Q'+q.pyq.number:q.originalImported?'Key-matched import · Q'+q.pyq.number:q.pyq.adapted?'PYQ-based · adapted':q.pyq.verified?'PYQ':'Imported PYQ'),'year-tag'):tag(plain('Practice question','பயிற்சி வினா'),'practice-tag')}
function modelPool(p,g){return [...bank,...originalBank].filter(q=>g.topics.includes(q.topic)&&(!q.pyq||q.pyq.verified&&q.pyq.track===p.track))}
function modelPlan(p,n){const exact=p.groups.map(g=>g.n*n/p.n),counts=exact.map(Math.floor);let left=n-counts.reduce((a,b)=>a+b,0);const ranking=exact.map((v,i)=>[i,v-counts[i]]).sort((a,b)=>b[1]-a[1]);for(let k=0;k<left;k++)counts[ranking[k][0]]++;return p.groups.map((g,i)=>({...g,need:counts[i],available:new Set(modelPool(p,g).map(q=>q.base||q.id)).size}))}
function buildModel(p,n){const plan=modelPlan(p,n);if(plan.some(g=>g.available<g.need))return null;const random=rng(today()+prefs.name+p.id+n+Date.now());let result=[];for(const g of plan){const unique=new Map();for(const q of shuffle(modelPool(p,g),random)){const key=q.base||q.id;if(!unique.has(key))unique.set(key,q)}result.push(...shuffle([...unique.values()],random).slice(0,g.need).map(q=>({id:q.id,order:q.pyq?[0,1,2,3]:shuffle([0,1,2,3],random),topic:q.topic,difficulty:q.difficulty})))}return result}
function renderModel(){
 view='model';const p=patterns.find(x=>x.id===prefs.model)||patterns[0],n=[10,20,50,p.n].includes(prefs.modelCount)?prefs.modelCount:20,plan=modelPlan(p,n),ok=plan.every(g=>g.available>=g.need);
 $('#app').innerHTML='<div class="intro"><div><div class="eyebrow">EXAM MODEL</div><h1>'+tt('Train to the exam pattern.','தேர்வு முறையில் பயிற்சி செய்யுங்கள்.')+'</h1><p class="muted">'+tt('Official-style scoring and a shared paper timer. Questions are practice items unless labelled with a PYQ year.','அதிகாரப்பூர்வ முறை மதிப்பெண் மற்றும் மொத்த நேரம். ஆண்டு குறிப்பிடப்படாதவை பயிற்சி வினாக்கள்.')+'</p></div></div>'+resumeNotice()+'<div class="layout"><section class="card setup-card">'+sTitle('Build your model paper','மாதிரி வினாத்தாளை அமைக்கவும்')+'<div class="form"><div class="field">'+label('Your name','உங்கள் பெயர்','examName')+'<input id="examName" class="input" maxlength="60" value="'+escape(prefs.name)+'" placeholder="Name / பெயர்"></div><div class="field">'+label('Select examination & paper','தேர்வு மற்றும் தாள்','examPattern')+'<select id="examPattern">'+patterns.map(x=>'<option value="'+x.id+'" '+(x.id===p.id?'selected':'')+'>'+escape(plain(x.en,x.ta))+'</option>').join('')+'</select></div><div class="field"><div class="field-label">'+tt('Paper length','வினா எண்ணிக்கை')+'</div><div class="count-options exam-count">'+[10,20,50,p.n].map(c=>'<button class="count-button '+(c===n?'active':'')+'" data-action="model-count" data-count="'+c+'"><strong>'+c+'</strong><small>'+tt(c===p.n?'Full paper':'Mini test',c===p.n?'முழுத் தாள்':'சிறு தேர்வு')+'</small></button>').join('')+'</div></div><div class="config-summary"><div class="summary-line"><strong>'+tt('Model paper','மாதிரித் தாள்')+'</strong><strong>'+n+' Q · '+formatMark(n*p.marks/p.n)+' marks</strong></div><div class="summary-line"><span>'+tt('Shared timer','மொத்த நேரம்')+'</span><strong>'+formatMark(p.min*n/p.n)+' min</strong></div><div class="summary-line"><span>'+tt('Correct / Wrong / Skip','சரி / தவறு / தவிர்')+'</span><strong>'+modelMarks(p.id)+'</strong></div></div><div class="model-breakdown">'+plan.map(g=>'<div class="analysis-row"><div class="analysis-top"><strong>'+tt(g.name,g.ta)+'</strong><strong>'+g.need+'</strong></div><div class="mini-meter"><span data-width="'+g.need/n*100+'"></span></div><p class="caption">'+tt(g.available+' distinct underlying questions available',g.available+' தனித்துவமான வினாக்கள் உள்ளன')+'</p></div>').join('')+'</div>'+(!ok?'<div class="notice">'+tt('This length is not yet available without repeating underlying questions. Select a shorter paper or add sourced questions.','ஒரே கருத்து வினாக்களை மீண்டும் பயன்படுத்தாமல் இந்த எண்ணிக்கையை நிரப்ப முடியவில்லை. குறைந்த எண்ணிக்கையைத் தேர்ந்தெடுக்கவும் அல்லது ஆதார வினாக்களைச் சேர்க்கவும்.')+'</div>':'')+btn('Start model test','மாதிரித் தேர்வு தொடங்கு','model-start','full',ok?'':'disabled')+'<p class="caption">'+tt('Sequential practice: answers lock on submission. Mini tests use scaled sections and time, not actual official papers.','வரிசை முறையில் பதில்கள் பதிவு செய்தவுடன் பூட்டப்படும். சிறு தேர்வில் விகிதாசார நேரம் மற்றும் பாடப்பிரிவுகள்; இது அசல் வினாத்தாள் அல்ல.')+'</p></div></section><aside class="stack"><section class="card model-hero">'+sTitle('Official paper pattern','அதிகாரப்பூர்வ வினாத்தாள் முறை')+'<h2>'+tt(p.en,p.ta)+'</h2><div class="stats-grid">'+stat(p.n,'Questions','வினாக்கள்')+stat(p.marks,'Marks','மதிப்பெண்')+stat(p.min,'Minutes','நிமிடங்கள்')+stat(p.negative?'⅓':'0','Wrong deduction','தவறு கழிவு')+'</div>'+p.groups.map(g=>'<div class="rule"><strong>'+g.n+'</strong><span>'+tt(g.name,g.ta)+'</span></div>').join('')+(p.qualify?'<div class="notice">'+tt('CSAT qualifying: 33% (66.67/200).','CSAT தகுதி: 33% (66.67/200).')+'</div>':'')+(p.languageGate?'<div class="notice">'+tt('Language section: minimum 40% (60/150) in full official paper; check latest notification.','மொழிப் பிரிவு: முழு அதிகாரப்பூர்வத் தாளில் குறைந்தது 40% (60/150); சமீபத்திய அறிவிப்பைப் பார்க்கவும்.')+'</div>':'')+'<a class="review-source" target="_blank" rel="noopener" href="'+escape(p.source)+'">'+tt('Official exam notice / scheme','அதிகாரப்பூர்வத் தேர்வு அறிவிப்பு')+'</a></section><section class="card">'+sTitle('Daily practice is different','தினசரி பயிற்சி வேறு')+'<p>'+tt('Your daily 20-question habit keeps +1 / 0 / 0 and 2 minutes per question. Only exam model uses official-style negative marking.','தினசரி 20 வினா பயிற்சியில் +1 / 0 / 0 மற்றும் வினாவிற்கு 2 நிமிடம். மாதிரித் தேர்வில் மட்டும் அதிகாரப்பூர்வ முறை எதிர்மறை மதிப்பெண்.')+'</p>'+btn('Daily practice','தினசரி பயிற்சி','home','outline')+'</section></aside></div>';
 applyDynamicStyles();
}
function resumeNotice(){if(paperActive)return '<div class="notice mb-16">'+tt('A full paper is running.','முழுத் தாள் தேர்வு நடைபெறுகிறது.')+' '+btn('Resume paper','தொடரவும்','paper-resume','outline')+'</div>';return active?'<div class="notice mb-16">'+tt('An attempt is still running.','ஒரு தேர்வு நடைபெறுகிறது.')+' '+btn('Resume','தொடரவும்','resume','outline')+'</div>':''}
function startModel(){if(active){go('test');return}const p=patterns.find(x=>x.id===prefs.model)||patterns[0],n=[10,20,50,p.n].includes(prefs.modelCount)?prefs.modelCount:20;start(buildModel(p,n),'model',p)}
function safeURL(s){try{let u=new URL(s);return u.protocol==='https:'}catch{return false}}
function pyqList(){return originalBank.filter(q=>(prefs.pyqExam==='all'||q.pyq.track===prefs.pyqExam)&&(prefs.pyqYear==='all'||String(q.pyq.year)===prefs.pyqYear))}
function renderPYQ(){
 view='pyq';const papers=window.AVAI_ORIGINALS.papers,list=pyqList(),years=[...new Set(papers.filter(p=>prefs.pyqExam==='all'||p.track===prefs.pyqExam).map(p=>String(p.year)))].sort().reverse();
 const choicePapers=papers.filter(p=>(prefs.pyqExam==='all'||p.track===prefs.pyqExam)&&(prefs.pyqYear==='all'||String(p.year)===prefs.pyqYear));
 const pairs=choicePapers.flatMap(p=>Object.keys(p.series).map(series=>({p,series})));
 $('#app').innerHTML='<div class="intro"><div><div class="eyebrow">PREVIOUS-YEAR QUESTIONS</div><h1>'+tt('Original questions, on screen.','அசல் வினாக்கள், உங்கள் திரையில்.')+'</h1><p class="muted">'+tt('Practise the imported Tamil + English questions without opening a PDF.','PDF திறக்காமல் ஏற்றப்பட்ட தமிழ் + ஆங்கில வினாக்களைப் பயிற்சி செய்யலாம்.')+'</p></div><span class="status-chip">'+originalBank.length+' '+tt('Key-matched text records','விடைக்குறிப்புடன் பொருந்திய வினாக்கள்')+'</span></div>'+resumeNotice()+
 '<div class="layout"><div class="stack"><section class="card">'+sTitle('Original PYQ bank','அசல் முந்தைய வினாக்கள்')+
 '<div class="form"><div class="field">'+label('Your name','உங்கள் பெயர்','pyqName')+'<input id="pyqName" class="input" maxlength="60" value="'+escape(prefs.name)+'" placeholder="Name / பெயர்"></div>'+
 '<div class="select-row"><div class="field">'+label('Exam','தேர்வு','pyqExam')+'<select id="pyqExam">'+TRACKS.map(t=>'<option value="'+t.id+'" '+(prefs.pyqExam===t.id?'selected':'')+'>'+escape(plain(t.en,t.ta))+'</option>').join('')+'</select></div><div class="field">'+label('Year','ஆண்டு','pyqYear')+'<select id="pyqYear"><option value="all">'+plain('All years','அனைத்து ஆண்டுகள்')+'</option>'+years.map(y=>'<option '+(prefs.pyqYear===y?'selected':'')+'>'+y+'</option>').join('')+'</select></div></div>'+
 (list.length?btn('Start '+Math.min(20,list.length)+' original PYQs','அசல் '+Math.min(20,list.length)+' வினாக்கள் தொடங்கு','pyq-start','full'):'<div class="archive-empty"><strong>'+tt('No original question text imported in this selection yet.','இந்தப் பிரிவில் அசல் வினா உரை இன்னும் ஏற்றப்படவில்லை.')+'</strong><p>'+tt('Final keys alone cannot provide the question or options. Import a rights-cleared bilingual bank using the panel. Until then, Daily Test uses fully on-screen practice questions.','விடைக்குறிப்பு மட்டும் வினா அல்லது விருப்பங்களை வழங்காது. அனுமதி பெற்ற இருமொழித் தரவை ஏற்றவும். அதுவரை தினசரி தேர்வில் திரையிலேயே பயிற்சி வினாக்கள் வரும்.')+'</p></div>')+'</div>'+
 list.slice(0,100).map(q=>'<article class="archive-row"><div class="labels">'+pyqTag(q)+levelTag(q.difficulty)+tag('Q'+q.pyq.number,'gray')+'</div><p><strong>'+tr(q.question)+'</strong></p><details><summary>'+tt('View options','விருப்பங்களைப் பார்')+'</summary><ol type="A" class="pyq-options">'+q.options.map(o=>'<li>'+tr(o)+'</li>').join('')+'</ol></details><p class="caption">'+tt(q.languageSource==='translated'?'User-supplied translation; not an official bilingual edition.':'User-confirmed bilingual text; transcription not independently audited.',q.languageSource==='translated'?'வழங்கியவரின் மொழிபெயர்ப்பு; அதிகாரப்பூர்வ இருமொழிப் பதிப்பு அல்ல.':'வழங்கியவர் உறுதி செய்த இருமொழி உரை; தனி உரைச் சரிபார்ப்பு இல்லை.')+'</p>'+(safeURL(q.source)?'<a href="'+escape(q.source)+'" target="_blank" rel="noopener noreferrer">Source / ஆதாரம்</a>':'')+(safeURL(q.source)&&safeURL(q.pyq?.key)?' · ':'')+(safeURL(q.pyq?.key)?'<a href="'+escape(q.pyq.key)+'" target="_blank" rel="noopener noreferrer">Final key / இறுதி விடை</a>':'')+'</article>').join('')+
 (list.length>100?'<p class="caption">'+tt('First 100 of '+list.length+' records displayed; all matching questions are eligible for tests.','முதல் 100 / '+list.length+' பதிவுகள்; அனைத்துப் பொருந்திய வினாக்களும் தேர்வில் வரும்.')+'</p>':'')+'</section></div>'+
 '<aside class="stack"><section class="card import-card">'+sTitle('Import original questions','அசல் வினாக்களை ஏற்று','One time per question bank. No PDF needed during practice.','ஒருமுறை ஏற்றினால் போதும். பயிற்சிக்குப் PDF தேவையில்லை.')+
 (originalLoadError?'<div class="notice">'+escape(originalLoadError)+'</div>':'')+
 '<div class="form"><div class="field">'+label('1. Paper and exact booklet','1. தாள் மற்றும் துல்லியமான வரிசை','originalPaper')+'<select id="originalPaper">'+pairs.map(({p,series})=>'<option value="'+escape(JSON.stringify([p.id,series]))+'">'+escape(p.year+' · '+p.title+' · '+series+' ('+p.id+')')+'</option>').join('')+'</select></div>'+btn('Download JSON template','JSON மாதிரியைப் பதிவிறக்கு','pyq-template','outline',pairs.length?'':'disabled')+
 '<p class="caption">'+tt('Fill question number, topic, difficulty, Tamil + English question and four options in the printed order. The app selects the correct option from the official final-key dataset. Use a separate template for each booklet; fill in the language provenance.','வினா எண், பாடம், சிரமம், தமிழ் + ஆங்கில வினா மற்றும் அசல் வரிசையில் நான்கு விடைகளை நிரப்பவும். அதிகாரப்பூர்வ இறுதி விடையிலிருந்து சரியான விடை பெறப்படும். மொழி ஆதாரத்தைக் குறிப்பிடவும்.')+'</p>'+
 '<label class="rights-check"><input type="checkbox" id="originalRights"> <span>'+tt('I have permission to use the text and have checked the booklet order and translation.','உரையைப் பயன்படுத்த அனுமதி உள்ளது; தாள் வரிசை மற்றும் மொழிபெயர்ப்பைச் சரிபார்த்துள்ளேன்.')+'</span></label>'+
 btn('2. Import original PYQ JSON','2. அசல் PYQ JSON ஏற்று','pyq-import','full')+
 (originalRaw?btn('Export imported bank','ஏற்றப்பட்ட வங்கியைப் பதிவிறக்கு','pyq-export','outline'):'')+
 '<p class="note">'+tt('Imports stay in this browser and are not automatically uploaded to Firebase. Copyright permission is your responsibility. Text-based four-option questions only; cancelled/all-correct entries are not scored.','ஏற்றப்பட்ட தரவு இந்த உலாவியில் மட்டும் இருக்கும்; Firebase-க்கு தானாக அனுப்பப்படாது. பதிப்புரிமை அனுமதி உங்கள் பொறுப்பு. நான்கு விடைகள் கொண்ட உரை வினாக்கள் மட்டும்; ரத்து செய்யப்பட்ட வினாக்கள் மதிப்பீடு செய்யப்படாது.')+'</p></div></section>'+
 '<section class="card">'+sTitle('Coverage','தரவுநிலை')+'<div class="stats-grid">'+stat(papers.length,'Paper / language versions','தாள் / மொழிப் பதிப்புகள்')+stat(papers.reduce((s,p)=>s+Object.keys(p.series).length,0),'Complete final-key sets','முழு இறுதி விடைத் தொகுப்புகள்')+stat(originalBank.length,'In-app original text','திரையில் அசல் உரை')+stat(publishedPYQ.length,'Adapted practice examples','மாற்றிய பயிற்சி மாதிரிகள்')+'</div><p class="note">'+tt('A key-match verifies scoring metadata, not transcription accuracy. Missing years and unimported original texts are not claimed to be present.','விடைக்குறிப்பு பொருத்தம் மதிப்பீட்டை உறுதி செய்யும்; உரையின் துல்லியத்தை அல்ல. இல்லாத ஆண்டுகள் மற்றும் ஏற்றப்படாத அசல் உரைகள் இருப்பதாகக் கூறவில்லை.')+'</p>'+btn('View official source archive','அதிகாரப்பூர்வ காப்பகத்தைப் பார்','section','outline','data-view="papers"')+'</section></aside></div>';
}
function startPYQ(){if(active){go('test');return}const list=shuffle(pyqList(),rng(today()+prefs.name+Date.now())).slice(0,20);start(list.map(q=>({id:q.id,order:[0,1,2,3],topic:q.topic,difficulty:q.difficulty})),'pyq')}
function saveJSON(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function downloadPYQTemplate(){
 const selection=$('#originalPaper')?.value;if(!selection){toast('Select a paper / தாளைத் தேர்வு செய்யவும்');return}
 const [paperId,series]=JSON.parse(selection),example={format:window.AVAI_ORIGINALS.FORMAT,papers:[{paperId,series,languageSource:'',questions:[{number:null,topic:'',difficulty:'',question:{en:'',ta:''},options:[{en:'',ta:''},{en:'',ta:''},{en:'',ta:''},{en:'',ta:''}]}]}],instructions:{languageSource:'official-bilingual or translated',topic:window.AVAI_ORIGINALS.topics,difficulty:window.AVAI_ORIGINALS.levels,number:'Printed question number (integer). Duplicate the empty question object for each item.',options:'A, B, C, D in unchanged printed order. No answer needed; final key is bundled.',explanation:'Optional bilingual {en, ta}. Blank template has no exam text.'}};
 saveJSON(example,'avai-original-'+paperId+'.json');
}
function addOriginalImport(data){
 const next=window.AVAI_ORIGINALS.merge(originalRaw,data);
 const combined=bundledRaw?window.AVAI_ORIGINALS.merge(bundledRaw,next.data):next;
 const payload=JSON.stringify(next.data);
 if(payload.length>4000000)throw Error('Combined local import exceeds 4 MB; use a reviewed bundled dataset for larger banks.');
 localStorage.setItem(ORIGINAL_STORE,payload);
 originalRaw=next.data;originalBank=combined.questions;for(const q of originalBank)QMAP.set(q.id,q);
 originalLoadError='';return {count:next.questions.length,excluded:next.excluded.length};
}
async function importPYQ(e){
 const f=e.target.files?.[0];e.target.value='';if(!f)return;
 if(!$('#originalRights')?.checked){toast(plain('Confirm permission, booklet order and translation first.','முதலில் அனுமதி, தாள் வரிசை மற்றும் மொழிபெயர்ப்பை உறுதி செய்யவும்.'));return}
 try{if(f.size>4000000)throw Error('Import exceeds 4 MB.');const data=JSON.parse(await f.text()),r=addOriginalImport(data);renderPYQ();toast(plain(r.count+' local questions ready; '+r.excluded+' excluded by final key.',r.count+' வினாக்கள் தயார்; '+r.excluded+' இறுதி விடையால் நீக்கப்பட்டன.'))}catch(err){toast(err.message)}
}
function renderSyllabus(){view='syllabus';const ix=Number.isInteger(prefs.prompt)&&prompts[prefs.prompt]?prefs.prompt:0,p=prompts[ix];let draft='';try{draft=localStorage.getItem('avai-mains-'+(signedUser?signedUser.uid:keyName(prefs.name))+'-'+ix)||''}catch{}$('#app').innerHTML='<div class="intro"><div><div class="eyebrow">SYLLABUS & MAINS</div><h1>'+tt('Know what to study.','என்ன படிக்க வேண்டும் என அறிக.')+'</h1><p class="muted">'+tt('Cover the exam syllabus, then practise written answers.','தேர்வு பாடத்திட்டத்தைக் கற்று எழுத்துப் பயிற்சி செய்யுங்கள்.')+'</p></div></div>'+resumeNotice()+'<div class="layout"><section class="card">'+sTitle('Syllabus map','பாடத்திட்ட வரைபடம்')+syllabus.map((x,i)=>'<details class="syllabus-detail" '+(i===0?'open':'')+'><summary>'+tt(x.en,x.ta)+'</summary><p>'+tt(x.detail,x.detailTa)+'</p></details>').join('')+'<div class="btn-group mt"><a class="btn outline" href="https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2026/" target="_blank" rel="noopener">UPSC syllabus ↗</a><a class="btn outline" href="https://tnpsc.gov.in/english/syllabus.html" target="_blank" rel="noopener">TNPSC syllabus ↗</a></div></section><aside class="stack"><section class="card">'+sTitle('Mains writing practice','முதன்மை எழுத்துப் பயிற்சி')+'<p class="caption">'+tt('Original practice prompts; no official marks or AI evaluation.','அசல் பயிற்சித் தலைப்புகள்; அதிகாரப்பூர்வ மதிப்பெண் அல்லது AI மதிப்பீடு இல்லை.')+'</p><div class="field mt">'+label('Paper','தாள்','mainsPrompt')+'<select id="mainsPrompt">'+prompts.map((x,i)=>'<option value="'+i+'" '+(ix===i?'selected':'')+'>'+escape(x.paper)+'</option>').join('')+'</select></div><div class="writing-prompt"><strong>'+tt(p.en,p.ta)+'</strong><p class="small muted">'+p.words+' words · '+p.min+' min · '+tt('Suggested practice target','பயிற்சி இலக்கு')+'</p></div><textarea class="input writing-area" id="mainsDraft" placeholder="Write your answer / பதிலை எழுதுக">'+escape(draft)+'</textarea><div class="mt">'+btn('Save answer draft','பதிலைச் சேமி','mains-save','full')+'</div><p class="caption mt">'+tt('Self-check: clear introduction, key points, examples, balanced conclusion. Draft saved locally under current learner name.','சுயமதிப்பீடு: தெளிவான அறிமுகம், முக்கிய கருத்துகள், எடுத்துக்காட்டுகள், சமநிலையான முடிவு. வரைவு தற்போதைய பெயரில் இந்த உலாவியில் சேமிக்கப்படும்.')+'</p></section>'+renderNews()+'</aside></div>'}
function saveMains(){if(!prefs.name.trim()){toast(plain('Enter your name in daily practice first.','தினசரி பயிற்சியில் முதலில் பெயரை உள்ளிடவும்.'));return}try{localStorage.setItem('avai-mains-'+(signedUser?signedUser.uid:keyName(prefs.name))+'-'+prefs.prompt,$('#mainsDraft').value);toast(plain('Draft saved locally.','வரைவு சேமிக்கப்பட்டது.'))}catch{toast(plain('Could not save draft.','வரைவைச் சேமிக்க முடியவில்லை.'))}}

// ---------------------- Mentorship, revision and syllabus ----------------------
function addDays(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function revisionSchedule(list=myAttempts()){
 const queue=new Map(),steps=[1,3,7];
 for(const a of [...list].sort((x,y)=>x.finished-y.finished)){for(const i of a.items){
  if(!QMAP.has(i.id)||QMAP.get(i.id).reference)continue;
  const old=queue.get(i.id);
  if(i.status!=='correct'){queue.set(i.id,{id:i.id,origin:a.date,step:0,due:addDays(a.date,1),mastered:false});continue}
  if(old&&!old.mastered&&['revision','smart'].includes(a.mode)&&a.date>=old.due){
   old.step++;if(old.step>=steps.length){old.mastered=true;old.due=null}else{old.due=addDays(old.origin,steps[old.step]);if(old.due<=a.date)old.due=addDays(a.date,1)}
  }
 }}
 return [...queue.values()].sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
}
function smartDue(){return revisionSchedule().filter(x=>!x.mastered&&x.due<=today())}
function startSmart(){if(!prefs.name.trim()){go('home');toast(plain('Enter your name first.','முதலில் பெயரை உள்ளிடவும்.'));return}const due=smartDue();if(!due.length){toast(plain('No scheduled reviews are due today.','இன்று திட்டமிட்ட மீள்பயிற்சி இல்லை.'));return}revision(due.map(x=>x.id),'smart')}
function localStudy(id,val){if(!prefs.name.trim()&&!signedUser){toast(plain('Enter your name first.','முதலில் பெயரை உள்ளிடுங்கள்.'));go('home');return}if(!signedUser)id='guest:'+keyName(prefs.name)+':'+id;const record={id,value:val,updated:Date.now()};studyRecords[id]=record;save()}
function studyVal(id,fallback=0){return studyRecords[signedUser?id:'guest:'+keyName(prefs.name)+':'+id]?.value??fallback}
function renderMentor(){
 view='mentor';const s=window.AVAI_STUDY,group=prefs.studyTrack||'upsc',isUP=group==='upsc',day=prefs.planDay||today(),sunday=new Date(day+'T12:00:00Z').getUTCDay()===0,topics=TOPICS.filter(t=>!isUP||t.track==='all'),progress=topics.map(t=>Number(studyVal('topic-'+group+'-'+t.id))),done=progress.filter(v=>v>=2).length,queued=revisionSchedule(),due=queued.filter(x=>!x.mastered&&x.due<=today()),upcoming=queued.filter(x=>!x.mastered&&x.due>today()),mastered=queued.filter(x=>x.mastered).length;
 const completed=s.slots.filter((x,i)=>x[2]==='Study'&&studyVal('slot-'+day+'-'+i,false)).length;
 const namePrompt=!prefs.name?'<div class="notice">'+tt('Enter your name in Daily Practice or sign in to create personal progress.','தினசரி பயிற்சியில் பெயரை உள்ளிடுங்கள் அல்லது உள்நுழையுங்கள்.')+' '+btn('Set your name','பெயரை அமை','home','outline')+'</div>':'';
 $('#app').innerHTML='<div class="intro"><div><div class="eyebrow">STUDY PLANNER · பயிற்சி திட்டம்</div><h1>'+tt('Study with a plan.','திட்டமிட்டுப் படிப்போம்.')+'</h1><p class="muted">'+tt('Active recall, syllabus coverage and a daily routine.','நினைவுகூரல், பாடத்திட்ட முன்னேற்றம், தினசரி நடைமுறை.')+'</p></div>'+tag(plain('Personal progress','தனிப்பட்ட முன்னேற்றம்'),'year-tag')+'</div>'+namePrompt+resumeNotice()+
 '<section class="card mentor-feature"><div class="range-label"><div>'+sTitle('Smart revision · Day 1 / 3 / 7','திட்டமிட்ட மீள்பயிற்சி · நாள் 1 / 3 / 7','Missed questions return on the next scheduled review day. A wrong answer resets the cycle.','தவறான வினாக்கள் அடுத்த திட்ட நாளில் திரும்பும்; தவறான பதில் சுழற்சியை மீண்டும் தொடங்கும்.')+'</div>'+btn('Start due review','இன்றைய மீள்பயிற்சி','smart-review','',due.length?'':'disabled')+'</div><div class="stats-grid mentor-stats">'+stat(due.length,'Due today','இன்று')+stat(upcoming.length,'Upcoming','அடுத்த நாட்கள்')+stat(mastered,'Mastered','முழுமை')+stat(queued.length,'Tracked mistakes','பதிவு செய்த தவறுகள்')+'</div>'+(upcoming.length?'<p class="caption">'+tt('Next review: '+fmtDate(upcoming[0].due),'அடுத்த மீள்பயிற்சி: '+fmtDate(upcoming[0].due))+'</p>':'')+'</section>'+
 '<div class="mentor-layout"><section class="card"><div class="range-label">'+sTitle('Syllabus tracker','பாடத்திட்ட முன்னேற்றம்')+'<select id="studyTrack" aria-label="Study exam">'+TRACKS.filter(t=>t.id!=='all').map(t=>'<option value="'+t.id+'" '+(group===t.id?'selected':'')+'>'+escape(plain(t.en,t.ta))+'</option>').join('')+'</select></div><div class="tracker-percentage"><strong>'+percent(done,topics.length)+'%</strong><span>'+tt(done+' of '+topics.length+' subjects revised or mastered',topics.length+' பாடங்களில் '+done+' மீளாய்வு அல்லது முழுமை')+'</span></div><div class="mini-meter"><span data-width="'+percent(done,topics.length)+'"></span></div><div class="tracker-list">'+topics.map((t,i)=>'<div class="tracker-row"><span>'+tr(t)+'</span><select class="tracker-select" data-track-topic="'+t.id+'" aria-label="'+escape(t.en)+' status">'+[['0','Not started','தொடங்கவில்லை'],['1','Studying','படிக்கிறேன்'],['2','Revised','மீளாய்வு'],['3','Mastered','முழுமை']].map(([v,en,ta])=>'<option value="'+v+'" '+(Number(v)===progress[i]?'selected':'')+'>'+escape(plain(en,ta))+'</option>').join('')+'</select></div>').join('')+'</div><p class="caption">'+tt('Self-reported subject progress, not a completion guarantee.','நீங்களே பதிவு செய்யும் பாட முன்னேற்றம்; தேர்ச்சி உத்தரவாதம் அல்ல.')+'</p></section><aside class="stack"><section class="card">'+sTitle('How to study · 3-step loop','3 படிகள்: படி, நினைவுகூர், சரிபார்')+s.loop.map((r,i)=>'<div class="loop-step"><span class="step-number">'+(i+1)+'</span><div><strong>'+tt(r[0],r[1])+'</strong><p>'+tt(r[2],r[3])+'</p></div></div>').join('')+'</section><section class="card">'+sTitle(isUP?'UPSC study rules':'TNPSC study rules',isUP?'UPSC படிப்பு விதிகள்':'TNPSC படிப்பு விதிகள்')+s.rules[isUP?'upsc':'tnpsc'].map((r,i)=>'<details class="syllabus-detail" '+(i===0?'open':'')+'><summary>'+tt(r[0],r[1])+'</summary><p>'+tt(r[2],r[3])+'</p></details>').join('')+'</section></aside></div>'+
 '<section class="card timetable-card"><div class="range-label"><div>'+sTitle('Master timetable · 05:30–22:00','முழு நேர அட்டவணை · 05:30–22:00')+'<p class="caption">'+tt('Choose a date and tick completed study blocks. Adapt the plan to your energy and commitments.','தேதியைத் தேர்ந்தெடுத்து முடித்த படிப்பு நேரங்களை குறிக்கவும். உங்கள் சூழ்நிலைக்கேற்ப மாற்றவும்.')+'</p></div><input class="input date-input" id="planDay" type="date" value="'+escape(day)+'"></div><div class="plan-head"><div><strong>'+tt(sunday?'Sunday · Revision + mock':'Monday–Saturday · Learning + practice',sunday?'ஞாயிறு · மீளாய்வு + மாதிரித் தேர்வு':'திங்கள்–சனி · கற்றல் + பயிற்சி')+'</strong><div class="small muted">'+escape(fmtDate(day))+'</div></div>'+tag(completed+'/6 '+plain('study blocks','படிப்பு நேரங்கள்'),'mark-tag')+'</div><div class="timetable-grid">'+s.slots.map((r,i)=>{const study=r[2]==='Study';const checked=Boolean(studyVal('slot-'+day+'-'+i,false));let en=sunday?r[5]:r[3],ta=sunday?r[6]:r[4];if(sunday&&i===7&&!isUP){en='TNPSC full mock needs 3 hours (14:00–17:00). Adjust lunch/rest and do key review in the evening.';ta='TNPSC முழுத் தேர்வுக்கு 3 மணி (14:00–17:00). மதிய ஓய்வை மாற்றி மாலையில் விடைகளை ஆராயுங்கள்.'}return '<div class="time-row '+(study?'study-slot':'personal-slot')+(checked?' completed':'')+'"><div class="time-col"><strong>'+escape(r[0])+'</strong><small>'+escape(r[1])+'</small></div><div><span class="time-category">'+escape(r[2])+'</span><div class="time-activity">'+tt(en,ta)+'</div></div>'+(study?'<button class="check-slot '+(checked?'checked':'')+'" data-action="slot-toggle" data-slot="'+i+'" aria-label="'+escape(checked?'Mark incomplete':'Mark complete')+'" aria-pressed="'+checked+'">'+(checked?'✓':'○')+'</button>':'<span></span>')+'</div>'}).join('')+'</div><p class="caption mt">'+tt('Sunday two-hour mock suits UPSC. TNPSC full papers need three hours. Keep sleep and breaks; the timetable is a suggested routine, not a compulsory schedule.','ஞாயிறு இரண்டு மணி மாதிரித் தேர்வு UPSC-க்கு ஏற்றது. TNPSC முழுத் தாளுக்கு மூன்று மணி தேவை. தூக்கம், ஓய்வைத் தக்கவைக்கவும்; இது பரிந்துரை மட்டுமே.')+'</p></section>';
 applyDynamicStyles();
}
// ---------------------- Official paper companion / OMR ----------------------
function paperData(){return window.AVAI_PAPERS||{papers:[],archive:[],checked:''}}
function paperById(id){return paperData().papers.find(p=>p.id===id)}
function paperScore(p,series,choices){
 const keys=p.series[series],points=p.marks/p.n;let correct=0,wrong=0,skip=0,excluded=0;const results=[];
 keys.forEach((k,i)=>{let c=choices[i]||'X',status=k==='ALL'?'excluded':c==='X'?'skip':k.split('/').includes(c)?'correct':'wrong';if(status==='correct')correct++;else if(status==='wrong')wrong++;else if(status==='skip')skip++;else excluded++;results.push({q:i+1,c,k,status})});
 return {correct,wrong,skip,excluded,points,net:correct*points-wrong*points*p.negative,max:(keys.length-excluded)*points,results};
}
function archiveCoverage(data,filter){
 const tracks=TRACKS.slice(1).filter(t=>filter==='all'||t.id===filter),years=Array.from({length:16},(_,i)=>2026-i);
 let html='<details class="card mt"><summary><strong>'+tt('Year-by-year coverage · 2011–2026','ஆண்டு வாரியான தரவுநிலை · 2011–2026')+'</strong></summary><p class="caption mt">'+tt('✓ final key loaded; Link means an official source listed without a loaded final key; — means no verified entry yet (not proof that an exam was held). Before 2011: not verified. Descriptive papers do not have objective final keys.','✓ இறுதி விடை ஏற்றப்பட்டது; Link என்பது அதிகாரப்பூர்வ இணைப்பு மட்டும்; — என்பது உறுதி செய்யப்பட்ட பதிவு இல்லை (அந்த ஆண்டு தேர்வு நடந்ததற்கான சான்றல்ல). 2011க்கு முந்தையவை உறுதி செய்யப்படவில்லை.')+'</p><div class="coverage-scroll"><table class="coverage-table"><thead><tr><th>Year</th>'+tracks.map(t=>'<th>'+escape(t.en)+'</th>').join('')+'</tr></thead><tbody>'+years.map(y=>'<tr><th>'+y+'</th>'+tracks.map(t=>{const finals=data.papers.filter(p=>p.year===y&&p.track===t.id).length,links=data.archive.filter(p=>p.year===y&&p.track===t.id).length;return '<td>'+(finals?'<span class="green-text">✓ '+finals+'</span>':'')+(links?'<span class="small muted"> '+links+' '+plain('link','இணைப்பு')+'</span>':'')+(!finals&&!links?'—':'')+'</td>'}).join('')+'</tr>').join('')+'</tbody></table></div></details>';return html;
}
function renderPapers(){
 view='papers';const data=paperData(),filter=prefs.paperTrack||'all',year=prefs.paperYear||'all',all=[...data.papers.map(p=>({...p,status:'final'})),...data.archive],years=Array.from({length:16},(_,i)=>2026-i),list=all.filter(p=>(filter==='all'||p.track===filter)&&(year==='all'||String(p.year)===year)).sort((a,b)=>b.year-a.year||a.track.localeCompare(b.track)),count=data.papers.reduce((n,p)=>n+Object.keys(p.series).length,0);
 $('#app').innerHTML='<div class="intro"><div><div class="eyebrow">OFFICIAL QUESTION PAPERS</div><h1>'+tt('Official paper & final-key sources.','அசல் வினாத்தாள் மற்றும் இறுதி விடை ஆதாரங்கள்.')+'</h1><p class="muted">'+tt('Use this archive to identify the source paper and final key for imports. All new practice uses on-screen question text.','ஏற்றுவதற்கான தாள் மற்றும் இறுதி விடையை இங்கு கண்டறியலாம். புதிய பயிற்சி அனைத்தும் திரையிலேயே வினா உரையுடன் நடைபெறும்.')+'</p></div></div>'+resumeNotice()+(paperActive?'<div class="notice">'+tt('Your paper attempt is running.','உங்கள் தாள் தேர்வு நடைபெறுகிறது.')+' '+btn('Resume paper','தொடரவும்','paper-resume','outline')+'</div>':'')+
 '<section class="card paper-summary"><div class="stats-grid mentor-stats">'+stat(data.papers.length,'Key-covered paper versions','விடைக்குறிப்பு உள்ள தாள்கள்')+stat(count,'Final key sets','இறுதி விடைத் தொகுப்புகள்')+stat(data.archive.length,'Additional archive links','கூடுதல் காப்பகம்')+stat(data.checked,'Sources checked','ஆதாரம் சரிபார்ப்பு')+'</div><p class="caption">'+tt('Archive entries are links, not a complete historical question database. Original text is visible in AVAI only when authorized bilingual records are imported. Indexed years differ by exam; earlier records and missing final keys are not claimed as collected.','காப்பகம் இணைப்புகள் மட்டுமே; அனைத்து ஆண்டுகளின் முழுத் தரவுத்தளம் அல்ல. அசல் வினாக்கள் அதிகாரப்பூர்வ தளத்தில் உள்ளன.')+'</p></section>'+archiveCoverage(data,filter)+
 '<div class="paper-filters"><div class="field">'+label('Exam','தேர்வு','paperTrack')+'<select id="paperTrack">'+TRACKS.map(t=>'<option value="'+t.id+'" '+(filter===t.id?'selected':'')+'>'+escape(plain(t.en,t.ta))+'</option>').join('')+'</select></div><div class="field">'+label('Year','ஆண்டு','paperYear')+'<select id="paperYear"><option value="all">'+plain('All years','அனைத்து ஆண்டுகள்')+'</option>'+years.map(y=>'<option '+(String(y)===year?'selected':'')+'>'+y+'</option>').join('')+'</select></div></div>'+
 '<div class="paper-grid">'+(!list.length?'<section class="card archive-empty"><strong>'+tt('No verified entry for this year and exam yet.','இந்த ஆண்டு / தேர்வுக்கு உறுதி செய்யப்பட்ட பதிவு இன்னும் இல்லை.')+'</strong><p>'+tt('Check the official archives below. This does not establish that an exam was held or cancelled.','கீழுள்ள அதிகாரப்பூர்வக் காப்பகத்தைப் பார்க்கவும்.')+'</p></section>':'')+list.map(p=>'<article class="card paper-card"><div class="labels">'+tag(String(p.year),'year-tag')+tag(p.status==='final'?plain('Final key','இறுதி விடை'):p.status==='tentative'?plain('Tentative booklet','தற்காலிக தாள்'):p.status==='descriptive'?plain('Descriptive · no MCQ key','எழுத்துத் தேர்வு'):p.status==='paper-only'?plain('Paper only','வினாத்தாள் மட்டும்'):plain('Archive lookup','காப்பக இணைப்பு'),p.status==='final'?'mark-tag':'gray')+'</div><h3>'+escape(p.title)+'</h3>'+(p.n?'<p class="small muted">'+p.n+' Q · '+p.marks+' marks · '+p.minutes+' min</p>':'<p class="small muted">'+tt('Open the official page for available papers.','கிடைக்கும் தாள்களுக்கு அதிகாரப்பூர்வப் பக்கத்தைத் திறக்கவும்.')+'</p>')+'<div class="btn-group"><a class="btn outline" href="'+escape(p.paper)+'" target="_blank" rel="noopener noreferrer">'+tt('Official paper / page ↗','அதிகாரப்பூர்வத் தாள் ↗')+'</a>'+(p.key?'<a class="btn outline" href="'+escape(p.key)+'" target="_blank" rel="noopener noreferrer">'+tt('Answer key ↗','விடைக்குறிப்பு ↗')+'</a>':'')+'</div>'+(p.status==='final'?'<div class="mt">'+btn('Import / practise on-screen','ஏற்று / திரையில் பயிற்சி','paper-to-pyq','full','data-track="'+escape(p.track)+'" data-year="'+p.year+'"')+'</div>':'')+'</article>').join('')+'</div>'+
 '<div class="mt"><section class="card">'+sTitle('Official archives for earlier years & Mains','பழைய ஆண்டுகள் மற்றும் முதன்மை காப்பகம்')+archives.map(a=>'<p class="archive-link"><a href="'+escape(a.url)+'" target="_blank" rel="noopener">'+tt(a.en,a.ta)+' ↗</a></p>').join('')+'</section></div>';
}
function paperSetup(id){const p=paperById(id);if(!p)return;if(active){go('test');return}if(paperActive){go('paper-run');return}if(!prefs.name.trim()){toast(plain('Enter your name in Daily Practice first.','தினசரி பயிற்சியில் பெயரை உள்ளிடவும்.'));go('home');return}openDialog('Match the question booklet','வினாத்தாள் வரிசையைப் பொருத்தவும்','<p>'+escape(p.title)+' · '+p.year+'</p><p class="caption">'+escape(p.note)+'</p><div class="field mt">'+label('Booklet series / code','தாள் வரிசை / குறியீடு','paperSeries')+'<select id="paperSeries">'+Object.keys(p.series).map(k=>'<option>'+escape(k)+'</option>').join('')+'</select></div><p class="note">'+tt('Confirm your PDF has exactly the matching series/code. The original PDF opens separately; no question text has been copied. Some TNPSC specimens already mark tentative answers. ALL entries in final keys are excluded from our practice denominator; more than one accepted choice is supported. E / X is treated as a blank (zero) in AVAI.','PDF-ல் இதே வரிசை/குறியீடு என்பதை உறுதி செய்யுங்கள். அசல் PDF தனியாக திறக்கும். சில TNPSC தாள்களில் தற்காலிக விடைகள் குறிக்கப்பட்டுள்ளன. ALL விடைகள் பயிற்சி கணக்கிலிருந்து விலக்கப்படும்; பல சரியான விடைகள் ஆதரிக்கப்படும்.')+'</p><div class="btn-group mt"><a class="btn outline" href="'+escape(p.paper)+'" target="_blank" rel="noopener noreferrer">Open paper ↗</a>'+(p.parts?p.parts.map((part,i)=>'<a class="btn outline" href="'+escape(part.url)+'" target="_blank" rel="noopener noreferrer">Part '+(i+1)+' ↗</a>').join(''):'')+btn('Start timer & OMR','நேரம் மற்றும் OMR தொடங்கு','paper-start','','data-id="'+escape(id)+'"')+'</div>')}
function startPaper(id,series){const p=paperById(id);if(!p||!p.series[series]||active||paperActive||!prefs.name.trim())return;paperActive={id:uid(),paper:id,series,name:prefs.name.trim(),date:today(),started:Date.now(),deadline:Date.now()+p.minutes*60000,choices:Array(p.n).fill(null),page:0};save();closeDialog();go('paper-run')}
function validPaperActive(a){const p=a&&paperById(a.paper);return p&&p.series[a.series]&&Array.isArray(a.choices)&&a.choices.length===p.n&&a.choices.every(x=>x===null||['A','B','C','D','X'].includes(x))&&Number.isFinite(a.deadline)}
function validPaperEntry(a){return validPaperActive({...a,deadline:a.finished})&&typeof a.id==='string'&&a.id.length<100&&typeof a.name==='string'&&a.name.length<=60&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&Number.isFinite(a.started)&&Number.isFinite(a.finished)}
function renderPaperRun(){
 if(!paperActive){go('papers');return}view='paper-run';const a=paperActive,p=paperById(a.paper),done=a.choices.filter(x=>x!==null).length,from=a.page*20,to=Math.min(p.n,from+20),pages=Math.ceil(p.n/20);
 $('#app').innerHTML='<div class="intro"><div><div class="eyebrow">OFFICIAL PAPER COMPANION</div><h1>'+escape(p.title)+' · '+p.year+'</h1><p class="muted">'+tt('Series / code: '+a.series,'வரிசை / குறியீடு: '+a.series)+'</p></div><div class="paper-clock"><strong id="paperTimer">--:--</strong><small>'+tt('Paper time','தாள் நேரம்')+'</small></div></div><section class="card paper-run-card"><div class="range-label"><div><strong>'+done+'/'+p.n+' '+plain('answered / skipped','பதில்கள் / தவிர்')+'</strong><div class="small muted">'+tt('Change any choice until you submit. X = skipped.','சமர்ப்பிக்கும் வரை விடையை மாற்றலாம். X = தவிர்.')+'</div></div><a class="btn outline" href="'+escape(p.paper)+'" target="_blank" rel="noopener noreferrer">Official PDF ↗</a></div><div class="mini-meter"><span data-width="'+percent(done,p.n)+'"></span></div><div class="omr-grid mt">'+Array.from({length:to-from},(_,i)=>{const n=from+i;return '<div class="omr-row"><strong>'+(n+1)+'</strong>'+['A','B','C','D','X'].map(c=>'<button class="omr-choice '+(a.choices[n]===c?'selected':'')+'" data-action="paper-answer" data-number="'+n+'" data-choice="'+c+'" aria-label="Question '+(n+1)+' answer '+c+'" aria-pressed="'+(a.choices[n]===c)+'">'+c+'</button>').join('')+'</div>'}).join('')+'</div><div class="paper-page-buttons">'+Array.from({length:pages},(_,i)=>'<button class="pill '+(a.page===i?'active':'')+'" data-action="paper-page" data-page="'+i+'">'+(i*20+1)+'–'+Math.min(p.n,(i+1)*20)+'</button>').join('')+'</div><div class="btn-group mt">'+btn('Previous','முந்தைய','paper-prev','outline',a.page===0?'disabled':'')+btn('Next 20','அடுத்த 20','paper-next','outline',a.page>=pages-1?'disabled':'')+btn('Submit paper','தாளைச் சமர்ப்பி','paper-finish','')+'</div></section><p class="note">'+tt('Clock continues after refresh. Unanswered items become X when time expires.','பக்கத்தைப் புதுப்பித்தாலும் நேரம் தொடரும். நேரம் முடிந்தால் பதிலளிக்காத வினாக்கள் X ஆகும்.')+'</p>';applyDynamicStyles();tickPaper();
}
function tickPaper(){if(!paperActive)return;if(Date.now()>=paperActive.deadline){finishPaper(true);return}const el=$('#paperTimer');if(el){const t=Math.ceil((paperActive.deadline-Date.now())/1000);el.textContent=Math.floor(t/3600)>0?Math.floor(t/3600)+':'+String(Math.floor(t/60)%60).padStart(2,'0')+':'+String(t%60).padStart(2,'0'):String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}}
function finishPaper(timed=false){
 if(!paperActive)return;const a=paperActive;const entry={id:a.id,paper:a.paper,series:a.series,name:a.name,date:a.date,started:a.started,finished:Date.now(),choices:a.choices.map(x=>x||'X'),timedOut:timed};paperAttempts=[entry,...paperAttempts.filter(x=>x.id!==entry.id)].slice(0,200);paperActive=null;paperResultId=entry.id;markCloudDirty();save();closeDialog();go('paper-result')
}
function renderPaperResult(){const a=paperAttempts.find(x=>x.id===paperResultId);if(!a){go('papers');return}const p=paperById(a.paper);if(!p){go('papers');return}const r=paperScore(p,a.series,a.choices);
 $('#app').innerHTML='<div class="intro"><div><div class="eyebrow">OFFICIAL PAPER RESULT</div><h1>'+escape(p.title)+' · '+p.year+'</h1><p class="muted">'+tt('Final-key practice score · '+a.series,'இறுதி விடை அடிப்படையிலான பயிற்சி மதிப்பெண் · '+a.series)+'</p></div>'+btn('Full papers','முழுத் தாள்கள்','section','outline','data-view="papers"')+'</div><section class="card result-card"><div><div class="result-score">'+formatMark(r.net)+' / '+formatMark(r.max)+'</div><p>'+tt('Adjusted practice marks (official paper maximum '+p.marks+')','சரிசெய்த பயிற்சி மதிப்பெண் (அதிகாரப்பூர்வ அதிகபட்சம் '+p.marks+')')+'</p></div><div class="stats-grid mentor-stats">'+stat(r.correct,'Correct','சரி')+stat(r.wrong,'Wrong','தவறு')+stat(r.skip,'Skipped','தவிர்')+stat(r.excluded,'ALL excluded','ALL நீக்கம்')+'</div></section><section class="card mt"><div class="range-label">'+sTitle('Answer review','விடை மீளாய்வு')+'<a href="'+escape(p.key)+'" target="_blank" rel="noopener">Final key PDF ↗</a></div><p class="caption">'+tt('ALL entries are excluded from this practice calculation; multi-answer keys accept any listed option. Official mark treatment may differ. Match the booklet before trusting the score.','ALL பதிவுகள் பயிற்சி கணக்கிலிருந்து நீக்கப்பட்டுள்ளன; பலவிடை குறிப்பு உள்ளவற்றில் ஏதேனும் பட்டியல் விடை ஏற்கப்படும். அதிகாரப்பூர்வ மதிப்பீடு வேறுபடலாம்.')+'</p><div class="omr-review">'+r.results.map(x=>'<div class="omr-review-row '+x.status+'"><strong>Q'+x.q+'</strong><span>'+escape(x.c)+'</span><span>'+escape(x.k)+'</span><span>'+escape(x.status)+'</span></div>').join('')+'</div></section>'
}
function paperHistoryHTML(){const list=paperAttempts.filter(a=>signedUser||keyName(a.name)===keyName(prefs.name));return '<section class="card mt">'+sTitle('Full-paper history','முழுத் தாள் வரலாறு')+(list.length?list.map(a=>{const p=paperById(a.paper);if(!p)return '';const r=paperScore(p,a.series,a.choices);return '<div class="history-row"><div class="flex-1"><strong>'+escape(p.title)+' · '+p.year+'</strong><small>'+escape(fmtDate(a.date))+' · '+escape(a.series)+'</small></div><span class="history-score">'+formatMark(r.net)+'/'+formatMark(r.max)+'</span>'+btn('Review','பார்','paper-history','outline','data-id="'+escape(a.id)+'"')+'</div>'}).join(''):'<p class="muted small">'+tt('Complete an official-paper companion test to see scores here.','முழுத் தாள் தேர்வை முடித்த பின் மதிப்பெண்கள் இங்கே வரும்.')+'</p>')+'</section>'}
// ---------------------- Personal Google Drive (appDataFolder) sync ----------------------
function profileStore(user){return user?'avai-daily-v3:'+user.uid:'avai-daily-v3'}
let syncing=false,syncTimer=0;
function buildCloudSnapshot(){
 // Minimal privacy-first snapshot: ONLY previous test scores & which questions appeared.
 // No name, email, profile photo, preferences, study tracker, or Mains drafts are saved.
 return {
  format:'avai-drive-v2',
  updatedAt:Date.now(),
  attempts:attempts.map(a=>{
   const r=totals(a);
   return {
    id:a.id,
    date:a.date,
    track:a.track,
    difficulty:a.difficulty,
    mode:a.mode,
    model:a.model||null,
    started:a.started,
    finished:a.finished,
    score:{correct:r.correct,wrong:r.wrong,skip:r.skip,net:r.net,max:r.max,pct:r.pct},
    items:a.items.map(i=>({id:i.id,status:i.status,topic:i.topic,difficulty:i.difficulty}))
   };
  }),
  paperAttempts:paperAttempts.map(p=>({
   id:p.id,
   paper:p.paper,
   series:p.series,
   date:p.date,
   started:p.started,
   finished:p.finished,
   choices:p.choices
  }))
 };
}
function normalizeDriveAttempt(a){
 if(!a||typeof a!=='object'||!Array.isArray(a.items))return null;
 const fallbackName=prefs.name.trim()||'Learner';
 const hydrated={
  id:a.id,
  name:typeof a.name==='string'&&a.name.trim()?a.name.trim().slice(0,60):fallbackName,
  date:a.date,
  track:a.track,
  difficulty:a.difficulty||'Mixed',
  topics:[...new Set(a.items.map(i=>i?.topic||QMAP.get(i?.id)?.topic).filter(Boolean))],
  mode:a.mode||'daily',
  model:a.model||null,
  started:a.started,
  finished:a.finished,
  items:a.items.map(i=>{
   if(!i||typeof i!=='object')return null;
   const q=QMAP.get(i.id);
   return {
    id:i.id,
    topic:i.topic||q?.topic||'official-pyq',
    difficulty:i.difficulty||q?.difficulty||'Unrated',
    status:i.status,
    chosen:i.chosen===null||[0,1,2,3].includes(i.chosen)?i.chosen:null,
    order:Array.isArray(i.order)&&i.order.length===4?i.order:[0,1,2,3],
    seconds:Number.isFinite(i.seconds)?i.seconds:0,
    timedOut:Boolean(i.timedOut)
   };
  })
 };
 return validEntry(hydrated)?hydrated:null;
}
function normalizeDrivePaper(p){
 if(!p||typeof p!=='object')return null;
 const hydrated={
  id:p.id,
  paper:p.paper,
  series:p.series,
  name:typeof p.name==='string'&&p.name.trim()?p.name.trim().slice(0,60):(prefs.name.trim()||'Learner'),
  date:p.date,
  started:p.started,
  finished:p.finished,
  choices:p.choices,
  timedOut:Boolean(p.timedOut)
 };
 return validPaperEntry(hydrated)?hydrated:null;
}
function mergeDriveSnapshots(snapshots){
 let needsPush=false;
 const localAttemptIds=new Set(attempts.map(x=>x.id));
 const localPaperIds=new Set(paperAttempts.map(x=>x.id));
 const mergedAttempts=new Map(attempts.map(x=>[x.id,x]));
 const mergedPapers=new Map(paperAttempts.map(x=>[x.id,x]));
 const remoteAttemptIds=new Set(),remotePaperIds=new Set();
 for(const snap of snapshots){
  if(!snap||typeof snap!=='object')continue;
  if(Array.isArray(snap.attempts))for(const raw of snap.attempts){const a=normalizeDriveAttempt(raw);if(!a)continue;remoteAttemptIds.add(a.id);if(!mergedAttempts.has(a.id))mergedAttempts.set(a.id,a)}
  if(Array.isArray(snap.paperAttempts))for(const raw of snap.paperAttempts){const p=normalizeDrivePaper(raw);if(!p)continue;remotePaperIds.add(p.id);if(!mergedPapers.has(p.id))mergedPapers.set(p.id,p)}
 }
 for(const id of localAttemptIds)if(!remoteAttemptIds.has(id))needsPush=true;
 for(const id of localPaperIds)if(!remotePaperIds.has(id))needsPush=true;
 if(!snapshots.length&&(attempts.length||paperAttempts.length))needsPush=true;
 attempts=[...mergedAttempts.values()].sort((a,b)=>b.finished-a.finished).slice(0,500);
 paperAttempts=[...mergedPapers.values()].sort((a,b)=>b.finished-a.finished).slice(0,200);
 return needsPush;
}
function markCloudDirty(){
 if(!signedUser)return;
 pendingSync=true;
 scheduleSync();
}
function scheduleSync(delay=1800){
 if(!signedUser||window.AVAI_CLOUD?.status!=='connected')return;
 clearTimeout(syncTimer);
 syncTimer=setTimeout(()=>syncDrive({pullFirst:true}),delay);
}
window.addEventListener?.('online',()=>{if(signedUser&&pendingSync)syncDrive({pullFirst:true})});
async function syncDrive({pullFirst=true}={}){
 if(syncing||!signedUser||window.AVAI_CLOUD?.status!=='connected')return false;
 syncing=true;const account=signedUser.uid;
 try{
  let needsPush=pendingSync,duplicateIds=[];
  if(pullFirst){
   const res=await window.AVAI_CLOUD.pull();
   if(signedUser?.uid!==account)return false;
   duplicateIds=res.duplicateIds||[];
   const mergedNeedsPush=mergeDriveSnapshots(res.snapshots||[]);
   needsPush=needsPush||mergedNeedsPush||duplicateIds.length>0;
  }
  if(signedUser?.uid!==account)return false;
  if(needsPush){
   await window.AVAI_CLOUD.push(buildCloudSnapshot(),duplicateIds);
   if(signedUser?.uid!==account)return false;
   pendingSync=false;
  }
  lastSynced=Date.now();cloudError='';save();
  if(['account','history','mentor','home'].includes(view))render();
  return true;
 }catch(e){
  cloudError=String(e.message||e);save();
  if(view==='account')renderAccount();
  return false;
 }finally{syncing=false}
}
function switchProfile(user){
 if((signedUser?.uid||null)===(user?.uid||null)){signedUser=user;return}
 clearTimeout(syncTimer);save();signedUser=user;STORE=profileStore(user);let data={};try{data=JSON.parse(localStorage.getItem(STORE)||'{}')}catch{}
 prefs={...defaults,...data.prefs};if(user&&!prefs.name)prefs.name=String(user.name||'Learner').slice(0,60);
 attempts=Array.isArray(data.attempts)?data.attempts.filter(validEntry):[];active=validateActive(data.active)?data.active:null;
 studyRecords=data.studyRecords&&typeof data.studyRecords==='object'?data.studyRecords:{};
 paperAttempts=Array.isArray(data.paperAttempts)?data.paperAttempts.filter(validPaperEntry):[];paperActive=validPaperActive(data.paperActive)?data.paperActive:null;
 pendingSync=Boolean(data.pendingSync);lastSynced=Number(data.lastSynced)||0;cloudError='';
 save();go(active?'test':paperActive?'paper-run':'account');
}
function updateCloudStatus(s){cloudStatus=s.status;const h=$('#accountLabel');if(h)h.textContent=s.user?plain('Account','கணக்கு'):plain('Sign in','உள்நுழை');if(view==='account')renderAccount()}
function renderAccount(){
 view='account';const configured=!['not-configured','loading','error'].includes(cloudStatus),connected=Boolean(signedUser),expired=cloudStatus==='token-expired';
 const syncNote=lastSynced?tt('Last synced: '+fmtDate(dateKey(new Date(lastSynced)))+' · '+fmtTime(lastSynced),'கடைசி ஒத்திசைவு: '+fmtDate(dateKey(new Date(lastSynced)))+' · '+fmtTime(lastSynced)):tt('Not synced yet.','இன்னும் ஒத்திசைக்கப்படவில்லை.');
 const statusText=cloudStatus==='not-configured'?plain('Local only · Google Client ID not set','உள்ளூர் மட்டும் · Google Client ID அமைக்கப்படவில்லை'):cloudStatus==='token-expired'?plain('Session expired · reconnect to sync','அமர்வு முடிந்தது · மீண்டும் இணைக்கவும்'):cloudStatus==='connected'?plain('Connected to your Google Drive','உங்கள் Google Drive-உடன் இணைந்துள்ளது'):cloudStatus==='connecting'?plain('Connecting to Google Drive…','இணைகிறது…'):cloudStatus==='signed-out'?plain('Ready · sign in with Google','தயார் · Google மூலம் உள்நுழையவும்'):cloudStatus;
 $('#app').innerHTML='<div class="intro"><div><div class="eyebrow">YOUR ACCOUNT · PRIVACY FIRST</div><h1>'+tt('Your data stays in your Google account.','உங்கள் தரவு உங்கள் Google கணக்கிலேயே இருக்கும்.')+'</h1><p class="muted">'+tt('Only previous test scores and which questions appeared sync privately to your own Google Drive hidden app folder (appDataFolder). Nothing is stored in Avai’s database.','முந்தைய மதிப்பெண்கள் மற்றும் வந்த வினாக்கள் மட்டுமே உங்கள் சொந்த Google Drive மறைவான app folder-இல் சேமிக்கப்படும். Avai தரவுத்தளத்தில் எதுவும் சேமிக்கப்படாது.')+'</p></div></div>'+resumeNotice()+
 '<div class="layout"><section class="card">'+sTitle(connected?'Signed in with Google':'Google Drive sync',connected?'Google மூலம் உள்நுழைந்துள்ளீர்கள்':'Google Drive ஒத்திசைவு')+
 (connected?'<div class="account-profile"><span class="account-avatar">G</span><div><strong>'+tt('Google account connected','Google கணக்கு இணைந்துள்ளது')+'</strong><div class="caption">'+syncNote+'</div></div></div>':'<p>'+tt('Continue locally without signing in, or connect your Google account to save ONLY your previous test scores and seen question IDs directly inside your own Google Drive. Avai does not request your name, email, photo, or other Drive files.','உள்நுழையாமலேயே உள்ளூரில் தொடரலாம் அல்லது Google கணக்கை இணைத்து உங்கள் முந்தைய மதிப்பெண்கள் மற்றும் வந்த வினாக்களை மட்டும் உங்கள் Google Drive-இல் சேமிக்கலாம். பெயர், மின்னஞ்சல், புகைப்படம் அல்லது மற்ற Drive கோப்புகளுக்கு அனுமதி கேட்கப்படாது.')+'</p>')+
 '<div class="notice mt">'+escape(statusText)+(pendingSync?' · '+plain('Unsynced local changes','ஒத்திசைக்கப்படாத மாற்றங்கள்'):'')+'</div>'+
 (cloudError?'<p class="note">'+escape(cloudError)+'</p>':'')+
 '<div class="btn-group mt">'+(connected?(expired?btn('Reconnect Google','மீண்டும் இணை','cloud-reconnect',''):btn('Sync now','இப்போது ஒத்திசை','cloud-sync',''))+btn('Sign out','வெளியேறு','cloud-logout','outline'):btn('Sign in with Google','Google மூலம் உள்நுழை','cloud-login','',configured?'':'disabled'))+btn('Test history','வரலாறு','history','outline')+'</div>'+
 (connected?'<div class="divider"></div><div class="btn-group">'+btn('Delete my Drive backup','Drive காப்புப்பிரதியை அழி','cloud-delete','outline')+'</div><p class="caption mt">'+tt('Removes avai-progress-v1.json from your Google Drive app folder. Local data on this device stays until cleared.','உங்கள் Google Drive app folder-இல் உள்ள avai-progress-v1.json அழிக்கப்படும். இந்தச் சாதன உள்ளூர் தரவு தனியாக இருக்கும்.')+'</p>':'')+
 (!configured&&!connected?'<div class="archive-empty mt"><strong>'+tt('Google OAuth setup needed','Google OAuth அமைப்பு தேவை')+'</strong><p>'+tt('Add your public Google OAuth 2.0 Web Client ID to public/firebase-config.js (see FIREBASE-SETUP.md) to enable personal Google Drive sync. Local practice and JSON backup export/import already work without it.','தனிப்பட்ட Google Drive ஒத்திசைவுக்கு public/firebase-config.js-இல் Google OAuth 2.0 Web Client ID சேர்க்கவும் (FIREBASE-SETUP.md பார்க்கவும்). உள்ளூர் பயிற்சியும் JSON காப்புப்பிரதியும் இப்போதே செயல்படும்.')+'</p></div>':'')+
 '</section><aside class="stack"><section class="card">'+sTitle('Minimal access & data','குறைந்தபட்ச அனுமதி & தரவு')+'<div class="rule-list">'+['Only previous test & paper scores saved','Only which questions appeared (ID & result)','Hidden appDataFolder only — cannot read other Drive files','No name, email, photo, or central database'].map(x=>'<div class="rule"><span class="rule-symbol">✓</span>'+escape(x)+'</div>').join('')+'</div><p class="caption">'+tt('Preferences, syllabus tracker, timetable check-offs, running timers, Mains drafts, and imported PYQ banks stay local on this device. You can revoke Avai’s access anytime in your Google Account security settings.','விருப்பங்கள், பாடத்திட்டப் பதிவு, நேர அட்டவணை, இயங்கும் நேரக்காட்டி, முதன்மை வரைவுகள் மற்றும் ஏற்றப்பட்ட PYQ வங்கி இந்தச் சாதனத்தில் மட்டுமே இருக்கும். Google Account பாதுகாப்பு அமைப்புகளில் எப்போது வேண்டுமானாலும் அனுமதியை நீக்கலாம்.')+'</p></section><section class="card">'+sTitle('Offline backup','ஆஃப்லைன் காப்புப்பிரதி')+'<p class="small muted">'+tt('Prefer not to connect Google? Export and import your JSON backup anytime from Test History.','Google இணைக்க விரும்பவில்லையா? தேர்வு வரலாற்றிலிருந்து எப்போது வேண்டுமானாலும் JSON காப்புப்பிரதியை பதிவிறக்கவும்/ஏற்றவும்.')+'</p>'+btn('Export backup','காப்புப்பிரதி பதிவிறக்கு','export','outline')+'</section></aside></div>';
}
async function accountAction(kind){
 try{
  if(kind==='login'||kind==='logout'){
   if(active||paperActive){toast(plain('Finish your running test before switching account.','கணக்கை மாற்றும் முன் தேர்வை முடிக்கவும்.'));return}
   await window.AVAI_CLOUD[kind]();
  }else if(kind==='reconnect'){
   await window.AVAI_CLOUD.reconnect();
   toast(plain('Reconnected and synced with your Google Drive.','Google Drive-உடன் மீண்டும் இணைக்கப்பட்டு ஒத்திசைக்கப்பட்டது.'));
  }else if(kind==='delete'){
   await window.AVAI_CLOUD.deleteData();
   pendingSync=false;lastSynced=0;save();closeDialog();renderAccount();
   toast(plain('Backup deleted from your Google Drive.','உங்கள் Google Drive காப்புப்பிரதி அழிக்கப்பட்டது.'));
  }else{
   if(window.AVAI_CLOUD?.status==='token-expired')await window.AVAI_CLOUD.reconnect();
   else{const ok=await syncDrive({pullFirst:true});if(!ok&&cloudError)throw new Error(cloudError)}
   toast(plain('Synced with your Google Drive.','உங்கள் Google Drive-உடன் ஒத்திசைக்கப்பட்டது.'));
  }
 }catch(e){cloudError=String(e.message||e);if(view==='account')renderAccount();toast(cloudError)}
}

function applyDynamicStyles(){
 for(const el of document.querySelectorAll('[data-width]'))el.style.width=el.dataset.width+'%';
 for(const el of document.querySelectorAll('[data-time-progress]'))el.style.setProperty('--time-progress',el.dataset.timeProgress+'%');
 for(const el of document.querySelectorAll('[data-correct]')){el.style.setProperty('--correct',el.dataset.correct+'%');el.style.setProperty('--wrong',el.dataset.wrong+'%')}
}
function render(){chrome();if(view==='home')renderHome();else if(view==='test')renderTest();else if(view==='result')renderResult();else if(view==='history')renderHistory();else if(view==='model')renderModel();else if(view==='pyq')renderPYQ();else if(view==='syllabus')renderSyllabus();else if(view==='mentor')renderMentor();else if(view==='papers')renderPapers();else if(view==='paper-run')renderPaperRun();else if(view==='paper-result')renderPaperResult();else if(view==='account')renderAccount();applyDynamicStyles()}
function go(which){view=which;reviewFilter='all';render();window.scrollTo({top:0,behavior:'instant'})}
function openDialog(en,ta,html){dialogFocus=document.activeElement;$('#dialogTitle').innerHTML=tt(en,ta);$('#dialogBody').innerHTML=html;$('#dialog').hidden=false;$('#dialog').querySelector('button')?.focus()}
function closeDialog(){if(!$('#dialog').hidden){$('#dialog').hidden=true;dialogFocus?.focus?.()}}
function guardNav(which){if(paperActive&&view==='paper-run'&&which!=='paper-run'){openDialog('Paper timer running','தாள் நேரம் இயங்குகிறது','<p>'+tt('The paper timer continues when you leave.','பக்கத்தை விட்டு சென்றாலும் நேரம் தொடரும்.')+'</p><div class="btn-group mt">'+btn('Continue paper','தொடரவும்','close-dialog','')+btn('Go to section','பிரிவுக்குச் செல்','continue-nav','outline','data-view="'+escape(which)+'"')+'</div>');return}if(active&&view==='test'){openDialog('Test in progress','தேர்வு நடைபெறுகிறது','<p>'+tt('The timer continues even while you view another page. End the test or keep practising.','மற்றொரு பகுதியைப் பார்த்தாலும் நேரம் தொடரும். தேர்வை முடிக்கவும் அல்லது தொடரவும்.')+'</p><div class="btn-group mt">'+btn('Continue test','தொடரவும்','close-dialog','')+btn('View '+(which==='history'?'history':'setup'),which==='history'?'வரலாற்றைப் பார்':'அமைப்பைப் பார்','continue-nav','outline','data-view="'+which+'"')+'</div>');return}go(which)}
function revision(ids,mode='revision'){if(!prefs.name.trim()){toast(plain('Enter your name first.','முதலில் பெயரை உள்ளிடவும்.'));go('home');$('#name')?.focus();return}const list=[...new Set(ids)].filter(id=>QMAP.has(id)&&!QMAP.get(id).reference);if(!list.length){toast(plain('No mistakes to revise yet.','மீள்பயிற்சிக்கான தவறுகள் இல்லை.'));return}if(active){toast(plain('Finish your active test first.','நடைபெறும் தேர்வை முதலில் முடிக்கவும்.'));go('test');return}
 const random=rng(today()+'revision'+Date.now());const items=shuffle(list,random).slice(0,20).map(id=>{const q=QMAP.get(id);return{id,topic:q.topic,difficulty:q.difficulty,order:q.pyq?[0,1,2,3]:shuffle([0,1,2,3],random)}});start(items,mode)
}
function downloadBackup(){const data={format:'avai-daily-backup-v1',prefs,attempts,paperAttempts,studyRecords};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='avai-history-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(plain('Backup downloaded.','காப்புப்பிரதி பதிவிறக்கப்பட்டது.'))}
function validEntry(a){return a&&typeof a.id==='string'&&a.id.length<=100&&typeof a.name==='string'&&a.name.length>0&&a.name.length<=60&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&TRACKS.some(t=>t.id===a.track)&&Number.isFinite(a.finished)&&Number.isFinite(a.started)&&Array.isArray(a.items)&&a.items.length>0&&a.items.length<=200&&a.items.every(i=>i&&typeof i.id==='string'&&i.id.length<100&&(TOPICS.some(t=>t.id===i.topic)||i.topic==='official-pyq')&&([...LEVELS,'Unrated'].includes(i.difficulty))&&['correct','wrong','skip'].includes(i.status)&&(i.chosen===null||[0,1,2,3].includes(i.chosen))&&Array.isArray(i.order)&&i.order.length===4&&new Set(i.order).size===4&&i.order.every(o=>[0,1,2,3].includes(o))&&Number.isFinite(i.seconds)&&i.seconds>=0&&i.seconds<=10800)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const a=b.dataset.action;
 switch(a){
 case 'lang':prefs.lang=b.dataset.lang;save();render();break;
 case 'home':guardNav('home');break;
 case 'section':guardNav(b.dataset.view);break;
 case 'account':guardNav('account');break;
 case 'smart-review':startSmart();break;
 case 'slot-toggle':{const id='slot-'+(prefs.planDay||today())+'-'+Number(b.dataset.slot);localStudy(id,!studyVal(id,false));if(view==='mentor')renderMentor();break}
 case 'paper-to-pyq':prefs.pyqExam=b.dataset.track;prefs.pyqYear=b.dataset.year;save();go('pyq');break;
 case 'paper-setup':paperSetup(b.dataset.id);break;
 case 'paper-start':startPaper(b.dataset.id,$('#paperSeries')?.value);break;
 case 'paper-resume':go('paper-run');break;
 case 'paper-answer':if(paperActive&&Date.now()<paperActive.deadline){const n=Number(b.dataset.number),c=b.dataset.choice;if(Number.isInteger(n)&&n>=0&&n<paperActive.choices.length&&['A','B','C','D','X'].includes(c)){paperActive.choices[n]=paperActive.choices[n]===c?null:c;save();renderPaperRun()}}else tickPaper();break;
 case 'paper-page':if(paperActive){paperActive.page=Math.max(0,Math.min(Math.ceil(paperActive.choices.length/20)-1,Number(b.dataset.page)));save();renderPaperRun()}break;
 case 'paper-prev':if(paperActive){paperActive.page=Math.max(0,paperActive.page-1);save();renderPaperRun()}break;
 case 'paper-next':if(paperActive){paperActive.page=Math.min(Math.ceil(paperActive.choices.length/20)-1,paperActive.page+1);save();renderPaperRun()}break;
 case 'paper-finish':openDialog('Submit full paper?','முழுத் தாளைச் சமர்ப்பிக்கவா?','<p>'+tt('All unanswered questions will be marked skipped.','பதிலளிக்காதவை தவிர் எனக் குறிக்கப்படும்.')+'</p><div class="btn-group mt">'+btn('Continue','தொடரவும்','close-dialog','outline')+btn('Submit now','சமர்ப்பி','paper-confirm','')+'</div>');break;
 case 'paper-confirm':finishPaper(false);break;
 case 'paper-history':paperResultId=b.dataset.id;go('paper-result');break;
 case 'cloud-login':accountAction('login');break;
 case 'cloud-reconnect':accountAction('reconnect');break;
 case 'cloud-logout':accountAction('logout');break;
 case 'cloud-sync':accountAction('sync');break;
 case 'cloud-delete':openDialog('Delete Google Drive backup?','Google Drive காப்புப்பிரதியை அழிக்கவா?','<p>'+tt('This permanently removes avai-progress-v1.json from your Google Drive app folder. Progress saved in this browser remains until you clear it.','உங்கள் Google Drive app folder-இல் உள்ள avai-progress-v1.json நிரந்தரமாக அழிக்கப்படும். இந்த உலாவியில் உள்ள தரவு அப்படியே இருக்கும்.')+'</p><div class="btn-group mt">'+btn('Cancel','ரத்து செய்','close-dialog','outline')+btn('Delete backup','காப்புப்பிரதியை அழி','cloud-delete-confirm','danger')+'</div>');break;
 case 'cloud-delete-confirm':accountAction('delete');break;

 case 'model-count':prefs.modelCount=Number(b.dataset.count);save();renderModel();break;
 case 'model-start':startModel();break;
 case 'pyq-import':if($('#originalRights')?.checked)$('#pyqFile').click();else toast(plain('Confirm permission, booklet order and translation first.','முதலில் அனுமதி, தாள் வரிசை மற்றும் மொழிபெயர்ப்பை உறுதி செய்யவும்.'));break;
 case 'pyq-export':if(originalRaw)saveJSON(originalRaw,'avai-original-pyq-backup.json');break;
 case 'pyq-start':startPYQ();break;
 case 'pyq-template':downloadPYQTemplate();break;
 case 'affairs-practice':prefs.topics=['affairs'];prefs.count=10;prefs.difficulty='Mixed';save();go('home');break;
 case 'mains-save':saveMains();break;
 case 'history':guardNav('history');break;
 case 'close-dialog':closeDialog();break;
 case 'continue-nav':closeDialog();go(b.dataset.view);break;
 case 'count':prefs.count=Number(b.dataset.count);save();renderHome();break;
 case 'all-topics':prefs.topics=selectedTopics().length===activeTrackTopics().length?[]:null;save();renderHome();break;
 case 'topic':{const selected=selectedTopics(),id=b.dataset.id;prefs.topics=selected.includes(id)?selected.filter(x=>x!==id):[...selected,id];if(prefs.topics.length===activeTrackTopics().length)prefs.topics=null;save();renderHome();break}
 case 'answer':if(active){if(Date.now()>=active.deadline){updateClock();break}active.selected=Number(b.dataset.answer);save();updateChoice()}break;
 case 'submit-answer':if(active&&active.selected!==null){if(Date.now()>=active.deadline)updateClock();else recordAnswer()}break;
 case 'end-test':openDialog('End this test?','இந்தத் தேர்வை முடிக்கவா?','<p>'+tt('Your selected answer will be saved. Unanswered remaining questions will be marked skipped (X), earning 0 marks.','தேர்ந்தெடுத்த பதில் சேமிக்கப்படும். மீதமுள்ள பதிலளிக்காத வினாக்கள் X எனக் குறிக்கப்பட்டு 0 மதிப்பெண் பெறும்.')+'</p><div class="btn-group mt">'+btn('Continue','தொடரவும்','close-dialog','outline')+btn('Finish now','இப்போதே முடி','confirm-end','danger')+'</div>');break;
 case 'confirm-end':closeDialog();endEarly();break;
 case 'review-filter':reviewFilter=b.dataset.filter;renderResult();break;
 case 'revision':revision(mistakes());break;
 case 'revision-result':{const x=attempts.find(x=>x.id===b.dataset.id);revision(x?x.items.filter(i=>i.status!=='correct').map(i=>i.id):[]);break}
 case 'view-result':resultId=b.dataset.id;go('result');break;
 case 'load-history':prefs.name=$('#historyName').value.trim();save();renderHistory();break;
 case 'export':downloadBackup();break;
 case 'print':window.print();break;
 case 'import':$('#backupFile').click();break;
 case 'resume':closeDialog();go('test');break;
 }
});
document.addEventListener('input',e=>{if(['name','examName','pyqName'].includes(e.target.id)){prefs.name=e.target.value;save()}});
document.addEventListener('change',e=>{
 if(e.target.id==='studyTrack'){prefs.studyTrack=e.target.value;save();renderMentor()}
 if(e.target.id==='planDay'&&/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)){prefs.planDay=e.target.value;save();renderMentor()}
 if(e.target.dataset?.trackTopic){localStudy('topic-'+(prefs.studyTrack||'upsc')+'-'+e.target.dataset.trackTopic,Number(e.target.value));if(view==='mentor')renderMentor()}
 if(e.target.id==='paperTrack'){prefs.paperTrack=e.target.value;prefs.paperYear='all';save();renderPapers()}
 if(e.target.id==='paperYear'){prefs.paperYear=e.target.value;save();renderPapers()}
 if(e.target.id==='track'){prefs.track=e.target.value;prefs.topics=null;save();renderHome()}
 if(e.target.id==='examPattern'){prefs.model=e.target.value;prefs.modelCount=20;save();renderModel()}
 if(e.target.id==='pyqExam'){prefs.pyqExam=e.target.value;prefs.pyqYear='all';save();renderPYQ()}
 if(e.target.id==='pyqYear'){prefs.pyqYear=e.target.value;save();renderPYQ()}
 if(e.target.id==='mainsPrompt'){prefs.prompt=Number(e.target.value);save();renderSyllabus()}
 if(e.target.id==='sourceMode'){prefs.sourceMode=e.target.value;save();renderHome()}
 if(e.target.id==='difficulty'){prefs.difficulty=e.target.value;save();renderHome()}
});
document.addEventListener('submit',e=>{if(e.target.id!=='setupForm')return;e.preventDefault();prefs.name=$('#name').value.trim();if(!prefs.name){$('#name').focus();return}if(active){openDialog('Resume your test?','தேர்வைத் தொடரவா?','<p>'+tt('An unfinished attempt is still running. Resume it before starting another.','முடிக்காத தேர்வு இன்னும் நடைபெறுகிறது. புதிய தேர்வுக்கு முன் அதைத் தொடருங்கள்.')+'</p><div class="btn-group mt">'+btn('Resume test','தேர்வைத் தொடர்','resume')+'</div>');return}start(buildTest())});
$('#backupFile').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{if(f.size>6000000)throw new Error('Backup exceeds 6 MB.');const j=JSON.parse(await f.text());if(j.format!=='avai-daily-backup-v1'||!Array.isArray(j.attempts)||j.attempts.length>500||!j.attempts.every(validEntry))throw new Error('Invalid backup file.');const merged=new Map(attempts.map(x=>[x.id,x]));for(const a of j.attempts)if(!merged.has(a.id))merged.set(a.id,a);attempts=[...merged.values()].sort((a,b)=>b.finished-a.finished).slice(0,500);if(Array.isArray(j.paperAttempts)&&j.paperAttempts.length<=200&&j.paperAttempts.every(validPaperEntry)){const pm=new Map(paperAttempts.map(a=>[a.id,a]));for(const a of j.paperAttempts)if(!pm.has(a.id))pm.set(a.id,a);paperAttempts=[...pm.values()].sort((a,b)=>b.finished-a.finished).slice(0,200)}if(!prefs.name&&typeof j.prefs?.name==='string')prefs.name=j.prefs.name.slice(0,60).trim();if(j.studyRecords&&typeof j.studyRecords==='object'){const oldPrefix='guest:'+keyName(String(j.prefs?.name||''))+':',newPrefix=signedUser?'':'guest:'+keyName(prefs.name)+':';for(const [rawId,r] of Object.entries(j.studyRecords).slice(0,2000)){if(!r||r.id!==rawId||!Number.isFinite(r.updated)||!(typeof r.value==='boolean'||[0,1,2,3].includes(r.value)))continue;const short=rawId.startsWith(oldPrefix)?rawId.slice(oldPrefix.length):rawId;if(!/^[a-zA-Z0-9_-]{1,100}$/.test(short))continue;const id=newPrefix+short;if(!studyRecords[id]||r.updated>studyRecords[id].updated)studyRecords[id]={id,updated:r.updated,value:r.value}}}markCloudDirty();save();render();toast(plain('Backup imported successfully.','காப்புப்பிரதி வெற்றிகரமாக ஏற்றப்பட்டது.'))}catch(err){toast(err.message)}});
$('#dialog').addEventListener('click',e=>{if(e.target===$('#dialog'))closeDialog()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDialog();if(e.key==='Tab'&&!$('#dialog').hidden){const es=[...$('#dialog').querySelectorAll('button,a,input')];if(e.shiftKey&&document.activeElement===es[0]){e.preventDefault();es.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===es.at(-1)){e.preventDefault();es[0]?.focus()}}});
$('#pyqFile').addEventListener('change',importPYQ);
if(active){updateClock();if(active)view='test'}
if(paperActive&&!validPaperActive(paperActive)){paperActive=null;view=active?'test':'home';save()}
if(paperActive&&!active)view='paper-run';
setInterval(tickPaper,250);document.addEventListener('visibilitychange',tickPaper);
render();
window.AVAI_CLOUD?.init({user:switchProfile,status:updateCloudStatus,sync:syncDrive,error:m=>{cloudError=m;if(view==='account')renderAccount()}});

if(location.protocol!=='file:'&&!window.AVAI_NEWS)fetch('current-affairs.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(v=>{if(v&&Array.isArray(v.items)){news=v;if(view==='home')renderHome()}}).catch(()=>{});
// Small debug-free pure API for external test harness, only when explicitly provided.
})();
