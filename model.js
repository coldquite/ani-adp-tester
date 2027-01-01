/* Pure model; shared by browser and dependency-free tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ADPModel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const KEY='ani-adp:progress:v1', VERSION=1, DAY=86400000, MIN=60000, INTERVALS=[1,3,7,14,30,60], GRADES=['again','hard','good','easy'];
const CATEGORIES={principles:'Principy dobrého návrhu',patterns:'Návrhové vzory',architecture:'Architektury a další',additional:'Doplňující přednášky',practice:'Praktická část'};
const SUBCATS={solid:'SOLID',principles:'Další principy',general:'Základy návrhu',creational:'Vytvářecí (GoF)',structural:'Strukturální (GoF)',behavioral:'Behaviorální (GoF)','non-gof':'Non-GoF',concurrency:'Souběžnost a prostředky',testing:'DI a testovatelnost',types:'Typy a absence',resource:'Tvorba a životní cyklus',ui:'UI a vrstvy',distributed:'Distribuované systémy',integration:'Integrace a události',knowledge:'Pravidla a znalosti',operations:'DevOps a reactive',functional:'Funkcionální vzory',clean:'Clean Code',api:'API design',data:'Datové architektury',intro:'Úvod',mixed:'Kombinované úlohy','non-gof-di-testing':'Non-GoF · DI a testování','non-gof-concurrency':'Non-GoF · souběžnost','non-gof-creation-resource':'Non-GoF · tvorba a prostředky','non-gof-type-absence':'Non-GoF · typy a absence','ui-layers':'UI a vrstvy','integration-events':'Integrace a události',related:'DevOps a reactive','knowledge-rules':'Pravidla a znalosti','zaklady-navrhu':'Základy návrhu','funkcionalni-vzory':'Funkcionální vzory','cisty-kod':'Clean Code','dalsi-prednasky':'Další přednášky',design:'Návrh řešení'};
const TYPES={theory:'Teorie',comparison:'Srovnání',diagram:'Diagram / vztahy',refactor:'Analýza / refaktoring',case:'Praktická úloha'};
// Preserve the original authoring metadata; UI provenance is a separate, exclusive classification.
const ORIGINS={materials:'materials',history:'history',generated:'generated',lecture:'lecture',reconstructed:'reconstructed'};
const PROVENANCES={
 discord:'Discord: AI rekonstrukce typu zadání (16. 12. 2026)',
 'wiki-task':'FIT Wiki / snímky: AI adaptace konkrétního zadání',
 'wiki-theme':'FIT Wiki: AI nová otázka podle doloženého tématu',
 materials:'AI nová otázka podle Courses / Materials',
 lecture:'AI podle přednášek Courses mimo Materials'
};
// Manually checked against the historical ledger: these were designed to exercise
// specific old tasks, not merely a pattern mentioned in the same report.
const ARCHIVE_TASKS=new Set(['ar-peer-to-peer-01','audit-visitor-cycles','audit-module-dependencies','audit-callbacks','audit-is-a-vs-has-a','audit-data-marker-lsp','audit-xml-object-graph','audit-observer-tradeoffs','audit-db-variation','audit-messaging-comparison']);
function provenance(c){
 if(c.origin==='lecture')return 'lecture';
 if(c.origin==='history'||c.origin==='reconstructed'){
   if(c.history?.[0]?.date==='2026-12-16')return 'discord';
   if(ARCHIVE_TASKS.has(c.id))return 'wiki-task';
   return 'wiki-theme';
 }
 // Materials theory and newly created scenarios have the same actual source basis.
 // A history link on them is supporting evidence, NOT proof of reconstructed wording.
 return 'materials';
}
function provenanceDescription(c){
 const key=provenance(c),primary=c.history?.[0];
 const sourceDate=primary?[primary.date,primary.variant&&primary.variant!=='neuvedena'&&primary.variant!=='report'&&primary.variant!=='scan'?'varianta '+primary.variant:'',primary.task?'úloha '+primary.task:''].filter(Boolean).join(' · '):'';
 const oldSource=primary?.variant==='scan'?'historický snímek':'záznam FIT Wiki';
 if(key==='discord')return 'Podle konkrétního hlášení z písemné zkoušky na Discordu ('+sourceDate+'). AI nově formulovala zadání, příklad i odpověď; nejde o doslovný přepis. Soukromý původní snímek nezveřejňujeme.';
 if(key==='wiki-task')return 'Přepracování konkrétního staršího zadání / dovednosti ('+oldSource+', '+sourceDate+'). Nová formulace, příklad a klíč od AI, ne kopie originálu.';
 if(key==='wiki-theme')return 'Doložené starší téma ('+oldSource+', '+sourceDate+'), ale samotnou cvičnou otázku a řešení nově navrhla AI podle Materials. Přesné zadání zde nerekonstruujeme.';
 if(key==='lecture')return 'AI sestavila vlastní otázku i odpověď podle přednášky dostupné na Courses mimo složku Materials. Je to doplněk, nikoli nová povinná zkoušková látka.';
 return 'Nové tréninkové zadání i klíč vytvořila AI podle Courses / Materials'+(c.history?.length?'; související historická zadání níže dokládají dovednost nebo téma, ne původ této formulace.':'.');
}
const PRIORITIES={critical:'Nejvyšší',high:'Vysoká',normal:'Standardní',supplementary:'Doplňující'};
const SECTIONS=['principles','patterns','architecture','practice'];
const WEIGHTS={principles:9,patterns:13,architecture:18,practice:20};
function dict(){return Object.create(null);}
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const finiteTime=x=>Number.isSafeInteger(x)&&x>=0&&x<=8640000000000000;
const validKey=/^[a-z0-9][a-z0-9-]{0,95}$/;
function dateKey(n){const d=new Date(n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function fresh(){return {version:VERSION,generation:null,cards:dict(),drafts:dict(),examDrafts:dict(),results:[],bookmarks:dict(),settings:{newLimit:20}};}
function schedule(record,grade,now){
 if(!GRADES.includes(grade))throw new Error('Neplatné hodnocení');
 if(!finiteTime(now))throw new Error('Neplatný čas');
 const before=record?record.level:-1, existing=record&&Array.isArray(record.history)?record.history:[];
 let level=before, minutes, days;
 if(grade==='again'){level=-1;minutes=10;}
 else if(grade==='hard'){if(before<0){level=-1;minutes=30;}else{days=INTERVALS[before];}}
 else {level=Math.min(INTERVALS.length-1,Math.max(0,before+(grade==='good'?1:2)));days=INTERVALS[level];}
 return {level,dueAt:now+(minutes?minutes*MIN:days*DAY),firstAt:record?record.firstAt:now,lastAt:now,lastGrade:grade,reviews:(record?record.reviews:0)+1,history:existing.concat({at:now,grade}).slice(-200)};
}
function ratePreview(record,grade,now){let delta=schedule(record,grade,now).dueAt-now;return delta<DAY?String(delta/MIN)+' min':String(delta/DAY)+' d';}
function status(record,now){if(!record)return 'new';if(record.dueAt<=now)return 'due';return record.level<0?'learning':'scheduled';}
function norm(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
function priority(c){return ['critical','high','normal','supplementary'].indexOf(c.priority)<0?3:['critical','high','normal','supplementary'].indexOf(c.priority);}
function topicCategories(card,topics){return (card.topicIds||[]).map(id=>topics[id]).filter(Boolean);}
const CATEGORY_SLICES={
 principles:[['solid','SOLID'],['general','Další principy']],
 patterns:[['creational','Vytvářecí (GoF)'],['structural','Strukturální (GoF)'],['behavioral','Behaviorální (GoF)'],['non-gof','Non-GoF']],
 architecture:[['ui-layers','UI a vrstvy'],['integration-events','Integrace a události'],['distributed','Distribuované systémy'],['knowledge-rules','Pravidla a znalosti'],['related','DevOps a reactive']],
 additional:[['zaklady-navrhu','Úvod a základy návrhu'],['funkcionalni-vzory','Funkcionální vzory'],['cisty-kod','Clean Code'],['dalsi-prednasky','Starší doplňkové přednášky']],
 practice:[]
};
function topicMatchesCategory(t,category){
 if(!category)return true;
 const [group,slice]=category.split('/');
 return t.category===group&&(!slice||(slice==='non-gof'?t.subcategory==='non-gof'||t.subcategory.startsWith('non-gof-'):t.subcategory===slice));
}
function categoryLabel(value){
 if(!value)return 'Všechny kategorie';
 const [group,slice]=value.split('/');
 return (slice?CATEGORY_SLICES[group]?.find(x=>x[0]===slice)?.[1]:CATEGORIES[group])||value;
}
function categoryGroups(eligible,hasCases=false){
 return Object.entries(CATEGORIES).flatMap(([group,title])=>{
   if(group==='practice'?!hasCases:!eligible.some(t=>t.category===group))return [];
   const slices=(CATEGORY_SLICES[group]||[]).filter(([id])=>eligible.some(t=>topicMatchesCategory(t,group+'/'+id)));
   return [{label:title,options:[[group,title+(slices.length?' (vše)':'')],...slices.map(([id,label])=>[group+'/'+id,label])]}];
 });
}
function topicMatchesScope(t,scope){return scope&&scope!=='all'?t.scope===scope:t.scope!=='archive';}

function searchText(card,topics){return norm([card.prompt,card.short,card.long,card.examNotes,card.concepts?.join(' '),card.history?.map(h=>[h.date,h.variant,h.note].join(' ')).join(' '),topicCategories(card,topics).map(t=>[t.label,t.id,t.subcategory].join(' ')).join(' ')].join(' '));}
function cardMatches(c,filter,topics,state,now,opts={}){
 if(c.examOnly&&!opts.includeExam)return false;
 const ts=topicCategories(c,topics);
 if(filter.category==='practice'&&c.type!=='case')return false;
 // Scope, category and selected topic must describe the same topic.
 if(!ts.some(t=>topicMatchesScope(t,filter.scope)&&(filter.category==='practice'||topicMatchesCategory(t,filter.category))&&(!filter.topic||t.id===filter.topic)))return false;
 if(filter.type&&c.type!==filter.type)return false;
 if(filter.origin&&provenance(c)!==filter.origin)return false;
 if(filter.sourceDate&&!c.history?.some(h=>h.date===filter.sourceDate))return false;
 if(filter.state==='star'&&!state.bookmarks[c.id])return false;
 if(filter.state==='weak'&&!(state.cards[c.id]&&['again','hard'].includes(state.cards[c.id].lastGrade)))return false;
 if(filter.state&& !['star','weak'].includes(filter.state)&&status(state.cards[c.id],now)!==filter.state)return false;
 if(filter.q&&!searchText(c,topics).includes(norm(filter.q)))return false;
 return true;
}
function buildQueue(cards,state,now,includeNew=true){
 const due=[],newCards=[];for(const c of cards){if(c.examOnly)continue;const r=state.cards[c.id];if(!r)newCards.push(c);else if(r.dueAt<=now)due.push(c);}
 due.sort((a,b)=>state.cards[a.id].dueAt-state.cards[b.id].dueAt||priority(a)-priority(b)||a.id.localeCompare(b.id));
 newCards.sort((a,b)=>priority(a)-priority(b)||a.id.localeCompare(b.id));
 const learnedToday=Object.values(state.cards).filter(r=>dateKey(r.firstAt)===dateKey(now)).length;
 const allowance=state.settings.newLimit===0?Infinity:Math.max(0,state.settings.newLimit-learnedToday);
 return due.concat(includeNew?newCards.slice(0,allowance):[]);
}
/* Earliest future event that may make an empty Anki queue available.
   New-card allowance resets at local midnight (including DST changes). */
function nextAnkiTime(cards,state,now,allowNew=true){
 let next=Infinity,hasNew=false;
 for(const c of cards){if(c.examOnly)continue;const r=state.cards[c.id];if(r&&r.dueAt>now)next=Math.min(next,r.dueAt);else if(!r)hasNew=true;}
 if(allowNew&&hasNew&&state.settings.newLimit>0){
   const learnedToday=Object.values(state.cards).filter(r=>dateKey(r.firstAt)===dateKey(now)).length;
   if(learnedToday>=state.settings.newLimit){const midnight=new Date(now);midnight.setHours(24,0,0,0);next=Math.min(next,midnight.getTime());}
 }
 return Number.isFinite(next)?next:null;
}
/* Random study passes use their own per-tab session state. Explicitly rated or
   skipped cards are consumed once; adding a newly eligible card never
   reshuffles the remaining queue. Nothing here changes the SRS or backup. */
function randomPass(cards,random=Math.random,firstId=null){
 const ids=[...new Set(cards.filter(c=>!c.examOnly).map(c=>c.id))];
 for(let i=ids.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
 if(firstId&&ids.includes(firstId)){ids.splice(ids.indexOf(firstId),1);ids.unshift(firstId);}
 return {order:ids,done:[]};
}
function restoreRandomPass(raw,cardMap){
 if(!isObj(raw)||!Array.isArray(raw.order)||!Array.isArray(raw.done)||raw.order.length>Object.keys(cardMap).length)return null;
 const all=new Set(raw.order),done=new Set(raw.done);
 if(all.size!==raw.order.length||done.size!==raw.done.length||raw.order.some(id=>typeof id!=='string'||!own(cardMap,id)||cardMap[id].examOnly)||raw.done.some(id=>!all.has(id)))return null;
 return {order:raw.order.slice(),done:raw.done.slice()};
}
function extendRandomPass(pass,cards,random=Math.random){
 const known=new Set(pass.order),newCards=cards.filter(c=>!c.examOnly&&!known.has(c.id));
 return newCards.length?{order:pass.order.concat(randomPass(newCards,random).order),done:pass.done.slice()}:pass;
}
function randomRemaining(pass,cards){
 const eligible=makeIndex(cards.filter(c=>!c.examOnly)),done=new Set(pass.done);
 return pass.order.filter(id=>!done.has(id)&&own(eligible,id)).map(id=>eligible[id]);
}
function consumeRandom(pass,id){
 return pass.order.includes(id)&&!pass.done.includes(id)?{order:pass.order.slice(),done:pass.done.concat(id)}:pass;
}
function stats(cards,state,now){
 const s={new:0,due:0,learning:0,scheduled:0,reviewed:0,ratingsToday:0,weak:0,mastered:0,total:0};
 for(const c of cards){if(c.examOnly)continue;s.total++;let r=state.cards[c.id];s[status(r,now)]++;if(r){s.reviewed++;s.ratingsToday+=r.history.filter(v=>dateKey(v.at)===dateKey(now)).length;if(['again','hard'].includes(r.lastGrade))s.weak++;if(r.level>=3)s.mastered++;}}
 return s;
}
function validateState(raw,cardMap,examMap){
 if(!isObj(raw)||raw.version!==VERSION||!isObj(raw.cards)||!isObj(raw.settings)||!isObj(raw.drafts)||!isObj(raw.examDrafts)||!isObj(raw.bookmarks)||!Array.isArray(raw.results))throw new Error('Soubor nemá správný formát ANI-ADP.');
 const out=fresh(), unknown={cards:0,exams:0};
 if(raw.generation!==undefined&&raw.generation!==null&&(typeof raw.generation!=='string'||!/^[a-z0-9-]{1,100}$/.test(raw.generation)))throw new Error('Neplatná generace zálohy.');
 out.generation=raw.generation??null;
 const validCard=id=>validKey.test(id)&&own(cardMap,id)&&!cardMap[id].examOnly;
 const validExam=id=>validKey.test(id)&&own(examMap,id);
 if(![0,10,20,30,50].includes(raw.settings.newLimit))throw new Error('Neplatný denní limit.');
 out.settings.newLimit=raw.settings.newLimit;
 for(const [id,r] of Object.entries(raw.cards)){
   if(!validCard(id)){unknown.cards++;continue;}
   if(!isObj(r)||!Number.isInteger(r.level)||r.level< -1||r.level>=INTERVALS.length||!finiteTime(r.dueAt)||!finiteTime(r.firstAt)||!finiteTime(r.lastAt)||r.firstAt>r.lastAt||r.dueAt<r.lastAt||!GRADES.includes(r.lastGrade)||!Number.isSafeInteger(r.reviews)||r.reviews<1||!Array.isArray(r.history)||r.history.length<1||r.history.length>200||r.history.length>r.reviews||r.history.some(v=>!isObj(v)||!finiteTime(v.at)||!GRADES.includes(v.grade)||v.at<r.firstAt||v.at>r.lastAt)||r.history.some((v,i)=>i>0&&v.at<r.history[i-1].at)||r.history[r.history.length-1].at!==r.lastAt||r.history[r.history.length-1].grade!==r.lastGrade)throw new Error('Neplatný záznam karty '+id);
   out.cards[id]={level:r.level,dueAt:r.dueAt,firstAt:r.firstAt,lastAt:r.lastAt,lastGrade:r.lastGrade,reviews:r.reviews,history:r.history.map(v=>({at:v.at,grade:v.grade}))};
 }
 for(const [id,v] of Object.entries(raw.drafts)){if(!validCard(id)){unknown.cards++;continue;}if(typeof v!=='string'||v.length>30000)throw new Error('Neplatný koncept.');out.drafts[id]=v;}
 for(const [id,v] of Object.entries(raw.bookmarks)){if(!validCard(id)){unknown.cards++;continue;}if(v!==true)throw new Error('Neplatná záložka.');out.bookmarks[id]=true;}
 for(const [id,d] of Object.entries(raw.examDrafts)){
   if(!validExam(id)){unknown.exams++;continue;}
   if(!isObj(d)||!finiteTime(d.startedAt)||!isObj(d.answers)||!isObj(d.scores)||typeof d.submitted!=='boolean')throw new Error('Neplatný rozpracovaný test.');
   const list=examMap[id].sections.flatMap(sec=>sec.items),per=dict();list.forEach(it=>per[it.cardId]=it.points);const answers=dict(),scores=dict();
   for(const [cid,v] of Object.entries(d.answers)){if(!own(per,cid)||typeof v!=='string'||v.length>30000)throw new Error('Neplatná odpověď.');answers[cid]=v;}
   for(const [cid,v] of Object.entries(d.scores)){if(!d.submitted||!own(per,cid)||!Number.isInteger(v)||v<0||v>per[cid])throw new Error('Neplatné body.');scores[cid]=v;}
   out.examDrafts[id]={startedAt:d.startedAt,submitted:d.submitted,answers,scores};
 }
 if(raw.results.length>10000)throw new Error('Příliš mnoho záznamů simulací.');
 for(const r of raw.results){if(!isObj(r)||!validExam(r.examId)){unknown.exams++;continue;}if(!finiteTime(r.at)||!Number.isInteger(r.points)||r.points<0||r.points>60||!isObj(r.sections)||SECTIONS.some(k=>!Number.isInteger(r.sections[k])||r.sections[k]<0||r.sections[k]>WEIGHTS[k])||SECTIONS.reduce((n,k)=>n+r.sections[k],0)!==r.points)throw new Error('Neplatný výsledek simulace.');const sections=dict();SECTIONS.forEach(k=>sections[k]=r.sections[k]);out.results.push({examId:r.examId,at:r.at,points:r.points,sections});}
 return {state:out,unknown};
}
function examScore(exam,scores){let sections=dict(),points=0,complete=true;for(const sec of exam.sections){let total=0;for(const it of sec.items){let score=scores[it.cardId];if(!Number.isInteger(score)||score<0||score>it.points){complete=false;continue;}total+=score;}sections[sec.id]=total;points+=total;}return {sections,points,complete,passed:points>=30};}
function validateData(data){
 let errors=[],topics=dict(),cards=dict(),exams=dict();
 if(!isObj(data)||!Array.isArray(data.topics)||!Array.isArray(data.cards)||!Array.isArray(data.exams)){return ['Chybí pole topics/cards/exams.'];}
 for(const t of data.topics){
   if(!validKey.test(t.id)||own(topics,t.id))errors.push('Duplicitní/neplatné téma '+t.id);else topics[t.id]=t;
   if(!own(CATEGORIES,t.category)||!['core','additional','archive'].includes(t.scope)||!String(t.label??'').trim()||!String(t.subcategory??'').trim()||!Array.isArray(t.concepts)||!t.concepts.length||!t.source||!String(t.source.title??'').trim()||!/^https:\/\//.test(t.source.url??''))errors.push('Neúplné téma '+t.id);
 }
 for(const c of data.cards){
   if(!validKey.test(c.id)||own(cards,c.id))errors.push('Duplicitní/neplatná karta '+c.id);else cards[c.id]=c;
   if(!Array.isArray(c.topicIds)||!c.topicIds.length||c.topicIds.some(t=>!own(topics,t))||!own(TYPES,c.type)||!own(ORIGINS,c.origin)||!own(PRIORITIES,c.priority)||!['prompt','short','long'].every(k=>typeof c[k]==='string'&&c[k].trim().length>0)||!Array.isArray(c.sourceRefs)||!c.sourceRefs.length||c.sourceRefs.some(r=>!r.title||!/^https:\/\//.test(r.url??''))||!Number.isInteger(c.points)||c.points<=0||!Array.isArray(c.rubric)||c.rubric.some(r=>!Number.isInteger(r.points)||r.points<=0||!r.criterion)||c.rubric.reduce((sum,r)=>sum+r.points,0)!==c.points||!Array.isArray(c.concepts)||!Array.isArray(c.history))errors.push('Neúplná karta '+c.id);
 }
 if(data.exams.length!==6)errors.push('Očekáváno 6 cvičných písemných variant.');
 for(const e of data.exams){
   if(!validKey.test(e.id)||own(exams,e.id))errors.push('Duplicitní/neplatná zkouška '+e.id);else exams[e.id]=e;
   if(!Array.isArray(e.sections)||e.sections.length!==4||e.sections.map(s=>s.id).join(',')!==SECTIONS.join(',')){errors.push('Chybné sekce '+e.id);continue;}
   let seen=new Set(),points=0;
   for(const sec of e.sections){let sum=0;for(const it of sec.items??[]){const c=cards[it.cardId];if(!c||seen.has(it.cardId)||!c.examOnly||!Number.isInteger(it.points)||it.points!==c?.points)errors.push('Chybná položka '+e.id+'/'+it.cardId);seen.add(it.cardId);sum+=it.points||0;}if(sum!==WEIGHTS[sec.id])errors.push('Chybný počet bodů '+e.id+'/'+sec.id);points+=sum;}if(points!==60)errors.push('Zkouška nemá 60 bodů '+e.id);
 }
 return errors;
}

/* Three-way reconciliation uses the last persisted snapshot, not event delivery
   order. Disjoint fields merge. Same-field concurrent edits are never silently
   overwritten. A deliberate reset or replacement changes generation. */
function sameValue(a,b){
 if(a===b)return true;
 if(Array.isArray(a)||Array.isArray(b)){return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>sameValue(v,b[i]));}
 if(isObj(a)&&isObj(b)){const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>own(b,k)&&sameValue(a[k],b[k]));}
 return false;
}
function mergeProgress(base,local,remote){
 const conflicts=[];
 if((base.generation??null)!==(remote.generation??null)){
   return sameValue(base,local)?{state:remote,conflicts}:{state:null,conflicts:['reset/import v jiném panelu']};
 }
 function field(b,l,r,path){
   if(sameValue(l,r))return l;
   if(sameValue(l,b))return r;
   if(sameValue(r,b))return l;
   conflicts.push(path);return l;
 }
 function map(b,l,r,path,resolve=field){
   const out=dict();for(const k of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)])){
      const v=resolve(b[k],l[k],r[k],path+'/'+k);if(v!==undefined)out[k]=v;
   }return out;
 }
 function examDraft(b,l,r,path){
   if(sameValue(l,r)||sameValue(l,b)||sameValue(r,b))return field(b,l,r,path);
   if(!isObj(b)||!isObj(l)||!isObj(r)||l.startedAt!==b.startedAt||r.startedAt!==b.startedAt||l.submitted!==b.submitted||r.submitted!==b.submitted)return field(b,l,r,path);
   return {startedAt:b.startedAt,submitted:b.submitted,answers:map(b.answers,l.answers,r.answers,path+'/odpovědi'),scores:map(b.scores,l.scores,r.scores,path+'/body')};
 }
 function results(b,l,r){
   if(sameValue(l,r)||sameValue(l,b)||sameValue(r,b))return field(b,l,r,'výsledky');
   const starts=(seq,prefix)=>seq.length>=prefix.length&&prefix.every((v,i)=>sameValue(v,seq[i]));
   if(!starts(l,b)||!starts(r,b)){conflicts.push('výsledky');return l;}
   const out=b.concat(r.slice(b.length));
   for(const v of l.slice(b.length)){if(!r.slice(b.length).some(x=>sameValue(v,x)))out.push(v);}
   if(out.length>10000){conflicts.push('výsledky: dosažen limit');return l;}
   return out;
 }
 const merged={version:VERSION,generation:base.generation??null,cards:map(base.cards,local.cards,remote.cards,'karty'),drafts:map(base.drafts,local.drafts,remote.drafts,'koncepty'),examDrafts:map(base.examDrafts,local.examDrafts,remote.examDrafts,'zkoušky',examDraft),results:results(base.results,local.results,remote.results),bookmarks:map(base.bookmarks,local.bookmarks,remote.bookmarks,'záložky'),settings:{newLimit:field(base.settings.newLimit,local.settings.newLimit,remote.settings.newLimit,'denní limit')}};
 return {state:conflicts.length?null:merged,conflicts};
}
function modeMatches(c,mode,stateFilter,mixedTopic=false){return mode==='cases'?c.type==='case':mode==='practice'&&!mixedTopic&&!['weak','star'].includes(stateFilter)?c.type!=='case':true;}

/* The historical ledger describes skills, not verbatim identical questions.
   Count one independent written variant once, never a reconstructed training PDF,
   orally reported question, missing fragment or duplicate cross-reference.
   The 4 Jan 2022 report contains TWO distinct variants (F and an unnamed one).
   The scale below is an author/AI heuristic, NOT a calibrated probability. */
function writtenEvidence(data){
 const sources=makeIndex(data.sources||[]);
 return (data.audit||[]).flatMap(a=>{
   const s=sources[a.sourceId];
   if(!s||!['historical-report','partial-scan','historical-scan','current-student-report'].includes(s.kind)||!['covered','related'].includes(a.status))return [];
   const variant=s.id==='wiki-2022-01-04'?String(a.task).split('.')[0]:s.variant||'';
   if(s.id==='wiki-2022-01-04'&&!['F','?'].includes(variant))return [];
   // A dated scan and its report are not two independent observations.
   const key=s.date+(variant?'/'+variant:'');
   return [{...a,key,date:s.date,variant,fresh:s.kind==='current-student-report'}];
 });
}
function rankStudyCards(data){
 const topics=makeIndex(data.topics),evidence=writtenEvidence(data);
 return data.cards.filter(c=>!c.examOnly).map(c=>{
   const ts=topicCategories(c,topics).filter(t=>t.category!=='practice'),ids=new Set(ts.map(t=>t.id));
   const themed=evidence.filter(a=>a.topicIds.some(tid=>ids.has(tid)));
   const mapped=evidence.filter(a=>a.status==='covered'&&a.cardIds.includes(c.id)&&a.topicIds.some(tid=>ids.has(tid)));
   const unique=rows=>[...new Set(rows.map(a=>a.key))].sort().reverse();
   const occurrences=unique(mapped),themeOccurrences=unique(themed);
   const current=ts.some(t=>t.scope==='core'),isCase=c.type==='case';
   const sameFreshBlock=mapped.some(a=>a.fresh&&(String(a.task).startsWith('4.')===isCase));
   const freshTheme=themed.some(a=>a.fresh);
   const recent=mapped.some(a=>a.date>='2025-01-01'),n=occurrences.length;
   let score;
   if(!current){
     // Intro/functional/Clean Code are current Courses lectures outside Materials.
     // API and data architecture are older optional course PDFs, not current blocks.
     score=ts.some(t=>['ex-oop-design','ex-functional-programming','ex-clean-code'].includes(t.id))?(n?4:3):1;
   }else if(sameFreshBlock)score=n>1?10:9;
   else if(freshTheme)score=n>1?9:8;
   else if(n)score=Math.min(9,6+(n>=3?2:n>=2?1:0)+(recent?1:0));
   else if(themeOccurrences.length)score=themeOccurrences.length>=2?7:6;
   else score=['theory','diagram','case'].includes(c.type)?5:4;
   return {id:c.id,score,occurrences,themeOccurrences,count:n};
 }).sort((a,b)=>b.score-a.score||b.count-a.count||b.themeOccurrences.length-a.themeOccurrences.length||a.id.localeCompare(b.id));
}
function makeIndex(arr){let out=dict();for(const item of arr)out[item.id]=item;return out;}
return {KEY,VERSION,DAY,MIN,INTERVALS,GRADES,CATEGORIES,SUBCATS,TYPES,ORIGINS,PROVENANCES,provenance,provenanceDescription,PRIORITIES,SECTIONS,WEIGHTS,dateKey,fresh,schedule,ratePreview,status,norm,priority,topicCategories,CATEGORY_SLICES,categoryGroups,categoryLabel,topicMatchesCategory,topicMatchesScope,searchText,cardMatches,writtenEvidence,rankStudyCards,buildQueue,nextAnkiTime,randomPass,restoreRandomPass,extendRandomPass,randomRemaining,consumeRandom,stats,validateState,examScore,validateData,makeIndex,sameValue,mergeProgress,modeMatches};
});
