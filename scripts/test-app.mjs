import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
let time=Date.parse('2026-12-28T13:00:00Z'),storage={};
class Clock extends Date{constructor(...args){super(...(args.length?args:[time]))}static now(){return time}}
const dummy={innerHTML:'',textContent:'',hidden:true,dataset:{},classList:{toggle(){}},setAttribute(){},style:{setProperty(){}},querySelector(){return dummy},focus(){},addEventListener(){}};
const doc={body:dummy,documentElement:dummy,querySelector(){return dummy},querySelectorAll(){return []},addEventListener(){},activeElement:dummy};
const win={scrollTo(){},AVAI_NEWS:{updated:'2026-12-28',items:[]},print(){}};
const ctx=vm.createContext({window:win,document:doc,console,Date:Clock,Intl,URL,location:{protocol:'file:'},localStorage:{getItem(k){return storage[k]||null},setItem(k,v){storage[k]=v}},setInterval(){},setTimeout(){},clearTimeout(){},crypto:{randomUUID(){return 'test-'+String(time)+'-'+Math.random()}},Math});
vm.runInContext(fs.readFileSync('public/questions.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('public/exam-edition.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('public/pyq-bank.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('public/study-data.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('public/paper-archive.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('public/original-pyq.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('public/original-question-data.js','utf8'),ctx);
let src=fs.readFileSync('public/app.js','utf8').replace(/\}\)\(\);\s*$/,'window.__test={prefs,QMAP,referenceBank,addOriginalImport,renderPYQ,renderAccount,buildCloudSnapshot,mergeDriveSnapshots,get originalBank(){return originalBank},referencePool,dailyPlan,buildTest,buildModel,modelPlan,start,recordAnswer,updateClock,totals,myAttempts,mistakes,available,selectedTopics,validEntry,revisionSchedule,paperScore,startPaper,finishPaper,tickPaper,localStudy,studyVal,switchProfile,renderMentor,renderPapers,get paperActive(){return paperActive},get paperAttempts(){return paperAttempts},get active(){return active},get attempts(){return attempts},choose(x){active.selected=x}};})();');
vm.runInContext(src,ctx);
const t=win.__test;assert.ok(t);t.prefs.name='Test Learner';t.prefs.sourceMode='practice';
for(const n of [10,20,50]){
 t.prefs.count=n;const items=t.buildTest();assert.equal(items.length,n);assert.equal(new Set(items.map(i=>i.id)).size,n);assert.equal(items.filter(i=>i.difficulty==='Easy').length,n*.4);assert.equal(items.filter(i=>i.difficulty==='Hard').length,n*.4);assert.equal(items.filter(i=>i.difficulty==='Advanced').length,n*.2);assert.ok(new Set(items.map(i=>i.topic)).size>5);
}
t.prefs.count=20;const first=t.buildTest();t.start(first);
const q=t.QMAP.get(first[0].id);t.choose(q.answer);time+=120000;t.updateClock();assert.equal(t.active.answers[0].status,'correct');assert.equal(t.active.answers[0].timedOut,true);
time+=120000;t.updateClock();assert.equal(t.active.answers[1].status,'skip');assert.equal(t.active.answers[1].timedOut,true);
const q3=t.QMAP.get(first[2].id);t.choose((q3.answer+1)%4);t.recordAnswer(false,time);assert.equal(t.active.answers[2].status,'wrong');
while(t.active){t.choose(-1);t.recordAnswer(false,time)}
const r=t.totals(t.attempts[0]);assert.deepEqual([r.correct,r.wrong,r.skip,r.total],[1,1,18,20]);assert.equal(t.mistakes().length,19);assert.ok(t.validEntry(t.attempts[0]));
const next=t.buildTest();assert.equal(next.filter(i=>first.some(j=>j.id===i.id)).length,0);
t.prefs.track='upsc';assert.ok(!t.selectedTopics().includes('tamil'));t.prefs.track='g4';t.prefs.topics=['polity'];t.prefs.count=50;assert.equal(t.available().ok,true);assert.equal(t.buildTest().length,50);
console.log('PASS: quotas 10/20/50, distinct IDs, timeout selected auto-submit, timeout skip, wrong/skip scoring, revision list, persisted attempts, repeat avoidance, track/topic filters.');

const pattern=win.AVAI_EXAMS.patterns[0];const modelItems=t.buildModel(pattern,20);assert.equal(modelItems.length,20);t.start(modelItems,'model',pattern);const paperDeadline=t.active.deadline;let mq=win.AVAI_DATA.bank.find(q=>q.id===modelItems[0].id);t.choose(mq.answer);time+=10000;t.recordAnswer(false,time);assert.equal(t.active.deadline,paperDeadline);mq=win.AVAI_DATA.bank.find(q=>q.id===modelItems[1].id);t.choose((mq.answer+1)%4);time+=10000;t.recordAnswer(false,time);time=paperDeadline;t.updateClock();const mr=t.totals(t.attempts[0]);assert.deepEqual([mr.correct,mr.wrong,mr.skip],[1,1,18]);assert.ok(Math.abs(mr.net-4/3)<.0001);assert.equal(mr.max,40);assert.ok(t.validEntry(t.attempts[0]));assert.equal(t.buildModel(pattern,100).length,100);const g4=win.AVAI_EXAMS.patterns.find(p=>p.id==='tn-g4');assert.equal(t.buildModel(g4,20).length,20);assert.equal(t.buildModel(g4,200),null);assert.deepEqual(Array.from(t.modelPlan(g4,20),g=>g.need),[10,8,2]);console.log('PASS: model score, shared timer expiry, skipped remaining questions, full GS paper, TNPSC scaled sections and unavailable full-paper guard.');

const records=win.AVAI_PAPERS.papers;assert.equal(records.length,32);let keysets=0,entries=0;
for(const p of records)for(const [series,k] of Object.entries(p.series)){keysets++;entries+=k.length;assert.equal(k.length,p.n);assert.ok(k.every(x=>/^(ALL|[ABCDE](\/[ABCDE])*)$/.test(x)));const correct=k.map(x=>x==='ALL'?'X':x.split('/')[0]);const r=t.paperScore(p,series,correct);assert.equal(r.correct+r.excluded,p.n);assert.equal(r.net,r.max)}
assert.equal(keysets,68);assert.equal(entries,12720);
let p=records.find(p=>p.id==='g4-2025-en'),series=Object.keys(p.series)[0],choices=Array(p.n).fill('X');choices[0]='D';choices[121]='C';choices[106]='A';let ps=t.paperScore(p,series,choices);assert.equal(ps.correct,2);assert.ok(ps.excluded>0);assert.equal(ps.net,3);
p=records.find(p=>p.id==='upsc-2025-gs1');choices=Array(p.n).fill('X');choices[0]='B';choices[1]='B';ps=t.paperScore(p,'A',choices);assert.equal(ps.correct,1);assert.equal(ps.wrong,1);assert.ok(Math.abs(ps.net-4/3)<.001);
t.startPaper(p.id,'A');assert.ok(t.paperActive);time=t.paperActive.deadline;t.tickPaper();assert.equal(t.paperActive,null);assert.equal(t.paperAttempts.length,1);assert.equal(t.paperAttempts[0].choices.filter(x=>x==='X').length,100);
const qid=first[0].id,events=[{date:'2026-12-01',finished:1,mode:'daily',items:[{id:qid,status:'wrong'}]},{date:'2026-12-02',finished:2,mode:'smart',items:[{id:qid,status:'correct'}]},{date:'2026-12-04',finished:3,mode:'smart',items:[{id:qid,status:'correct'}]}];assert.equal(t.revisionSchedule(events)[0].due,'2026-12-08');events.push({date:'2026-12-08',finished:4,mode:'smart',items:[{id:qid,status:'correct'}]});assert.equal(t.revisionSchedule(events)[0].mastered,true);events.push({date:'2026-12-09',finished:5,mode:'daily',items:[{id:qid,status:'wrong'}]});assert.equal(t.revisionSchedule(events)[0].due,'2026-12-10');
t.localStudy('topic-upsc-polity',2);assert.equal(t.studyVal('topic-upsc-polity'),2);t.renderMentor();t.renderPapers();
console.log('PASS: 32 key-covered paper versions with 68 complete final-key sets / 12,720 entries; OMR multiple answers, ALL excluded, UPSC deduction, timeout, 1/3/7 revision and local tracker.');

// No new tests may contain PDF-reference placeholders. Synthetic fixtures are
// private tests only: not actual PYQs and not included in the production bank.
t.prefs.sourceMode='mixed';t.prefs.count=20;t.prefs.track='all';t.prefs.topics=null;t.prefs.difficulty='Mixed';
let mixed=t.buildTest();assert.equal(mixed.length,20);assert.equal(mixed.filter(i=>t.QMAP.get(i.id).reference).length,0);assert.equal(mixed.filter(i=>t.QMAP.get(i.id).originalImported).length,0);
t.prefs.sourceMode='official';assert.equal(t.buildTest(),null);
const orig=win.AVAI_ORIGINALS;const gp=records.find(p=>p.id==='g1-2014'),gs='A';
const fixture=(number,difficulty,topic='polity')=>({number,difficulty,topic,question:{en:'Synthetic QA question '+number,ta:'சோதனை வினா '+number},options:[0,1,2,3].map(x=>({en:'Synthetic option '+x,ta:'சோதனை விடை '+x}))});
const validNumbers=gp.series[gs].map((key,i)=>[key,i+1]).filter(([key])=>key!=='ALL'&&/[ABCD]/.test(key));
const qs=validNumbers.slice(0,24).map(([,number],i)=>fixture(number,i<10?'Easy':i<20?'Hard':'Advanced'));
const payload={format:orig.FORMAT,papers:[{paperId:gp.id,series:gs,languageSource:'translated',questions:qs}]};
const parsed=orig.validate(payload);assert.equal(parsed.questions.length,24);assert.equal(parsed.questions[0].answer,'ABCD'.indexOf(gp.series[gs][qs[0].number-1][0]));assert.equal(parsed.questions[0].pyq.year,2014);
assert.throws(()=>orig.validate({...payload,papers:[{...payload.papers[0],series:'incorrect'}]}),/Unknown paper/);
assert.throws(()=>orig.validate({...payload,papers:[{...payload.papers[0],questions:[{...qs[0],question:{en:'Only English'}}]}]}),/both English and Tamil/);
assert.throws(()=>orig.validate({...payload,papers:[{...payload.papers[0],questions:[qs[0],qs[0]]}]}),/duplicate/);
const single=qs.find(q=>/^[ABCD]$/.test(gp.series[gs][q.number-1]));assert.throws(()=>orig.validate({...payload,papers:[{...payload.papers[0],questions:[{...single,answer:('ABCD'.indexOf(gp.series[gs][single.number-1])+1)%4}]}]}),/conflicts/);
const excluded=gp.series.A.findIndex(x=>x==='ALL')+1;assert.equal(orig.validate({...payload,papers:[{...payload.papers[0],questions:[fixture(excluded,'Easy')]}]}).excluded.length,1);
t.addOriginalImport(payload);assert.equal(t.originalBank.length,24);assert.ok(storage['avai-original-pyq-v1']);
t.addOriginalImport(payload);assert.equal(t.originalBank.length,24);
t.prefs.sourceMode='mixed';mixed=t.buildTest();const imported=mixed.filter(i=>t.QMAP.get(i.id).originalImported);assert.equal(imported.length,4);assert.ok(imported.every(i=>i.order.join(',')==='0,1,2,3'));assert.equal(mixed.filter(i=>i.difficulty==='Easy').length,8);assert.equal(mixed.filter(i=>i.difficulty==='Hard').length,8);assert.equal(mixed.filter(i=>i.difficulty==='Advanced').length,4);
t.prefs.sourceMode='official';t.prefs.track='g1';const only=t.buildTest();assert.equal(only.length,20);assert.ok(only.every(i=>t.QMAP.get(i.id).originalImported&&t.QMAP.get(i.id).pyq.year===2014));
t.prefs.track='upsc';assert.equal(t.buildTest(),null);
const mNum=gp.series.A.findIndex(k=>/^[ABCD]\/[ABCD](\/[ABCD])?$/.test(k))+1;
const mqImport=fixture(mNum,'Easy');if(!qs.some(q=>q.number===mNum))t.addOriginalImport({...payload,papers:[{...payload.papers[0],questions:[mqImport]}]});
const mult=t.originalBank.find(q=>q.pyq.number===mNum);assert.ok(mult&&mult.accepted.length>1);t.start([{id:mult.id,order:[0,1,2,3],topic:mult.topic,difficulty:mult.difficulty}]);t.choose(mult.accepted[1]);t.recordAnswer(false,time);assert.equal(t.attempts[0].items[0].status,'correct');assert.equal(t.totals(t.attempts[0]).net,1);assert.ok(t.validEntry(t.attempts[0]));
t.prefs.sourceMode='practice';t.prefs.track='all';assert.equal(t.buildTest().filter(i=>t.QMAP.get(i.id).originalImported).length,0);
t.renderPYQ();assert.ok(dummy.innerHTML.includes('Synthetic QA question'));assert.ok(dummy.innerHTML.includes('View options'));
console.log('PASS: on-screen mixed fallback, no reference placeholders, import validation, duplicate protection, official key matching, multi-answer scoring, exact 8/8/4 mix, random original PYQs, only-original source, storage and bilingual UI.');

// Verify two users with the exact same name on the same day get randomized tests.
t.prefs.sourceMode='practice';t.prefs.track='all';t.prefs.topics=null;t.prefs.count=20;t.prefs.difficulty='Mixed';t.prefs.name='Arun';
const sameNameSets=new Set();for(let i=0;i<5;i++)sameNameSets.add(t.buildTest().map(x=>x.id).join(','));
assert.ok(sameNameSets.size>=4,'Expected distinct tests even when learner name is identical');
// Verify minimal personal Google Drive snapshot: ONLY scores & seen question IDs/status.
const remoteAttempt={id:'remote-attempt-1',date:'2026-12-27',track:'all',difficulty:'Mixed',mode:'daily',model:null,started:time-5000,finished:t.attempts[0].finished+1000,score:{correct:1,wrong:0,skip:0,net:1,max:1,pct:100},items:[{id:first[0].id,status:'correct',topic:first[0].topic,difficulty:first[0].difficulty}]};
const badAttempt={id:'bad'};
const snap={format:'avai-drive-v2',updatedAt:time,attempts:[remoteAttempt,badAttempt],paperAttempts:[]};
const needsPush=t.mergeDriveSnapshots([snap]);
assert.equal(needsPush,true);
assert.ok(t.attempts.some(a=>a.id==='remote-attempt-1'));
assert.ok(!t.attempts.some(a=>a.id==='bad'));
const built=t.buildCloudSnapshot();
assert.equal(built.format,'avai-drive-v2');
assert.ok(!('prefs' in built),'Should not save prefs to Drive');
assert.ok(!('studyRecords' in built),'Should not save studyRecords to Drive');
const sampleRemote=built.attempts.find(a=>a.id==='remote-attempt-1');
assert.ok(sampleRemote&&sampleRemote.score.pct===100);
assert.ok(!('name' in sampleRemote),'Should not save learner name to Drive');
assert.ok(!('chosen' in sampleRemote.items[0]),'Should not save chosen option index to Drive');
assert.ok(!('order' in sampleRemote.items[0]),'Should not save option order to Drive');
assert.ok(!('seconds' in sampleRemote.items[0]),'Should not save per-question seconds to Drive');
assert.equal(t.mergeDriveSnapshots([built]),false);
t.renderAccount();assert.ok(dummy.innerHTML.includes('Google Drive'));assert.ok(dummy.innerHTML.includes('appDataFolder'));assert.ok(dummy.innerHTML.includes('No name, email, photo'));
console.log('PASS: per-attempt randomization for identical names, minimal Google Drive snapshot (scores + seen questions only), and privacy account view.');
