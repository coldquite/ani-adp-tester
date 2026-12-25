/* Dependency-free coverage, SRS and mock exam acceptance checks. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../model.js');
const vm=require('node:vm');const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../data.js'),'utf8'),ctx);const data=JSON.parse(JSON.stringify(ctx.window.ADP_DATA));
let count=0;function check(description,fn){fn();count++;console.log('PASS '+description);}
const topics=M.makeIndex(data.topics),cards=M.makeIndex(data.cards),exams=M.makeIndex(data.exams),study=data.cards.filter(c=>!c.examOnly);
const t=Date.UTC(2026,11,24,12,0,0),all={scope:'all'};
const fresh=M.fresh();
check('all data IDs, source references, rubrics, 6 x 4 blocks and sums',()=>assert.deepEqual(M.validateData(data),[]));
check('23 GoF and 8 Non-GoF patterns in the 31 core pattern topics',()=>{let p=data.topics.filter(x=>x.scope==='core'&&x.category==='patterns');assert.equal(p.length,31);assert.equal(p.filter(x=>x.subcategory==='creational').length,5);assert.equal(p.filter(x=>x.subcategory==='structural').length,7);assert.equal(p.filter(x=>x.subcategory==='behavioral').length,11);assert.equal(p.filter(x=>x.subcategory.startsWith('non-gof')).length,8);});
check('all 14 principle concepts, 16 architecture/related and supplementary topics',()=>{assert.equal(data.topics.filter(x=>x.scope==='core'&&x.category==='principles').length,14);assert.equal(data.topics.filter(x=>x.scope==='core'&&x.category==='architecture').length,16);assert.ok(data.topics.filter(x=>x.scope==='additional').length>=5);});
check('every present topic has at least one directly linked study question',()=>assert.ok(data.topics.filter(x=>x.scope!=='archive').every(x=>study.some(c=>c.topicIds.includes(x.id)))));
check('every declared topic concept has explicit mapped card evidence',()=>{const mapped=new Set(study.flatMap(c=>c.concepts));const missing=data.topics.flatMap(x=>x.concepts.filter(k=>!mapped.has(x.id+':'+k)).map(k=>x.id+':'+k));assert.deepEqual(missing,[]);});
check('case bank includes >=24 standalone written scenarios',()=>assert.ok(study.filter(x=>x.type==='case').length>=24));
check('ranked evidence has dates, reasons and legitimate card/topic IDs',()=>{assert.ok(data.ranked.length>=10);for(const r of data.ranked){assert.ok(r.reason?.length>12);assert.ok(topics[r.topicId]||(r.cardIds?.length&&r.cardIds.every(id=>cards[id])));assert.ok((r.dates||[]).every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)));}});
check('audit references valid study cards and only explicit disposition statuses',()=>{assert.ok(data.audit.length>=30);for(const a of data.audit){assert.ok(['covered','duplicate','archival','incomplete','oral','related'].includes(a.status),JSON.stringify(a));assert.ok((a.cardIds||[]).every(id=>cards[id]),JSON.stringify(a));if(a.status==='covered')assert.ok(a.cardIds.length>0,JSON.stringify(a));}});
check('all six exams contain distinct standalone hidden cards with exact points',()=>{const used=new Set;for(const e of data.exams){for(const sec of e.sections){for(const x of sec.items){assert.ok(cards[x.cardId].examOnly);assert.ok(!used.has(x.cardId),'Repeated exam card '+x.cardId);used.add(x.cardId);}}assert.equal(e.sections.reduce((sum,s)=>sum+s.items.reduce((v,i)=>v+i.points,0),0),60);}});
check('exact historical inventory and prior practice ledger',()=>{let h=data.audit.filter(a=>!a.sourceId.startsWith('practice-')),p=data.audit.filter(a=>a.sourceId.startsWith('practice-'));assert.equal(data.sources.filter(s=>s.kind==='historical-report').length,11);assert.equal(h.length,190);assert.equal(h.filter(a=>a.sourceId.startsWith('report-2026-12-16')&&a.status==='covered').length,26);assert.equal(p.length,235);assert.ok(p.every(a=>a.status==='covered'));assert.equal(data.practiceLedger.length,79);assert.equal(new Set(data.practiceLedger.map(q=>q.sourceId+':'+q.question)).size,79);for(const q of data.practiceLedger)assert.ok(q.cardIds.every(id=>cards[id]));});
check('no private file IDs or raw source links in public bank',()=>assert.ok(!/(libfile_[0-9a-f]{12,}|chatgpt\.com\/library|\/workspace\/scratch|discord\.com\/channels|@fit\.cvut\.cz)/i.test(JSON.stringify(data))));
const c=study.find(c=>c.type!=='case');
check('isolated localStorage key',()=>assert.equal(M.KEY,'ani-adp:progress:v1'));
check('fresh card rating Again = exactly 10 minutes',()=>{let r=M.schedule(null,'again',t);assert.equal(r.dueAt-t,10*M.MIN);assert.equal(r.level,-1);assert.equal(r.reviews,1);});
check('fresh card rating Hard = exactly 30 minutes',()=>{let r=M.schedule(null,'hard',t);assert.equal(r.dueAt-t,30*M.MIN);assert.equal(r.level,-1);});
check('fresh Good = 1 day, Easy = 3 days',()=>{assert.equal(M.schedule(null,'good',t).dueAt-t,M.DAY);assert.equal(M.schedule(null,'easy',t).dueAt-t,3*M.DAY);});
check('repeat Good climbs all six levels and caps at 60 days',()=>{let r=null,n=t;for(const d of [1,3,7,14,30,60,60]){r=M.schedule(r,'good',n);assert.equal(r.dueAt-n,d*M.DAY);n=r.dueAt;}assert.equal(r.reviews,7);});
check('Again after graduation resets and preserves first review',()=>{let a=M.schedule(null,'easy',t),b=M.schedule(a,'again',a.dueAt);assert.equal(b.level,-1);assert.equal(b.firstAt,t);assert.equal(b.reviews,2);});
check('Hard at established level retains its interval',()=>{let a=M.schedule(null,'easy',t),b=M.schedule(a,'hard',a.dueAt);assert.equal(b.dueAt-a.dueAt,3*M.DAY);});
check('due status at exact timestamp boundary',()=>{let a=M.schedule(null,'good',t);assert.equal(M.status(a,a.dueAt-1),'scheduled');assert.equal(M.status(a,a.dueAt),'due');});
check('due cards precede new cards',()=>{let st=M.fresh();st.cards[c.id]=M.schedule(null,'again',t-10*M.MIN);let q=M.buildQueue(study,st,t);assert.equal(q[0].id,c.id);assert.ok(q.length>1);});
check('new limit is enforced, unlimited works',()=>{let q=M.buildQueue(study,fresh,t);assert.equal(q.length,20);let st=M.fresh();st.settings.newLimit=0;assert.equal(M.buildQueue(study,st,t).length,study.length);});
check('newly graded cards count against daily new limit',()=>{let st=M.fresh();st.cards[c.id]=M.schedule(null,'good',t);assert.equal(M.buildQueue(study,st,t).length,19);});
check('exam-only hidden from practice, filters and stats',()=>{assert.ok(!M.buildQueue(data.cards,fresh,t).some(x=>x.examOnly));assert.ok(data.cards.filter(x=>x.examOnly).every(x=>!M.cardMatches(x,all,topics,fresh,t)));assert.equal(M.stats(data.cards,fresh,t).total,study.length);});
check('accent-insensitive text search',()=>assert.equal(M.norm('Příliš žluťoučký kůň'),'prilis zlutoucky kun'));
check('topic / category / subcategory / case filters compose',()=>{let x=study.find(x=>x.type==='case'&&x.topicIds.some(id=>topics[id].category==='patterns'));assert.ok(M.cardMatches(x,{scope:'all',type:'case',category:'patterns'},topics,fresh,t));assert.ok(!M.cardMatches(x,{scope:'all',type:'theory'},topics,fresh,t));assert.ok(M.cardMatches(x,{scope:'all',topic:x.topicIds[0]},topics,fresh,t));});
check('weak and bookmarks are explicit',()=>{let st=M.fresh();st.cards[c.id]=M.schedule(null,'hard',t);st.bookmarks[c.id]=true;assert.ok(M.cardMatches(c,{scope:'all',state:'weak'},topics,st,t));assert.ok(M.cardMatches(c,{scope:'all',state:'star'},topics,st,t));});
check('fresh state JSON round-trip',()=>assert.deepEqual(JSON.parse(JSON.stringify(M.validateState(JSON.parse(JSON.stringify(fresh)),cards,exams).state)),JSON.parse(JSON.stringify(fresh))));
check('graded data, drafts, bookmarks and results restore from JSON',()=>{let st=M.fresh();st.cards[c.id]=M.schedule(null,'good',t);st.drafts[c.id]='česká poznámka';st.bookmarks[c.id]=true;let e=data.exams[0];st.examDrafts[e.id]={startedAt:t,submitted:false,answers:{[e.sections[0].items[0].cardId]:'Napsal jsem na papír'},scores:{}};st.results.push({examId:e.id,at:t,points:30,sections:{principles:5,patterns:7,architecture:9,practice:9}});let res=M.validateState(JSON.parse(JSON.stringify(st)),cards,exams).state;assert.deepEqual(JSON.parse(JSON.stringify(res)),JSON.parse(JSON.stringify(st)));});
check('invalid import rejected (version, invalid date, grade, invalid exam, malformed points)',()=>{let st=M.fresh();assert.throws(()=>M.validateState({...st,version:0},cards,exams));st.cards[c.id]=M.schedule(null,'good',t);st.cards[c.id].dueAt=-1;assert.throws(()=>M.validateState(st,cards,exams));st=M.fresh();st.cards[c.id]=M.schedule(null,'good',t);st.cards[c.id].lastGrade='unknown';assert.throws(()=>M.validateState(st,cards,exams));st=M.fresh();let e=data.exams[0];st.examDrafts[e.id]={startedAt:t,submitted:false,answers:{},scores:{[e.sections[0].items[0].cardId]:1}};assert.throws(()=>M.validateState(st,cards,exams));});
check('unknown retired IDs are skipped deliberately, prototype key safe',()=>{let st=M.fresh();st.cards['removed-id']=M.schedule(null,'good',t);Object.defineProperty(st.cards,'__proto__',{value:{},enumerable:true});let x=M.validateState(st,cards,exams);assert.equal(x.unknown.cards,2);assert.equal(Object.keys(x.state.cards).length,0);});
check('exam drafts cannot contain scores before submission',()=>{let st=M.fresh(),e=data.exams[0],x=e.sections[0].items[0];st.examDrafts[e.id]={startedAt:t,submitted:false,answers:{[x.cardId]:'text'},scores:{[x.cardId]:2}};assert.throws(()=>M.validateState(st,cards,exams));});
check('exam score boundaries 29 fail, 30 pass, 60 pass',()=>{const e=data.exams[0],list=e.sections.flatMap(s=>s.items);function distribute(goal){let remaining=goal,sc={};for(const it of list){let n=Math.min(remaining,it.points);sc[it.cardId]=n;remaining-=n;}return M.examScore(e,sc);}assert.equal(distribute(29).passed,false);assert.equal(distribute(30).passed,true);assert.equal(distribute(60).points,60);assert.equal(distribute(60).complete,true);assert.equal(M.examScore(e,{}).complete,false);});
check('over-max exam input remains incomplete rather than granting points',()=>{const e=data.exams[0],item=e.sections[0].items[0],s=M.examScore(e,{[item.cardId]:item.points+1});assert.equal(s.complete,false);assert.equal(s.points,0);});
check('drill rating does not mutate prior progress record',()=>{let a=M.schedule(null,'good',t),before=JSON.stringify(a);M.schedule(a,'easy',a.dueAt);assert.equal(JSON.stringify(a),before);});

check('two-tab stale draft and disjoint rating merge without dropping either',()=>{let base=M.fresh(),local=M.fresh(),remote=M.fresh();local.drafts[c.id]='text from tab A';let another=study.find(x=>x.id!==c.id);remote.cards[another.id]=M.schedule(null,'good',t);const result=M.mergeProgress(base,local,remote);assert.deepEqual(result.conflicts,[]);assert.equal(result.state.drafts[c.id],'text from tab A');assert.equal(result.state.cards[another.id].reviews,1);});
check('two-tab disjoint exam results and bookmark changes both survive',()=>{let base=M.fresh(),local=M.fresh(),remote=M.fresh(),e=data.exams[0];local.bookmarks[c.id]=true;remote.results.push({examId:e.id,at:t,points:30,sections:{principles:5,patterns:7,architecture:9,practice:9}});let x=M.mergeProgress(base,local,remote);assert.deepEqual(x.conflicts,[]);assert.equal(x.state.bookmarks[c.id],true);assert.equal(x.state.results[0].points,30);});
check('two-tab edits to the same draft conflict instead of overwriting',()=>{let base=M.fresh(),local=M.fresh(),remote=M.fresh();base.drafts[c.id]='before';local.drafts[c.id]='left';remote.drafts[c.id]='right';const x=M.mergeProgress(base,local,remote);assert.equal(x.state,null);assert.ok(x.conflicts.some(v=>v.includes(c.id)));assert.equal(local.drafts[c.id],'left');assert.equal(remote.drafts[c.id],'right');});
check('two-tab edits to different answers in same exam are reconciled',()=>{let base=M.fresh(),e=data.exams[0],items=e.sections.flatMap(s=>s.items),d={startedAt:t,submitted:false,answers:{},scores:{}};base.examDrafts[e.id]=d;let local=JSON.parse(JSON.stringify(base)),remote=JSON.parse(JSON.stringify(base));local.examDrafts[e.id].answers[items[0].cardId]='first answer';remote.examDrafts[e.id].answers[items[1].cardId]='second answer';let x=M.mergeProgress(base,local,remote);assert.deepEqual(x.conflicts,[]);assert.equal(x.state.examDrafts[e.id].answers[items[0].cardId],'first answer');assert.equal(x.state.examDrafts[e.id].answers[items[1].cardId],'second answer');});
check('another tab completing a draft while this tab edits it conflicts',()=>{let base=M.fresh(),e=data.exams[0],it=e.sections[0].items[0];base.examDrafts[e.id]={startedAt:t,submitted:false,answers:{},scores:{}};let local=JSON.parse(JSON.stringify(base)),remote=JSON.parse(JSON.stringify(base));local.examDrafts[e.id].answers[it.cardId]='answer';delete remote.examDrafts[e.id];assert.equal(M.mergeProgress(base,local,remote).state,null);});
check('intentional reset/import generation blocks stale local edits',()=>{let base=M.fresh(),local=M.fresh(),remote=M.fresh();local.drafts[c.id]='not yet persisted';remote.generation='replacement-1';assert.equal(M.mergeProgress(base,local,remote).state,null);assert.equal(M.mergeProgress(base,base,remote).state.generation,'replacement-1');});
check('old version-1 backup with no generation remains usable',()=>{let old=M.fresh();delete old.generation;old.cards[c.id]=M.schedule(null,'good',t);let x=M.validateState(old,cards,exams);assert.equal(x.state.generation,null);assert.equal(x.state.cards[c.id].reviews,1);});
check('weak/star practice includes case-only and mixed study sets',()=>{let a=study.find(x=>x.type==='case'),b=study.find(x=>x.type!=='case'),st=M.fresh();st.bookmarks[a.id]=true;st.cards[a.id]=M.schedule(null,'again',t);assert.ok(!M.modeMatches(a,'practice',''));assert.ok(M.modeMatches(a,'practice','star'));assert.ok(M.modeMatches(a,'practice','weak'));assert.ok(M.cardMatches(a,{scope:'all',state:'star'},topics,st,t));assert.ok(M.cardMatches(a,{scope:'all',state:'weak'},topics,st,t));st.bookmarks[b.id]=true;assert.equal([a,b].filter(x=>M.modeMatches(x,'practice','star')&&M.cardMatches(x,{scope:'all',state:'star'},topics,st,t)).length,2);});
check('rubrics align with the written prompt without requiring unstated subexamples',()=>{let e=cards['mock-e-practice-01'],d=cards['mock-d-patterns-02'];assert.ok(e.rubric.some(r=>r.criterion.includes('jeden konkrétní výraz')&&!r.criterion.includes('včetně negace')));assert.ok(d.rubric.some(r=>r.criterion.includes('očekávanou interakci')));assert.ok(!d.rubric.some(r=>r.criterion.includes('použití stubu')));});

check('single category selector retains GoF, Non-GoF, SOLID and architectures',()=>{
 const groups=M.categoryGroups(data.topics,true), keys=groups.flatMap(g=>g.options.map(x=>x[0]));
 for(const k of ['principles','principles/solid','patterns','patterns/creational','patterns/structural','patterns/behavioral','patterns/non-gof','architecture/ui-layers','additional/dalsi-prednasky','practice'])assert.ok(keys.includes(k),k);
 assert.equal(keys.length,new Set(keys).size);
 for(const key of keys)assert.ok(M.categoryLabel(key));
 const test=(id,f)=>M.cardMatches(cards[id],{scope:'all',...f},topics,fresh,t);
 assert.ok(test('dp-multiton-01',{category:'patterns/non-gof'}));
 assert.ok(!test('dp-prototype-01',{category:'patterns/non-gof'}));
 assert.ok(test('dp-prototype-01',{category:'patterns/creational'}));
 assert.ok(test('ar-mvc-01',{category:'architecture/ui-layers'}));
 assert.ok(test('pr-lsp-01',{category:'principles/solid'}));
 assert.ok(test('case-05',{category:'practice'}));
 assert.ok(!test('dp-singleton-01',{category:'practice'}));
});
check('scope, one category and exact topic are a coherent conjunction',()=>{
 const c0=cards['audit-is-a-vs-has-a'];assert.ok(c0.topicIds.some(id=>topics[id].category==='patterns'));
 assert.ok(M.cardMatches(c0,{scope:'all',category:'patterns',topic:c0.topicIds.find(id=>topics[id].category==='patterns')},topics,fresh,t));
 assert.ok(!M.cardMatches(cards['dp-singleton-01'],{scope:'additional',category:'patterns'},topics,fresh,t));
 for(const card of study.filter(x=>x.topicIds.some(id=>topics[id].scope==='additional')))assert.ok(M.cardMatches(card,{scope:'additional'},topics,fresh,t));
 const mixed=study.find(x=>x.topicIds.some(id=>topics[id].category==='patterns')&&x.topicIds.some(id=>topics[id].category==='principles'));
 if(mixed){const id=mixed.topicIds.find(id=>topics[id].category==='principles');assert.ok(!M.cardMatches(mixed,{scope:'all',category:'patterns',topic:id},topics,fresh,t));}
});
check('ranking covers all 170 ordinary questions exactly once, integer estimates 1–10, no mock leak',()=>{
 const rows=M.rankStudyCards(data);assert.equal(rows.length,study.length);assert.equal(new Set(rows.map(r=>r.id)).size,study.length);assert.ok(rows.every(r=>cards[r.id]&&!cards[r.id].examOnly&&Number.isInteger(r.score)&&r.score>=1&&r.score<=10&&r.count===r.occurrences.length&&r.count<=r.themeOccurrences.length));
 assert.ok(rows.every((r,i)=>i===0||rows[i-1].score>r.score||rows[i-1].score===r.score&&rows[i-1].count>=r.count));
});
check('ranking deduplicates subquestions and variants and excludes synthetic, oral, duplicate, incomplete records',()=>{
 const ev=M.writtenEvidence(data),allowed=new Set(['historical-report','historical-scan','partial-scan','current-student-report']);
 assert.ok(ev.every(a=>allowed.has(data.sources.find(s=>s.id===a.sourceId).kind)&&['covered','related'].includes(a.status)));
 const rows=M.rankStudyCards(data),get=id=>rows.find(r=>r.id===id);
 assert.equal(get('dp-flyweight-01').count,4);assert.deepEqual(get('dp-flyweight-01').occurrences,['2026-12-16/A','2025-01-16','2022-01-04/F','2022-01-04/?']);
 assert.ok(!get('dp-singleton-01').occurrences.includes('2020-01-16'));assert.ok(!get('dp-singleton-01').occurrences.includes('2022-01-11'));
 assert.equal(get('pr-kiss-01').count,0);assert.equal(get('ex-api-design-01').score,1);
 assert.ok(get('pr-lsp-01').score>get('pr-kiss-01').score);assert.ok(get('ar-mvc-01').score>get('ex-api-design-01').score);
 const clone=JSON.parse(JSON.stringify(data));clone.audit.push(...clone.audit.filter(a=>a.sourceId==='report-2026-12-16-a'));assert.deepEqual(M.rankStudyCards(clone),rows);
});
check('app exposes one category control and no priority selector; preview explicitly uses the existing safe print route',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
 assert.equal((app.match(/data-filter="category"/g)||[]).length,1);assert.ok(!app.includes("select('subcategory'")&&!app.includes("select('priority'"));
 assert.equal((app.match(/btn\('Zobrazit zadání','print-exam'/g)||[]).length,2);
 assert.ok(app.includes("a==='print-exam')navigate('print/'+id)")&&app.includes("a==='do-print')window.print()"));
});
check('exercise format does not appear as a selectable or hidden user filter',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
 assert.ok(!app.includes("select('type'")&&!app.includes('Typ otázky')&&!app.includes('f.type'));
 assert.ok(!app.includes("scope:'all',type:")&&!app.includes('topic:c.topicIds[0],type:c.type'));
 assert.ok(M.modeMatches(cards['case-05'],'cases',''));assert.ok(!M.modeMatches(cards['pr-lsp-01'],'cases',''));
 assert.ok(study.every(c=>M.TYPES[c.type]));
});
check('exclusive authoring provenance distinguishes concrete report adaptation, topic inspiration and original AI practice',()=>{
 const groups={};for(const card of study){const k=M.provenance(card);assert.ok(Object.hasOwn(M.PROVENANCES,k));groups[k]=(groups[k]||0)+1;assert.ok(M.provenanceDescription(card).includes('AI'));}
 assert.deepEqual(groups,{materials:124,discord:14,'wiki-theme':3,lecture:19,'wiki-task':10});
 assert.equal(M.provenance(cards['pr-lsp-01']),'discord');
 assert.equal(M.provenance(cards['audit-db-variation']),'wiki-task');
 assert.equal(M.provenance(cards['ar-rule-base-01']),'wiki-theme');
 assert.equal(M.provenance(cards['pr-lsp-02']),'materials');assert.ok(cards['pr-lsp-02'].history.length);
 assert.equal(M.provenance(cards['ex-api-design-01']),'lecture');
 assert.equal(M.provenance(cards['mock-a-practice-01']),'discord');
 assert.equal(M.provenance(cards['mock-c-practice-01']),'materials');
 for(const k of Object.keys(M.PROVENANCES))assert.equal(study.filter(c=>M.cardMatches(c,{scope:'all',origin:k},topics,fresh,t)).length,groups[k]);
 assert.equal(study.filter(c=>M.cardMatches(c,{scope:'additional',origin:'lecture'},topics,fresh,t)).length,19);
 assert.ok(M.provenanceDescription(cards['pr-lsp-02']).includes('ne původ této formulace'));
 assert.ok(M.provenanceDescription(cards['ar-rule-base-01']).includes('nerekonstruujeme'));
});
check('filter and revealed answers use clear AI provenance, not ambiguous raw labels',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
 assert.ok(app.includes('Object.entries(M.PROVENANCES)')&&!app.includes('Object.entries(M.ORIGINS)'));
 assert.ok(app.includes('M.provenanceDescription(c)'));assert.ok(app.includes('sourceList(c)+historyBlock(c)'));
 assert.ok(!app.includes("select('type'")&&!app.includes("select('priority'"));
});
check('random pass contains all eligible ordinary questions exactly once, no new-card limit or exam leak',()=>{
 const pass=M.randomPass(data.cards,()=>0);
 assert.equal(pass.order.length,study.length);assert.equal(new Set(pass.order).size,study.length);
 assert.ok(pass.order.every(id=>!cards[id].examOnly));assert.notDeepEqual(pass.order,study.map(c=>c.id));
 assert.equal(M.randomRemaining(pass,study).length,170);assert.equal(M.buildQueue(study,fresh,t).length,20);
});
check('Fisher–Yates consumes every card once; no automatic reshuffle at completion',()=>{
 const pass0=M.randomPass(study,()=>0.5);let pass=pass0;const seen=[];
 while(M.randomRemaining(pass,study).length){const next=M.randomRemaining(pass,study)[0];seen.push(next.id);pass=M.consumeRandom(pass,next.id);}
 assert.equal(seen.length,study.length);assert.equal(new Set(seen).size,study.length);assert.equal(M.randomRemaining(pass,study).length,0);
 assert.deepEqual(pass0.done,[]);assert.deepEqual(M.consumeRandom(pass,seen[0]),pass);
 assert.deepEqual(M.extendRandomPass(pass,study),pass);assert.equal(M.randomPass(study,()=>0.1).done.length,0);
});
check('random queues ignore scheduled status and preserve SRS/drafts on skip',()=>{
 let st=M.fresh();st.cards[c.id]=M.schedule(null,'good',t);st.drafts[c.id]='draft';const saved=JSON.stringify(st),p=M.randomPass([c]);assert.equal(M.buildQueue([c],st,t).length,0);assert.equal(M.randomRemaining(p,[c])[0].id,c.id);M.consumeRandom(p,c.id);assert.equal(JSON.stringify(st),saved);
});
check('random pass reload validates session order and rejects corrupt, duplicate, hidden or unknown cards',()=>{
 let pass=M.randomPass(study.slice(0,5),()=>0.2);pass=M.consumeRandom(pass,pass.order[0]);assert.deepEqual(M.restoreRandomPass(JSON.parse(JSON.stringify(pass)),cards),pass);
 assert.equal(M.restoreRandomPass({order:[c.id,c.id],done:[]},cards),null);
 assert.equal(M.restoreRandomPass({order:[c.id],done:['unknown']},cards),null);
 assert.equal(M.restoreRandomPass({order:['mock-a-principles-01'],done:[]},cards),null);
 assert.equal(M.restoreRandomPass({order:['bad-id'],done:[]},cards),null);
});
check('changes in eligible state do not shuffle unconsumed questions or reintroduce consumed cards',()=>{
 const base=study.slice(0,4),extra=study[4],p0=M.randomPass(base,()=>0.3);let p=M.consumeRandom(p0,p0.order[0]);p=M.extendRandomPass(p,[...base,extra],()=>0.7);
 assert.deepEqual(p.order.slice(0,4),p0.order);assert.equal(p.order[4],extra.id);assert.ok(!M.randomRemaining(p,[...base,extra]).some(c=>c.id===p0.order[0]));
 assert.ok(!M.randomRemaining(p,base.slice(0,2)).some(c=>c.id===extra.id));
});
check('opening a ranked card puts exactly that card first; others remain a unique pass',()=>{
 const p=M.randomPass(study,()=>0.37,c.id);assert.equal(p.order[0],c.id);assert.equal(new Set(p.order).size,study.length);
});
check('two explicit modes and separate optional session persistence; no obsolete queue controls',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
 assert.ok(app.includes('Anki – intervalové opakování')&&app.includes('Všechny otázky náhodně'));
 assert.ok(!app.includes('Procházet bez ohledu na termín')&&!app.includes('Obnovit frontu'));
 assert.ok(app.includes("STUDY_SESSION_KEY='ani-adp:study-session:v1'")&&app.includes('sessionStorage.setItem(STUDY_SESSION_KEY'));
 assert.equal(M.KEY,'ani-adp:progress:v1');assert.ok(app.includes('finishRandomCard(c.id)'));
 assert.ok(app.includes("id:'random'")&&app.includes('M.randomRemaining'));
});
check('explicit progress topic shortcut can include practical cards without changing ordinary practice or cases',()=>{
 const topic='dp-builder',tagged=study.filter(c=>c.topicIds.includes(topic));
 assert.equal(tagged.length,6);
 assert.equal(tagged.filter(c=>M.modeMatches(c,'practice','')).length,3);
 assert.equal(tagged.filter(c=>M.modeMatches(c,'practice','',true)).length,6);
 assert.equal(tagged.filter(c=>M.modeMatches(c,'cases','',true)).length,3);
 assert.equal(tagged.filter(c=>M.modeMatches(c,'practice','weak')).length,6);
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
 assert.ok(app.includes("selectRandomStudy(mode,{topic:id},null,mode==='practice')")&&app.includes('mixedSelections[mode]'));
});
check('filter summary makes active bookmark/weak/source/search selection and mixed topic visible; controls refocus after re-render',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
 assert.ok(app.includes('function filterSummary(mode)')&&app.includes('filterStateLabels[f.state]')&&app.includes('originShort[f.origin]')&&app.includes('Hledat: '+''+''));
 assert.ok(app.includes("parts.push('teorie + praxe')"));
 assert.ok(app.includes('focusControl(\'[data-action="study-mode"][data-id="\'+id+\'"]\')'));
 assert.ok(app.includes('focusControl(\'[data-filter="\'+name+\'"]\')'));
});
check('empty Anki queue computes exact next dueAt and scheduler reopens at that instant',()=>{
 let st=M.fresh();st.cards[c.id]=M.schedule(null,'again',t);
 assert.equal(M.buildQueue([c],st,t).length,0);
 const next=M.nextAnkiTime([c],st,t);
 assert.equal(next,t+10*M.MIN);assert.equal(M.buildQueue([c],st,next-1).length,0);assert.equal(M.buildQueue([c],st,next).length,1);
 assert.equal(M.nextAnkiTime([],st,t),null);
});
check('empty daily-limit queue reopens at the next local midnight, without changing progress',()=>{
 let st=M.fresh();for(const k of study.slice(0,20))st.cards[k.id]=M.schedule(null,'good',t);
 const next=M.nextAnkiTime([study[20]],st,t),midnight=new Date(t);midnight.setHours(24,0,0,0);
 assert.equal(next,midnight.getTime());assert.equal(M.buildQueue([study[20]],st,t).length,0);assert.equal(M.buildQueue([study[20]],st,next).length,1);
 assert.equal(M.nextAnkiTime([study[20]],st,t,false),null);
});
check('only an empty Anki view schedules refresh and bypasses typing, reloads on tab visibility',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
 assert.ok(app.includes('clearEmptyRefresh();syncNav()'));assert.ok(app.includes('nextAt!==null)planEmptyRefresh(nextAt)'));
 assert.ok(app.includes("randomMode()||currentId||document.visibilityState==='hidden'||textActive()"));assert.ok(app.includes("'visibilitychange'"));
});
check('study toolbar and filters span the same content width as the card; random restart belongs to pass status',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),css=fs.readFileSync(path.join(__dirname,'../style.css'),'utf8');
 const stats=app.slice(app.indexOf('function practiceStats'),app.indexOf('function renderPractice'));
 const controls=app.slice(app.indexOf('function renderPractice'),app.indexOf(' if(!c){',app.indexOf('function renderPractice')));
 assert.ok(stats.includes('study-status random-status')&&stats.includes("'random-restart'")&&!controls.includes("'random-restart'"));
 assert.ok(/\.mode-group\{[^}]*width:100%/.test(css)&&!css.includes('max-width:660px'));
 assert.ok(/\.study-tools\{[^}]*display:block[^}]*width:100%/.test(css));
 assert.ok(/\.study-tools>\.study-filters\{[^}]*width:100%/.test(css));
 assert.ok(/\.random-status>progress\{[^}]*grid-column:1\/-1/.test(css)&&css.includes('grid-row:3;justify-self:start'));
});
console.log('Passed '+count+' assertions groups.');
