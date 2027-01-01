/* ANI-ADP static study app. No network calls or automatic semantic scoring. */
'use strict';
(function(){
const M=window.ADPModel, data=window.ADP_DATA, view=document.getElementById('view'),live=document.getElementById('live'),warn=document.getElementById('storage-warning');
if(!M||!data){view.textContent='Nepodařilo se načíst studijní data. Zkus obnovit stránku.';return;}
const validation=M.validateData(data);
if(validation.length){view.innerHTML='<section class="box"><h1>Chyba studijních dat</h1><p>Údaje nebyly po načtení konzistentní. Obnov stránku nebo nahlas problém v repozitáři.</p></section>';console.error(validation);return;}
const topics=M.makeIndex(data.topics),cards=M.makeIndex(data.cards),exams=M.makeIndex(data.exams),sources=M.makeIndex(data.sources||[]);
const activeCards=data.cards.filter(c=>!c.examOnly);
const filterOpen={practice:false,cases:false,bank:false},progressOpen={groups:false,days:false,results:false,settings:false};
const studyModes={practice:'anki',cases:'anki'},randomPasses={practice:null,cases:null},mixedSelections={practice:false,cases:false},STUDY_SESSION_KEY='ani-adp:study-session:v1';
let state=M.fresh(),baseState=M.fresh(),persistedRaw=null,conflictMessage='',pendingWrite=false,pendingForce=false,writing=false,storageBlocked=false,originalRaw=null,saveFailed=false,route='practice',routeId='',lastHash='',currentId=null,revealed=false,skipSet=new Set(),bankShown=35,showAllAudit=false,printKey=false;
let emptyRefreshTimer=null,emptyRefreshAt=null;
const defaults={scope:'core',category:'',topic:'',origin:'',sourceDate:'',state:'',q:''};
const filters={practice:{...defaults},cases:{...defaults,scope:'all'},bank:{...defaults,scope:'all'}};
const gradeLabels={again:'Znovu',hard:'Těžké',good:'Dobré',easy:'Snadné'};
const stateLabels={new:'Nová',due:'K opakování',learning:'V učení',scheduled:'Naplánovaná'};
const filterStateLabels={new:'Nové',due:'K opakování',learning:'V učení',scheduled:'Naplánované',weak:'Slabá místa',star:'Záložky'};
const categoryLabels=M.CATEGORIES,scopeLabels={core:'Courses / Materials (zkouškové učivo)',additional:'Courses / přednášky mimo Materials',all:'Celý bank (Materials + přednášky)',archive:'Archivní učivo mimo aktuální rozsah'};
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const txt=x=>esc(x);
const safeUrl=url=>{try{const u=new URL(String(url));return u.protocol==='https:'?esc(u.href):'#';}catch{return '#';}};
const el=id=>document.getElementById(id);
const time=()=>Date.now();
const formatDate=n=>new Intl.DateTimeFormat('cs-CZ',{dateStyle:'medium',timeStyle:'short'}).format(new Date(n));
const prose=s=>'<div class="prose">'+txt(s)+'</div>';
const diagram=s=>s&&String(s).trim()?'<pre class="diagram" aria-label="Diagram nebo ukázka"><code>'+txt(s)+'</code></pre>':'';
const labelTopic=id=>topics[id]?.label||id;
const topicList=c=>c.topicIds.map(labelTopic).join(' · ');
const cardStatus=c=>M.status(state.cards[c.id],time());
const btn=(label,action,options={})=>'<button type="button" class="btn'+(options.primary?' primary':'')+(options.danger?' danger':'')+(options.className?' '+esc(options.className):'')+'" data-action="'+esc(action)+'"'+(options.id?' data-id="'+esc(options.id)+'"':'')+(options.grade?' data-grade="'+esc(options.grade)+'"':'')+(options.disabled?' disabled':'')+(options.pressed!==undefined?' aria-pressed="'+String(options.pressed)+'"':'')+'>'+txt(label)+'</button>';
const pdfLink=id=>'<a class="btn" href="./pdf/ani-adp-'+esc(id)+'.pdf" target="_blank" rel="noopener" download>A4 PDF</a>';
const link=(label,url)=>'<a href="'+safeUrl(url)+'" target="_blank" rel="noopener noreferrer">'+txt(label)+' ↗</a>';
const intro=(title,lead='')=>'<div class="intro"><h1>'+txt(title)+'</h1>'+(lead?'<p class="lead">'+txt(lead)+'</p>':'')+'</div>';
const tag=(s,cl='')=>'<span class="pill '+esc(cl)+'">'+txt(s)+'</span>';
function announce(text){live.textContent=text;}
const copyState=s=>JSON.parse(JSON.stringify(s));
function newGeneration(){return time().toString(36)+'-'+Math.random().toString(36).slice(2,14);}
function textActive(){const a=document.activeElement;return !!a&&(['INPUT','TEXTAREA'].includes(a.tagName)||a.isContentEditable);}
function warning(){
 let s='';
 if(storageBlocked)s='Uložená data nelze bezpečně načíst. Původní soubor jsme nepřepsali. Exportuj původní data nebo importuj platnou zálohu; obnovu můžeš potvrdit v části Můj pokrok.';
 else if(conflictMessage)s=conflictMessage+' Změny v tomto panelu nejsou přepsány ani uloženy přes novější data. V části Můj pokrok stáhni zálohu před obnovením stránky; pokračuj pouze v jednom panelu.';
 else if(saveFailed)s='Prohlížeč právě neumožňuje uložit změny. Pokrok zůstává v této otevřené stránce; před zavřením si stáhni zálohu.';
 warn.textContent=s;
}
function readLocal(){
 try{originalRaw=localStorage.getItem(M.KEY);persistedRaw=originalRaw;if(originalRaw!==null){state=M.validateState(JSON.parse(originalRaw),cards,exams).state;}baseState=copyState(state);}
 catch(e){if(originalRaw!==null)storageBlocked=true;else saveFailed=true;console.warn('Uložený pokrok nebyl načten.',e);}
 warning();
}
readLocal();
function saveStudySession(){
 try{sessionStorage.setItem(STUDY_SESSION_KEY,JSON.stringify({modes:studyModes,filters:{practice:filters.practice,cases:filters.cases},passes:randomPasses,mixed:mixedSelections}));}catch{/* Study session is optional; durable progress uses its existing storage. */}
}
function readStudySession(){
 try{
   const saved=JSON.parse(sessionStorage.getItem(STUDY_SESSION_KEY)||'null');
   if(!saved||typeof saved!=='object')return;
   const categories=['',...Object.keys(M.CATEGORIES),...Object.entries(M.CATEGORY_SLICES).flatMap(([g,items])=>items.map(x=>g+'/'+x[0]))];
   const valid={scope:Object.keys(scopeLabels),category:categories,topic:['',...Object.keys(topics)],origin:['',...Object.keys(M.PROVENANCES)],state:['',...Object.keys(filterStateLabels)]};
   for(const r of ['practice','cases']){
     if(['anki','random'].includes(saved.modes?.[r]))studyModes[r]=saved.modes[r];
     const f=saved.filters?.[r];if(!f||typeof f!=='object')continue;
     for(const k of Object.keys(defaults)){
       const v=f[k];if(typeof v!=='string')continue;
       if(k==='q'){filters[r].q=v.slice(0,200);continue;}
       if(k==='sourceDate'){if(!v||/^\d{4}-\d{2}-\d{2}$/.test(v))filters[r][k]=v;continue;}
       if(valid[k]?.includes(v))filters[r][k]=v;
     }
     mixedSelections[r]=r==='practice'&&!!filters[r].topic&&saved.mixed?.[r]===true;
     randomPasses[r]=M.restoreRandomPass(saved.passes?.[r],cards);
   }
 }catch{/* Corrupt UI sessions do not affect saved study records. */}
}
readStudySession();
function resetStudySelection(r){randomPasses[r]=null;currentId=null;revealed=false;skipSet.clear();saveStudySession();}
function randomMode(){return studyModes[route]==='random';}
function focusStudy(id){const e=el(id);if(!e)return;e.focus?.({preventScroll:true});if(e.getBoundingClientRect&&e.getBoundingClientRect().bottom>window.innerHeight)e.scrollIntoView?.({block:'nearest'});}
function parseStored(raw){return raw===null?M.fresh():M.validateState(JSON.parse(raw),cards,exams).state;}
function commitSave(force=false){
 if(storageBlocked&&!force){warning();return false;}
 try{
   const stored=localStorage.getItem(M.KEY);
   let merged=false;
   if(!force&&stored!==persistedRaw){
      let remote;
      try{remote=parseStored(stored);}catch{conflictMessage='Jiný panel obsahuje neplatný formát pokroku.';warning();return false;}
      if(stored===null&&persistedRaw!==null&&!M.sameValue(baseState,state)){conflictMessage='Jiný panel mezitím odstranil pokrok.';warning();return false;}
      const result=M.mergeProgress(baseState,state,remote);
      if(result.conflicts.length){conflictMessage='Souběžná úprava v jiném panelu: '+result.conflicts.slice(0,3).join(', ')+'.';warning();return false;}
      state=M.validateState(result.state,cards,exams).state;merged=true;
   }
   const raw=JSON.stringify(state);
   localStorage.setItem(M.KEY,raw);persistedRaw=raw;baseState=copyState(state);
   storageBlocked=false;conflictMessage='';saveFailed=false;originalRaw=null;warning();
   if(merged){announce('Slučeny různé změny z více panelů.');if(!textActive())render();}
   return true;
 }catch(e){saveFailed=true;warning();return false;}
}
function flushWrites(){
 if(writing||!pendingWrite)return;
 writing=true;
 let ran=false;
 navigator.locks.request(M.KEY,()=>{
   ran=true;const force=pendingForce;pendingWrite=false;pendingForce=false;commitSave(force);
 }).catch(()=>{
   // Older browsers / unavailable lock service: still compare the stored snapshot.
   // No retry after an already executed write.
   if(!ran){const force=pendingForce;pendingWrite=false;pendingForce=false;commitSave(force);}
 }).finally(()=>{writing=false;if(pendingWrite)flushWrites();});
}
function save(force=false){
 if(storageBlocked&&!force){warning();return false;}
 if(navigator.locks&&typeof navigator.locks.request==='function'){pendingWrite=true;pendingForce=pendingForce||force;flushWrites();return true;}
 return commitSave(force);
}
function adoptExternal(raw){
 const remote=parseStored(raw);state=remote;persistedRaw=raw;baseState=copyState(remote);storageBlocked=false;saveFailed=false;conflictMessage='';originalRaw=null;
}
window.addEventListener('beforeunload',event=>{if((pendingWrite||writing||storageBlocked||saveFailed||conflictMessage)&&!M.sameValue(state,baseState)){event.preventDefault();event.returnValue='';}});

function opt(value,label,selected){return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+txt(label)+'</option>';}
function select(name,label,options,selected,wide=false){
 return '<label class="field'+(wide?' wide':'')+'">'+txt(label)+'<select data-filter="'+esc(name)+'" aria-label="'+esc(label)+'">'+options.map(x=>opt(x[0],x[1],selected)).join('')+'</select></label>';
}
function selectCategory(groups,selected){
 return '<label class="field wide">Kategorie<select data-filter="category" aria-label="Kategorie">'+opt('','Všechny kategorie',selected)+groups.map(g=>'<optgroup label="'+esc(g.label)+'">'+g.options.map(x=>opt(x[0],x[1],selected)).join('')+'</optgroup>').join('')+'</select></label>';
}
function matchingBase(mode){
 return activeCards.filter(c=>M.modeMatches(c,mode,filters[mode]?.state,!!mixedSelections[mode]));
}
function getFilter(mode){return filters[mode];}
function filterSummary(mode){
 const f=getFilter(mode),defaultScope=mode==='practice'?'core':'all';
 const active=Object.entries(f).filter(([k,v])=>v&&(k!=='scope'||v!==defaultScope)).length;
 const scopeShort={core:'Courses / Materials',additional:'Přednášky mimo Materials',all:'Celý bank',archive:'Archiv'};
 const originShort={discord:'Discord – rekonstrukce','wiki-task':'FIT Wiki – adaptace','wiki-theme':'FIT Wiki – téma',materials:'AI / Materials',lecture:'AI / přednášky'};
 const parts=[];
 if(f.state)parts.push(filterStateLabels[f.state]);
 if(f.topic)parts.push(labelTopic(f.topic));else if(f.category)parts.push(M.categoryLabel(f.category));
 if(f.scope!==defaultScope||!parts.length)parts.push(scopeShort[f.scope]||'Vše');
 if(f.origin)parts.push(originShort[f.origin]||f.origin);
 if(f.sourceDate)parts.push(f.sourceDate);
 if(f.q)parts.push('Hledat: '+f.q);
 if(mixedSelections[mode])parts.push('teorie + praxe');
 return 'Filtry'+(active?' ('+active+')':'')+' <span class="filter-choice">'+txt(parts.join(' · '))+'</span>';
}
function focusControl(selector){
 const e=view.querySelector(selector);e?.focus?.({preventScroll:true});
}
function match(mode){const f=getFilter(mode);return matchingBase(mode).filter(c=>M.cardMatches(c,f,topics,state,time()));}
function nextAnkiAvailability(mode,list){
 const f=getFilter(mode);if(['learning','scheduled'].includes(f.state))return null;
 const potential=f.state==='due'?matchingBase(mode).filter(c=>state.cards[c.id]&&M.cardMatches(c,{...f,state:''},topics,state,time())):list;
 return M.nextAnkiTime(potential.filter(c=>!skipSet.has(c.id)),state,time(),f.state!=='due');
}
function clearEmptyRefresh(){if(emptyRefreshTimer!==null)clearTimeout(emptyRefreshTimer);emptyRefreshTimer=null;emptyRefreshAt=null;}
function planEmptyRefresh(at){
 if(at===null)return;
 emptyRefreshAt=at;
 emptyRefreshTimer=setTimeout(()=>{emptyRefreshTimer=null;wakeEmptyStudy();},Math.min(2147483000,Math.max(50,at-time()+30)));
}
function wakeEmptyStudy(force=false){
 if(!['practice','cases'].includes(route)||randomMode()||currentId||document.visibilityState==='hidden'||textActive())return;
 if(force||emptyRefreshAt!==null&&time()>=emptyRefreshAt){render();return;}
 if(emptyRefreshAt!==null)planEmptyRefresh(emptyRefreshAt);
}
document.addEventListener?.('visibilitychange',()=>{if(document.visibilityState!=='hidden')wakeEmptyStudy(true);});
window.addEventListener('focus',()=>wakeEmptyStudy(true));
view.addEventListener('focusout',()=>{if(emptyRefreshAt!==null&&time()>=emptyRefreshAt)setTimeout(()=>wakeEmptyStudy(),0);});
function studyMetadata(c){
 const linked=M.topicCategories(c,topics);
 const unique=values=>[...new Set(values.filter(Boolean))].join(' · ');
 const categories=linked.map(t=>{
   const slice=M.CATEGORY_SLICES[t.category]?.find(([id])=>M.topicMatchesCategory(t,t.category+'/'+id));
   return [categoryLabels[t.category],slice?.[1]].filter(Boolean).join(' / ');
 });
 if(c.type==='case')categories.unshift(categoryLabels.practice);
 const fields=[
   ['Kategorie',unique(categories)],
   ['Původ otázky',M.PROVENANCES[M.provenance(c)]],
   ['Téma / vzor',unique(linked.map(t=>t.label))],
   ['Termín v historii',unique((c.history||[]).map(h=>h.date))],
   ['Stav',stateLabels[cardStatus(c)]]
 ];
 return '<dl class="study-meta">'+fields.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+esc(value||'—')+'</dd></div>').join('')+'</dl>';
}
function renderSearch(f){return '<label class="field wide">Hledat<input data-filter="q" type="search" value="'+esc(f.q)+'" placeholder="Např. Visitor, DIP, DDS…" autocomplete="off" maxlength="200"></label>';}
function renderFilters(mode){
 const f=getFilter(mode),base=matchingBase(mode),scoped=base.filter(c=>c.topicIds.some(id=>M.topicMatchesScope(topics[id],f.scope))),tids=new Set(scoped.flatMap(c=>c.topicIds));
 const eligible=data.topics.filter(t=>tids.has(t.id)&&M.topicMatchesScope(t,f.scope));
 const groups=M.categoryGroups(eligible,scoped.some(c=>c.type==='case'));
 const caseTids=new Set(scoped.filter(c=>c.type==='case').flatMap(c=>c.topicIds));
 const ts=eligible.filter(t=>f.category==='practice'?caseTids.has(t.id):M.topicMatchesCategory(t,f.category)).sort((a,b)=>a.label.localeCompare(b.label,'cs'));
 const dates=[...new Set(base.flatMap(c=>(c.history||[]).map(h=>h.date)).filter(Boolean))].sort().reverse();
 const scopes=Object.entries(scopeLabels).filter(([id])=>id!=='archive'||data.topics.some(t=>t.scope==='archive'));
 return '<div class="filters">'+select('scope','Rozsah učiva',scopes,f.scope,true)+selectCategory(groups,f.category)+select('topic','Téma / vzor',[['','Vše'],...ts.map(t=>[t.id,t.label])],f.topic,true)+
 select('origin','Původ otázky',[['','Vše'],...Object.entries(M.PROVENANCES)],f.origin,true)+select('sourceDate','Termín v historii',[['','Vše'],...dates.map(x=>[x,x])],f.sourceDate)+select('state','Stav',[['','Vše'],...Object.entries(filterStateLabels)],f.state)+
 (mode==='bank'?'':renderSearch(f))+'<div class="row">'+btn('Vyčistit filtry','clear-filter')+'</div>'+
 '<details class="filterspan filter-explanation"><summary>Co znamená rozsah a původ?</summary><div class="fine"><p><strong>Rozsah:</strong> hlavní učivo je Courses / Materials. Přednášky mimo Materials: Intro 2026, funkcionální vzory a Clean Code 2025 jsou v aktuální výuce; API 2025 a datové architektury 2024 jsou starší doplňky mimo aktuální bloky. Externí zdroje (např. Refactoring.Guru) pouze vysvětlují učivo.</p><p><strong>Původ:</strong> všechny otázky mají nové formulace a klíče od AI. Rozlišujeme rekonstrukci konkrétního typu otázky z Discordu, adaptaci staršího zadání FIT Wiki / snímku, novou otázku podle historického tématu a vlastní otázky z Materials nebo přednášek. Podrobnost a zdroje jsou u každé odpovědi.</p></div></details></div>';
}
function sourceList(c){
 const key=M.provenance(c);
 return '<p class="fine"><strong>'+txt(M.PROVENANCES[key])+'</strong><br>'+txt(M.provenanceDescription(c))+'</p>'+
 (c.sourceRefs?.length?'<ul class="src">'+c.sourceRefs.map(s=>'<li>'+link(s.title,s.url)+'</li>').join('')+'</ul>':'');
}
function rubric(c){return '<ul class="rubric">'+c.rubric.map(r=>'<li><b>'+r.points+' b.</b> '+txt(r.criterion)+'</li>').join('')+'</ul>'+(c.type==='case'?'<p class="fine">Jiné technicky správné řešení lze uznat, pokud splňuje stejné požadavky a obhajuje své kompromisy. Hodnoť splnění kritérií, ne shodu názvu vzoru.</p>':'');}
function historyBlock(c){
 if(!c.history?.length)return '';
 return '<details><summary>Doložení tématu / dovednosti ('+c.history.length+')</summary><ul class="src">'+c.history.map(h=>'<li>'+txt([h.date,h.variant?'varianta '+h.variant:null,h.task?'úloha '+h.task:null,h.note].filter(Boolean).join(' · '))+'</li>').join('')+'</ul><p class="fine">Studentské záznamy mohou potvrdit jen téma nebo část zadání. Samy o sobě nedokládají původ této formulace; přesný text zkoušky nepřebíráme.</p></details>';
}
function answer(c,opts={}){
 return '<div class="answer">'+(opts.practice?'<p class="answer-topic">'+txt(topicList(c))+'</p>':'')+'<h3'+(opts.practice?' id="study-answer" tabindex="-1"':'')+'>Krátká odpověď</h3>'+prose(c.short)+
 '<details class="detail"'+(opts.expanded?' open':'')+'><summary>Podrobná odpověď a případný diagram</summary>'+prose(c.long)+diagram(c.diagram)+(c.examNotes?'<details><summary>Další podrobnosti ke zkoušce</summary>'+prose(c.examNotes)+'</details>':'')+'</details>'+
 '<details'+(opts.rubricOpen?' open':'')+'><summary>Tréninková kritéria ('+c.points+' b.)</summary>'+rubric(c)+'</details>'+
 (opts.showSources===false?'':'<details class="source-panel"><summary>Původ otázky a zdroje</summary>'+sourceList(c)+historyBlock(c)+'</details>')+'</div>';
}
function currentQueue(list){
 if(!randomMode())return M.buildQueue(list.filter(c=>!skipSet.has(c.id)),state,time());
 let pass=randomPasses[route]||M.randomPass(list);
 pass=M.extendRandomPass(pass,list);
 if(pass!==randomPasses[route]){randomPasses[route]=pass;saveStudySession();}
 return M.randomRemaining(pass,list);
}
function practiceStats(list,queue){
 if(randomMode()){
   const done=randomPasses[route]?.done.length||0,total=done+queue.length;
   return '<div class="study-status random-status"><div><strong>'+done+' / '+total+'</strong> prošlých (i přeskočené) · '+queue.length+' zbývá</div>'+btn('Nová náhodná série','random-restart',{className:'quiet'})+'<progress max="'+Math.max(1,total)+'" value="'+done+'" aria-label="Průchod náhodnou sérií"></progress></div>';
 }
 const due=queue.filter(c=>!!state.cards[c.id]).length,newCount=queue.length-due;
 return '<div class="study-status"><div>Dnes k procvičení: <strong>'+newCount+'</strong> nových · <strong>'+due+'</strong> k opakování · '+list.length+' ve výběru</div></div>';
}
function renderPractice(){
 const isCases=route==='cases',f=getFilter(route),list=match(route),queue=currentQueue(list);
 if(!currentId||!queue.some(c=>c.id===currentId)){currentId=queue[0]?.id||null;revealed=false;}
 const c=currentId?cards[currentId]:null,random=randomMode();
 let html=intro(isCases?'Praktické úlohy':'Procvičování');
 html+='<section class="study-controls"><div class="mode-group" role="group" aria-label="Režim učení">'+btn('Anki – intervalové opakování','study-mode',{id:'anki',pressed:!random})+btn('Všechny otázky náhodně','study-mode',{id:'random',pressed:random})+'</div>'+
 '<div class="study-tools"><details class="study-filters" data-filter-panel'+(filterOpen[route]?' open':'')+'><summary>'+filterSummary(route)+'</summary>'+renderFilters(route)+'</details></div>'+practiceStats(list,queue)+
 '<p class="mode-hint">'+(random?'Každá otázka jednou, bez denního limitu. Hodnocení se ukládá i pro Anki.':'Termín dalšího opakování určí tvoje hodnocení automaticky.')+'</p></section>';
 if(!c){
   const completed=random&&!!randomPasses[route]?.done.length,nextAt=random?null:nextAnkiAvailability(route,list),hasQuestions=list.length>0||nextAt!==null;
   const title=completed?'Náhodná série dokončena':hasQuestions?'Pro tuto chvíli hotovo':'Žádné otázky v tomto výběru';
   const message=completed?'Pro další průchod spusť novou sérii.':nextAt!==null?'Další karta: '+formatDate(nextAt)+'.':hasQuestions?(skipSet.size?'Přeskočené karty můžeš vrátit.':'Vybrané karty nejsou nyní splatné. Náhodný režim je zpřístupní hned.'):'Změň filtry.';
   html+='<section class="box empty"><h2>'+txt(title)+'</h2><p>'+txt(message)+'</p>'+
   '<div class="actions">'+(!random&&skipSet.size?btn('Vrátit přeskočené','anki-unskip'): '')+(!hasQuestions?btn('Vyčistit filtry','clear-filter',{id:'empty'}):'')+btn('Můj pokrok','go-progress')+'</div></section>';view.innerHTML=html;if(nextAt!==null)planEmptyRefresh(nextAt);return;
 }
 const r=state.cards[c.id];
 html+='<article class="qcard"><header class="qhead"><div class="q-meta"><span>'+c.points+' b. cvičně</span>'+btn(state.bookmarks[c.id]?'★ Uloženo':'☆ Záložka','bookmark',{id:c.id,pressed:!!state.bookmarks[c.id],className:'stars'})+'</div><h2 id="study-question" tabindex="-1">'+txt(c.prompt)+'</h2></header>'+studyMetadata(c)+'<div class="body">'+diagram(c.questionDiagram)+
 '<label class="field"><span>Moje odpověď&nbsp;<span class="optional">(volitelně)</span></span><textarea id="practice-draft" class="textdraft" data-card-draft="'+esc(c.id)+'" maxlength="30000" placeholder="Zapiš vlastní odpověď…">'+txt(state.drafts[c.id]||'')+'</textarea></label>';
 if(!revealed)html+='<div class="study-actions">'+btn('Přeskočit','skip-card')+btn('Zobrazit odpověď','show-answer',{primary:true})+'</div><p class="key-hint">Mezerník: zobrazit odpověď</p>';
 else html+=answer(c,{expanded:false,rubricOpen:false,practice:true})+'<section class="rating"><h3 id="study-rating" tabindex="-1">Jak dobře jsem odpověděl/a?</h3><div class="grades">'+M.GRADES.map((g,i)=>'<button type="button" class="grade" data-action="rate" data-grade="'+g+'"><b>'+gradeLabels[g]+'</b><small>'+M.ratePreview(r,g,time())+' · '+(i+1)+'</small></button>').join('')+'</div><div class="study-actions rating-footer"><span class="key-hint">Klávesy 1–4</span>'+btn('Přeskočit bez hodnocení','skip-card',{className:'quiet'})+'</div></section>';
 html+='</div></article>';
 view.innerHTML=html;
}

function renderPriority(){
 const ranked=M.rankStudyCards(data);
 const dates=items=>items.map(key=>{const [date,v]=key.split('/');return date+(v==='?'?' · varianta bez označení':v?' · '+v:'');}).join('; ')||'žádná doložená varianta';
 let html=intro('Nejvyšší priorita',ranked.length+' otázek · odhad AI (1–10)');
 html+='<section class="box ranked-box"><details class="rank-help"><summary>Jak je pořadí určeno?</summary><p class="fine">Výskyt počítá samostatné doložené písemné varianty s podobnou dovedností; menším písmem širší téma. Bez AI cvičení, rekonstrukcí, ústních a duplicitních záznamů. Odhad 1–10 zohledňuje 16. 12. 2026, opakování a Materials; nejde o statistickou pravděpodobnost. Kliknutím otevřeš otázku.</p></details><table class="rank-table"><colgroup><col class="rank-position"><col><col class="rank-count"><col class="rank-score"></colgroup><thead><tr><th scope="col">#</th><th scope="col">Otázka</th><th scope="col">Výskyt</th><th scope="col">AI 1–10</th></tr></thead><tbody>';
 ranked.forEach((r,i)=>{
   const c=cards[r.id],note='Podobná zadání: '+dates(r.occurrences)+'. Širší téma: '+dates(r.themeOccurrences)+'.';
   html+='<tr><td class="rank-index">'+(i+1)+'</td><td><button type="button" class="rank-question" data-action="open-card" data-id="'+esc(c.id)+'">'+txt(c.prompt)+'</button></td><td class="rank-occurrence" title="'+esc(note)+'"><span aria-label="'+esc(note)+'">'+r.count+'×</span>'+(r.themeOccurrences.length!==r.count?'<small>téma '+r.themeOccurrences.length+'×</small>':'')+'</td><td class="rank-score-cell"><strong>'+r.score+'/10</strong></td></tr>';
 });
 html+='</tbody></table></section>';view.innerHTML=html;
}
function renderBank(){
 const f=filters.bank,matched=match('bank').sort((a,b)=>M.priority(a)-M.priority(b)||a.id.localeCompare(b.id));
 let html=intro('Přehled a zdroje');
 html+='<section class="box bank-controls">'+renderSearch(f)+'<details class="study-filters" data-filter-panel'+(filterOpen.bank?' open':'')+'><summary>'+filterSummary('bank')+'</summary>'+renderFilters('bank')+'</details><div class="strip"><strong>'+matched.length+' / '+activeCards.length+'</strong> otázek</div>';
 for(const c of matched.slice(0,bankShown)){html+='<details class="bankitem"><summary><span class="bank-prompt">'+txt(c.prompt)+'</span><small class="bank-topic">'+txt(topicList(c))+' · '+c.points+' b.</small></summary>'+diagram(c.questionDiagram)+answer(c,{expanded:false})+'<div class="row">'+btn('Procvičit tuto otázku','open-card',{id:c.id,primary:true})+btn(state.bookmarks[c.id]?'★ Uloženo':'☆ Záložka','bookmark',{id:c.id,pressed:!!state.bookmarks[c.id],className:'stars'})+'</div></details>';}
 if(matched.length>bankShown)html+=btn('Zobrazit dalších '+Math.min(35,matched.length-bankShown),'bank-more');if(!matched.length)html+='<p class="muted">Žádná otázka neodpovídá filtrům.</p>'+btn('Vyčistit filtry','clear-filter',{id:'empty'});html+='</section>';
 html+='<section class="box"><h2>Zdroje</h2><p class="source-links">'+link('Courses / Materials','https://courses.fit.cvut.cz/NI-ADP/materials/index.html')+' · '+link('Podmínky zkoušky','https://courses.fit.cvut.cz/NI-ADP/exam/index.html')+' · '+link('Hodnocení','https://courses.fit.cvut.cz/NI-ADP/classification/index.html')+' · '+link('Refactoring.Guru','https://refactoring.guru/design-patterns/catalog')+'</p><details><summary>Metodika a úplnost pokrytí</summary><p class="fine">Courses export 26. 11. 2026. Hlavní podklad: Materials. Doplňkové přednášky v přiložených Courses PDF mimo Materials jsou rozlišeny ve filtrech. Studentské zprávy dokládají témata, nikoli doslovná zadání. Externí zdroje jen vysvětlují učivo; některé Courses a FIT Wiki stránky vyžadují přihlášení.</p><p><a href="./docs/coverage.md" target="_blank" rel="noopener">Matice pokrytí</a> · <a href="./docs/history.md" target="_blank" rel="noopener">Historické podklady</a></p></details>';
 if(data.audit?.length){
 const counts={};for(const a of data.audit)counts[a.status]=(counts[a.status]||0)+1;
 const statuses={covered:'Pokryto',duplicate:'Doložený opakovaný výskyt',archival:'Archivní / mimo hlavní rozsah',incomplete:'Neúplný zdroj',oral:'Doložené ústní téma',related:'Dochované téma / související procvičení',pending:'Čeká na ověření'};
 html+='<details><summary>Audit '+data.audit.length+' položek historických podkladů</summary><p class="fine">'+Object.entries(counts).map(([k,v])=>txt(statuses[k]||k)+': '+v).join(' · ')+'</p><div class="table-scroll"><table class="progress-table"><thead><tr><th>Zdroj / část</th><th>Stav</th><th>Téma a zpracování</th></tr></thead><tbody>';
 for(const a of (showAllAudit?data.audit:data.audit.slice(0,45))){const s=sources[a.sourceId],c=(a.cardIds||[]).find(id=>cards[id]&&!cards[id].examOnly);html+='<tr><td>'+(s?.url?link(s.title,s.url):txt(s?.title||a.sourceId))+'<br>'+txt(a.task)+'</td><td>'+txt(statuses[a.status]||a.status)+'</td><td>'+txt(a.note||'')+'<br>'+txt((a.topicIds||[]).map(labelTopic).join(', '))+(c?'<br>'+btn('Procvičit','open-card',{id:c}):'')+'</td></tr>';}
 html+='</tbody></table></div>'+(data.audit.length>45&&!showAllAudit?btn('Zobrazit celý audit','audit-more'):'')+'</details>';
 }
 html+='</section>';
 view.innerHTML=html;
}
function renderProgress(){
 const all=activeCards,s=M.stats(all,state,time());
 const activity=Object.values(state.cards).flatMap(r=>r.history).sort((a,b)=>b.at-a.at),days=new Map();for(const a of activity){const day=M.dateKey(a.at),v=days.get(day)||{total:0,again:0,hard:0,good:0,easy:0};v.total++;v[a.grade]++;days.set(day,v);}
 const panel=(name,title,force=false)=>'<details class="box progress-panel" data-progress-panel="'+esc(name)+'"'+(progressOpen[name]||force?' open':'')+'><summary>'+txt(title)+'</summary>';
 let html=intro('Můj pokrok','Uloženo v tomto prohlížeči.');
 html+='<section class="box progress-main"><div class="spread"><div><div class="progress-number">'+s.reviewed+' / '+s.total+'</div><span class="fine">Ohodnocené karty · '+s.ratingsToday+' hodnocení dnes</span></div>'+btn('Procvičovat','go-practice',{primary:true})+'</div><progress max="'+Math.max(1,s.total)+'" value="'+s.reviewed+'" aria-label="Ohodnocené karty"></progress><div class="progress-metrics">'+[['K opakování',s.due],['Nové',s.new],['V učení',s.learning],['Naplánované',s.scheduled]].map(([label,num])=>'<div><strong>'+num+'</strong><span>'+label+'</span></div>').join('')+'</div><div class="row">'+btn('Slabá místa ('+s.weak+')','weak-practice')+btn('Studovat záložky ('+Object.keys(state.bookmarks).length+')','star-practice')+'</div></section>';
 html+=panel('groups','Pokrok podle témat');for(const [k,l] of Object.entries(categoryLabels)){const subset=all.filter(c=>k==='practice'?c.type==='case':c.type!=='case'&&c.topicIds.some(id=>topics[id]?.category===k));if(!subset.length)continue;const v=M.stats(subset,state,time());html+='<div class="topic-progress"><div><strong>'+txt(l)+'</strong><div class="fine">'+v.due+' k opakování · '+v.weak+' slabých</div></div><progress max="'+v.total+'" value="'+v.reviewed+'" aria-label="'+esc(l)+'"></progress><span class="fine">'+v.reviewed+'/'+v.total+'</span></div>';}
 html+='<details><summary>Jednotlivá témata</summary>';for(const t of data.topics.filter(t=>t.scope!=='archive')){const v=M.stats(all.filter(c=>c.topicIds.includes(t.id)),state,time());if(!v.total)continue;html+='<div class="topic-progress"><div><strong>'+txt(t.label)+'</strong><div class="fine">'+v.due+' k opakování · '+v.weak+' slabých</div></div><progress max="'+v.total+'" value="'+v.reviewed+'" aria-label="'+esc(t.label)+'"></progress>'+btn(v.reviewed+'/'+v.total,'study-topic',{id:t.id})+'</div>';}html+='</details><p class="fine">'+s.mastered+' karet má interval alespoň 14 dní. Tematické skupiny se mohou překrývat; celkový pokrok je bez duplicit.</p></details>';
 html+=panel('days','Hodnocení po dnech');if(!days.size)html+='<p class="muted fine">Zatím bez hodnocení.</p>';else{html+='<div class="table-scroll"><table class="progress-table"><thead><tr><th>Den</th><th class="num">Celkem</th><th class="num">Znovu</th><th class="num">Těžké</th><th class="num">Dobré</th><th class="num">Snadné</th></tr></thead><tbody>';for(const [d,v] of [...days.entries()].slice(0,90))html+='<tr><td>'+txt(d)+'</td>'+['total','again','hard','good','easy'].map(g=>'<td class="num">'+v[g]+'</td>').join('')+'</tr>';html+='</tbody></table></div>';}html+='</details>';
 html+=panel('results','Výsledky písemných zkoušek ('+state.results.length+')');if(!state.results.length)html+='<p class="muted fine">Zatím žádná dokončená simulace.</p>';else{html+='<div class="table-scroll"><table class="progress-table"><thead><tr><th>Varianta a datum</th><th class="num">Principy /9</th><th class="num">Vzory /13</th><th class="num">Arch. /18</th><th class="num">Praxe /20</th><th class="num">Celkem /60</th></tr></thead><tbody>';for(const r of state.results.slice().sort((a,b)=>b.at-a.at))html+='<tr><td>'+txt(exams[r.examId]?.title||r.examId)+'<br><span class="fine">'+txt(formatDate(r.at))+'</span></td>'+M.SECTIONS.map(k=>'<td class="num">'+r.sections[k]+'</td>').join('')+'<td class="num"><strong class="exam-result'+(r.points<30?' fail':'')+'">'+r.points+'</strong></td></tr>';html+='</tbody></table></div>';}html+='<p class="fine">Výsledky zkoušek jsou oddělené od Anki.</p></details>';
 html+=panel('settings','Nastavení a záloha',!!(storageBlocked||saveFailed||conflictMessage))+'<label class="field smallinput">Nových karet za den (Anki)<select id="new-limit" aria-label="Denní limit nových karet">'+[10,20,30,50,0].map(n=>opt(n,n===0?'Bez limitu':n,n===state.settings.newLimit?String(n):null)).join('')+'</select></label><div class="actions">'+btn('Exportovat pokrok (.json)','export',{primary:true})+btn('Importovat zálohu','pick-import')+btn('Vymazat pouze ANI-ADP','reset',{danger:true})+(storageBlocked?btn('Stáhnout původní data','export-original'):'')+'<input id="import-file" class="hidden" type="file" accept=".json,application/json"></div><details><summary>Jak fungují intervaly a uložení?</summary><p class="fine">Intervaly ve stylu Anki (ne FSRS): 1/3/7/14/30/60 dní, Znovu 10 min, Těžké u nové karty 30 min. Náhodná série je samostatná relace panelu bez denního limitu. Pokrok, hodnocení i koncepty zůstávají v prohlížeči; JSON záloha přenáší pokrok mezi zařízeními. Import nahradí aktuální pokrok. Mazání se netýká SWE, KOP ani NUR.</p></details></details>';
 view.innerHTML=html;el('new-limit').value=String(state.settings.newLimit);
}

function examOpen(id){if(!exams[id])return;location.hash='exam/'+id;}
function getExamDraft(id){return state.examDrafts[id];}
function startExam(id){if(!exams[id])return;if(!state.examDrafts[id]){state.examDrafts[id]={startedAt:time(),submitted:false,answers:Object.create(null),scores:Object.create(null)};save();}examOpen(id);render();}
function renderExam(){
 let html='';
 if(!routeId||!exams[routeId]){
 html+=intro('Písemné zkoušky','6 variant · 60 b. · minimum 30 b.');
 html+='<details class="exam-help"><summary>Formát a podmínky zkoušky</summary><p class="fine"><strong>Oficiálně:</strong> 1–2 otázky k principům, 1–3 ke vzorům, 1–2 k architekturám, 1–2 praktické. Tréninkové rozložení 9 + 13 + 18 + 20 vychází ze dvou prosincových hlášení 2026, ne z univerzálního předpisu. Čas a pomůcky v dostupném popisu nejsou určeny; 30/60 je hranice zkoušky, nikoli celý předmět.</p><p class="fine">A/B jsou AI rekonstrukce podle reportů, C–F nová cvičení. Zadání a PDF neobsahují klíč. V simulaci se řešení otevře až po odevzdání.</p></details><div class="grid2 exam-list">';
 for(const e of data.exams){const d=state.examDrafts[e.id],runs=state.results.filter(r=>r.examId===e.id);html+='<article class="tile exam-tile"><div class="spread"><h2>'+txt(e.title)+'</h2><span class="fine">'+(e.origin==='reconstructed'?'Rekonstrukce':'AI varianta')+'</span></div><div class="exam-state">'+(d?d.submitted?'Odevzdáno · hodnocení':'Rozpracováno':runs.length?'Pokusů: '+runs.length:'Připraveno')+'</div><div class="actions">'+btn(d?'Pokračovat':'Začít','exam-open',{id:e.id,primary:true})+btn('Zobrazit zadání','print-exam',{id:e.id})+pdfLink(e.id)+(runs.length?btn('Tisk klíče','print-key',{id:e.id}):'')+'</div></article>';}
 html+='</div>';view.innerHTML=html;return;}
 const e=exams[routeId],d=getExamDraft(routeId);
 html+=intro(e.title,(e.origin==='reconstructed'?'Rekonstrukce':'AI varianta')+' · 60 b. · minimum 30 b.');
 html+='<section class="exam-run-head"><div class="actions">'+btn('Všechny varianty','exam-back')+btn('Zobrazit zadání','print-exam',{id:e.id})+pdfLink(e.id)+'</div>';
 if(!d){html+='<div class="spread"><p class="fine">Zadání lze vypracovat i na papíře.</p>'+btn('Začít','exam-open',{id:e.id,primary:true})+'</div></section>';view.innerHTML=html;return;}
 html+='<p class="fine">'+(d.submitted?'Odevzdáno. Přiděl body podle klíče.':'Rozpracováno · koncept se ukládá automaticky.')+' · '+txt(formatDate(d.startedAt))+'</p></section>';
 let itemNo=0;
 for(const sec of e.sections){const total=sec.items.reduce((s,it)=>s+it.points,0);html+='<section class="box examblock"><h2 class="exam-section-badge"><span>'+txt(M.CATEGORIES[sec.id])+'</span><span>'+total+' b.</span></h2>';
 for(const item of sec.items){const c=cards[item.cardId];itemNo++;html+='<article class="exam-question"><div class="spread"><h3>Úloha '+itemNo+'</h3>'+tag(item.points+' b.')+'</div>'+prose(c.prompt)+diagram(c.questionDiagram);
 const draftAnswer=d.answers[c.id]||'';
 if(!d.submitted){html+='<label class="field">Moje odpověď (volitelně)<textarea data-exam-answer="'+esc(c.id)+'" maxlength="30000" placeholder="Odpověz zde nebo na papír…">'+txt(draftAnswer)+'</textarea></label>';}
 else{html+=(draftAnswer?'<details><summary>Moje odpověď</summary>'+prose(draftAnswer)+'</details>':'')+answer(c,{expanded:false,rubricOpen:true,showSources:true})+'<label class="field score">Přidělené body (0–'+item.points+')<input type="number" min="0" max="'+item.points+'" step="1" value="'+(d.scores[c.id]??'')+'" placeholder="0–'+item.points+'" data-exam-score="'+esc(c.id)+'" inputmode="numeric" aria-label="Přidělené body za úlohu '+itemNo+'"></label>';}
 html+='</article>';}
 html+='</section>';}
 if(!d.submitted){html+='<section class="box"><h2>Odevzdání</h2><p>Odevzdáním uzamkneš koncept a otevřeš klíč.</p><div class="actions">'+btn('Odevzdat a zobrazit klíč','exam-submit',{id:e.id,primary:true})+btn('Zahodit tento koncept','exam-reset',{id:e.id,danger:true})+'</div></section>';}
 else{const score=M.examScore(e,d.scores);html+='<section class="exam-score"><div class="spread"><span id="score-summary" class="scoreval">'+score.points+' / 60 '+(score.complete?(score.passed?'· hranice zkoušky dosažena':'· pod hranicí zkoušky'):'· doplň body všech úloh')+'</span><div class="row">'+btn('Tisk klíče','print-key',{id:e.id})+btn('Uložit výsledek','exam-finish',{id:e.id,primary:true,disabled:!score.complete})+'</div></div><p class="fine">Vyplň všechny body, včetně nul.</p></section>';}
 view.innerHTML=html;
}
function printPage(){
 const e=exams[routeId];if(!e){view.innerHTML='<section class="box"><h2>Varianta nebyla nalezena.</h2>'+btn('Všechny varianty','exam-back')+'</section>';return;}
 const allowed=state.examDrafts[e.id]?.submitted||state.results.some(r=>r.examId===e.id);
 if(printKey&&!allowed){view.innerHTML='<section class="box"><h2>Klíč se zpřístupní po odevzdání.</h2>'+btn('Otevřít zkoušku','exam-open',{id:e.id})+'</section>';return;}
 let html='<div class="print-toolbar no-print"><div class="actions">'+btn('Tisk / uložit jako PDF','do-print',{primary:true})+btn('Zpět k variantě','exam-return',{id:e.id})+btn('Všechny varianty','exam-back')+'</div><p class="fine">V dialogu tisku zvol A4. '+(printKey?'Tiskne se pouze klíč.':'Tiskne se pouze zadání bez řešení a nápověd.')+'</p></div><article class="print-sheet"><div class="paper-head">ANI-ADP · CVIČNÝ '+(printKey?'KLÍČ':'TEST')+' · FIT ČVUT · ZS 2026/27</div><h1>'+txt(e.title)+(printKey?' – klíč':' – písemná zkouška')+'</h1><p class="paper-note">'+(e.origin==='reconstructed'?'Tréninková rekonstrukce podle studentského záznamu.':'Původní cvičná varianta.')+' Bodování je tréninkové. Oficiální minimální počet bodů zkoušky: 30/60.</p><div class="paper-meta"><strong>Maximum 60 bodů</strong><strong>Minimum 30 bodů</strong><span>Jméno: ____________________</span><span>Datum: ____________</span></div>';
 let n=0;
 for(const sec of e.sections){html+='<section class="print-section"><h2>'+txt(categoryLabels[sec.id])+' · '+sec.items.reduce((v,i)=>v+i.points,0)+' b.</h2>';
 for(const it of sec.items){const c=cards[it.cardId];n++;html+='<div class="print-question"><h3>Úloha '+n+' · '+it.points+' b.</h3>'+prose(c.prompt)+diagram(c.questionDiagram)+(printKey?'<h3>Krátká odpověď</h3>'+prose(c.short)+'<h3>Podrobné řešení</h3>'+prose(c.long)+diagram(c.diagram)+'<h3>Kritéria</h3>'+rubric(c):'<div class="print-lines'+(sec.id==='practice'?' big':'')+'"></div>')+'</div>';}
 html+='</section>';}
 html+='</article>';view.innerHTML=html;
}
function readHash(){
 const raw=(location.hash||'#practice').slice(1),[name,id]=raw.split('/');const allowed=['practice','cases','priority','exam','bank','progress','print','print-key'];
 let next=allowed.includes(name)?name:'practice';if(next!==route||id!==routeId){currentId=null;revealed=false;skipSet.clear();bankShown=35;showAllAudit=false;}
 route=next;routeId=id||'';printKey=next==='print-key';lastHash=location.hash;
}
function syncNav(){const active=route==='print'||route==='print-key'?'exam':route;document.querySelectorAll('nav a[data-view]').forEach(a=>{if(a.dataset.view===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
function render(){
 clearEmptyRefresh();syncNav();warning();if(route==='practice'||route==='cases')renderPractice();else if(route==='priority')renderPriority();else if(route==='bank')renderBank();else if(route==='progress')renderProgress();else if(route==='exam')renderExam();else printPage();
}
function navigate(hash){if(location.hash!=='#'+hash){location.hash=hash;}clearTimeout(searchTimer);readHash();render();window.scrollTo(0,0);}
function selectRandomStudy(mode,filter,firstId=null,mixedTopic=false){
 Object.assign(filters[mode],defaults,{scope:'all',...filter});studyModes[mode]='random';filterOpen[mode]=false;mixedSelections[mode]=mode==='practice'&&mixedTopic;
 resetStudySelection(mode);
 randomPasses[mode]=M.randomPass(match(mode),Math.random,firstId);saveStudySession();
 if(route!==mode)navigate(mode);
 currentId=firstId;revealed=false;render();window.scrollTo(0,0);
}
function targetTopic(id,mode){if(!topics[id])return;mode=mode||(topics[id].category==='practice'?'cases':'practice');selectRandomStudy(mode,{topic:id},null,mode==='practice');}
function targetCard(id){const c=cards[id];if(!c||c.examOnly)return;selectRandomStudy(c.type==='case'?'cases':'practice',{topic:c.topicIds[0]},id);}
function choosePractice(filter){selectRandomStudy('practice',filter);}
function updateScore(c,value){const d=state.examDrafts[routeId];if(!d?.submitted)return;const item=exams[routeId].sections.flatMap(s=>s.items).find(i=>i.cardId===c);if(!item)return;if(value.trim()==='')delete d.scores[c];else{const n=Number(value);if(!Number.isInteger(n)||n<0||n>item.points){delete d.scores[c];}else d.scores[c]=n;}save();
 const score=M.examScore(exams[routeId],d.scores),out=el('score-summary');if(out)out.textContent=score.points+' / 60 '+(score.complete?(score.passed?'· hranice zkoušky dosažena':'· pod hranicí zkoušky'):'· doplň body všech úloh');const button=view.querySelector('[data-action="exam-finish"]');if(button)button.disabled=!score.complete;
}
function download(text,name){const blob=new Blob([text],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
async function handleImport(file){
 if(!file)return;try{if(file.size>5000000)throw new Error('Záloha je příliš velká (limit 5 MB).');const raw=JSON.parse(await file.text()),checked=M.validateState(raw,cards,exams);const n=Object.keys(checked.state.cards).length,unknown=checked.unknown;
 if(!confirm('Import zálohy: '+n+' ohodnocených karet, '+checked.state.results.length+' dokončených simulací. Nahradit stávající pokrok?'+(unknown.cards||unknown.exams?'\nNěkteré záznamy již neodpovídají současnému obsahu a budou přeskočeny.':'')))return;
 state=checked.state;state.generation=newGeneration();storageBlocked=false;originalRaw=null;conflictMessage='';randomPasses.practice=randomPasses.cases=null;skipSet.clear();saveStudySession();save(true);render();announce('Záloha byla načtena.');
 }catch(e){alert('Import se nezdařil. Aktuální pokrok zůstal zachován. '+(e.message||''));}}

function finishRandomCard(id){if(randomMode()&&randomPasses[route]){randomPasses[route]=M.consumeRandom(randomPasses[route],id);saveStudySession();}}
function nextAfterSkip(c){if(c){if(randomMode())finishRandomCard(c.id);else skipSet.add(c.id);}currentId=null;revealed=false;render();focusStudy('study-question');announce('Přeskočeno bez změny pokroku.');}
function doRating(g){if(!revealed||!currentId||!cards[currentId]||!M.GRADES.includes(g))return;const c=cards[currentId];state.cards[c.id]=M.schedule(state.cards[c.id],g,time());delete state.drafts[c.id];finishRandomCard(c.id);currentId=null;revealed=false;save();render();focusStudy('study-question');announce('Hodnocení '+gradeLabels[g]+' uloženo.');}
function finishExam(id){const e=exams[id],d=state.examDrafts[id];if(!e||!d?.submitted)return;const s=M.examScore(e,d.scores);if(!s.complete){alert('Ohodnoť všechny úlohy včetně nul.');return;}state.results.push({examId:id,at:time(),points:s.points,sections:s.sections});delete state.examDrafts[id];progressOpen.results=true;save();navigate('progress');announce('Výsledek simulace uložen: '+s.points+' z 60.');}
function changeFilter(name,value){
 const f=filters[route];if(!f||!(name in f)||f[name]===value)return;
 f[name]=value;if(name==='scope'){f.category='';f.topic='';}
 else if(name==='category')f.topic='';
 if(route==='bank')bankShown=35;else{if(['scope','category','topic'].includes(name))mixedSelections[route]=false;resetStudySelection(route);}
}
view.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-action]');if(!b||b.disabled)return;
 const a=b.dataset.action,id=b.dataset.id;
 if(a==='clear-filter'){filterOpen[route]=id!=='empty';Object.assign(filters[route],defaults,{scope:route==='practice'?'core':'all'});if(route==='bank')bankShown=35;else{mixedSelections[route]=false;resetStudySelection(route);}render();if(id==='empty')focusControl(route==='bank'?'[data-filter="q"]':'#study-question');else focusControl('[data-filter-panel]>summary');}
 else if(a==='study-mode'&&['practice','cases'].includes(route)&&['anki','random'].includes(id)){if(studyModes[route]!==id){studyModes[route]=id;currentId=null;revealed=false;skipSet.clear();saveStudySession();render();focusControl('[data-action="study-mode"][data-id="'+id+'"]');}}
 else if(a==='random-restart'&&randomMode()){resetStudySelection(route);render();focusStudy('study-question');}
 else if(a==='anki-unskip'&&!randomMode()){skipSet.clear();currentId=null;revealed=false;render();focusStudy('study-question');}
 else if(a==='show-answer'){revealed=true;render();focusStudy('study-answer');announce('Odpověď odkryta. Ohodnoť vlastní výkon.');}
 else if(a==='skip-card')nextAfterSkip(cards[currentId]);
 else if(a==='rate')doRating(b.dataset.grade);
 else if(a==='bookmark'){if(!cards[id]||cards[id].examOnly)return;if(state.bookmarks[id])delete state.bookmarks[id];else state.bookmarks[id]=true;save();b.setAttribute('aria-pressed',String(!!state.bookmarks[id]));b.textContent=state.bookmarks[id]?'★ Uloženo':'☆ Záložka';announce(state.bookmarks[id]?'Přidáno do záložek.':'Odebráno ze záložek.');}
 else if(a==='go-progress')navigate('progress');
 else if(a==='go-practice')navigate('practice');
 else if(a==='study-topic')targetTopic(id);
 else if(a==='open-card')targetCard(id);
 else if(a==='weak-practice')choosePractice({state:'weak'});
 else if(a==='star-practice')choosePractice({state:'star'});
 else if(a==='bank-more'){bankShown+=35;render();}
 else if(a==='audit-more'){showAllAudit=true;const details=b.closest('details');render();[...view.querySelectorAll('details')].find(x=>x.querySelector('summary')?.textContent.startsWith('Audit '))?.setAttribute('open','');}
 else if(a==='exam-open')startExam(id);
 else if(a==='exam-back')navigate('exam');
 else if(a==='exam-return'){navigate('exam/'+id);}
 else if(a==='print-exam')navigate('print/'+id);
 else if(a==='print-key')navigate('print-key/'+id);
 else if(a==='do-print')window.print();
 else if(a==='exam-submit'){let d=state.examDrafts[id];if(!d||d.submitted)return;if(confirm('Odevzdat variantu? Textové odpovědi se uzamknou a zobrazí se správná řešení.')){d.submitted=true;save();render();announce('Odevzdáno. Nyní ohodnoť podle kritérií.');}}
 else if(a==='exam-reset'){if(state.examDrafts[id]&&confirm('Zahodit pouze koncept této varianty? Dřívější výsledky zůstanou.')){delete state.examDrafts[id];save();navigate('exam');}}
 else if(a==='exam-finish')finishExam(id);
 else if(a==='export')download(JSON.stringify(state,null,2),'ani-adp-pokrok-'+M.dateKey(time())+'.json');
 else if(a==='export-original'){if(originalRaw!==null)download(originalRaw,'ani-adp-puvodni-pokrok.json');}
 else if(a==='pick-import')el('import-file')?.click();
 else if(a==='reset'){if(confirm('Opravdu vymazat všechny karty, koncepty a výsledky ANI-ADP v tomto prohlížeči? Ostatní předměty zůstanou.')){state=M.fresh();state.generation=newGeneration();storageBlocked=false;originalRaw=null;conflictMessage='';randomPasses.practice=randomPasses.cases=null;skipSet.clear();saveStudySession();save(true);render();announce('Pokrok ANI-ADP byl vymazán.');}}
});
let searchTimer=null;
view.addEventListener('input',ev=>{
 const e=ev.target;
 if(e.dataset.cardDraft){state.drafts[e.dataset.cardDraft]=e.value;save();}
 else if(e.dataset.examAnswer){const d=state.examDrafts[routeId];if(d&&!d.submitted){d.answers[e.dataset.examAnswer]=e.value;save();}}
 else if(e.dataset.examScore){updateScore(e.dataset.examScore,e.value);e.setAttribute('aria-invalid',e.validity.valid?'false':'true');}
 else if(e.dataset.filter==='q'){
   clearTimeout(searchTimer);const currentRoute=route,search=e.value,position=e.selectionStart;
   searchTimer=setTimeout(()=>{if(route!==currentRoute)return;changeFilter('q',search);render();const f=view.querySelector('[data-filter="q"]');if(f&&document.activeElement?.tagName!=='TEXTAREA'){f.focus();try{f.setSelectionRange(position,position);}catch{}}},180);
 }
});
view.addEventListener('toggle',ev=>{if(ev.target.matches?.('[data-filter-panel]')&&Object.hasOwn(filterOpen,route))filterOpen[route]=ev.target.open;if(ev.target.dataset?.progressPanel&&Object.hasOwn(progressOpen,ev.target.dataset.progressPanel))progressOpen[ev.target.dataset.progressPanel]=ev.target.open;},true);
view.addEventListener('change',ev=>{
 const e=ev.target;
 if(e.dataset.filter&&e.dataset.filter!=='q'){const name=e.dataset.filter;changeFilter(name,e.value);render();focusControl('[data-filter="'+name+'"]');}
 else if(e.id==='new-limit'){state.settings.newLimit=Number(e.value);save();progressOpen.settings=true;render();focusControl('#new-limit');}
 else if(e.id==='import-file'){handleImport(e.files?.[0]);e.value='';}
});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||!['practice','cases'].includes(route)||!currentId||['INPUT','TEXTAREA','SELECT','BUTTON','A','SUMMARY'].includes(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return;
 if(e.code==='Space'&&!revealed){e.preventDefault();revealed=true;render();focusStudy('study-answer');}
 else if(revealed&&/^[1-4]$/.test(e.key)){e.preventDefault();doRating(M.GRADES[Number(e.key)-1]);}
});
document.querySelector('.skip')?.addEventListener('click',event=>{event.preventDefault();const main=document.getElementById('main');main?.focus();main?.scrollIntoView({block:'start'});});
window.addEventListener('hashchange',()=>{if(lastHash!==location.hash){clearTimeout(searchTimer);readHash();render();window.scrollTo(0,0);}});
window.addEventListener('storage',e=>{if(e.key!==M.KEY&&e.key!==null)return;if(writing||pendingWrite||textActive()||!M.sameValue(baseState,state)){announce('Pokrok se změnil v jiném panelu. Při dalším uložení zkontrolujeme rozdíly.');return;}try{adoptExternal(localStorage.getItem(M.KEY));render();}catch{conflictMessage='Změnu z jiného panelu nebylo možné bezpečně načíst.';warning();}});
readHash();render();
})();
