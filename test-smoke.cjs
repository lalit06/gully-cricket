const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const source=fs.readFileSync(require('path').join(__dirname,'index.html'),'utf8').match(/<script>\s*\/\/ ═[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
const nodes=new Map();function node(id=''){if(!nodes.has(id))nodes.set(id,{id,style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},value:'',textContent:'',innerHTML:'',addEventListener(){},appendChild(){},append(){},focus(){},querySelector(){return node('q')},querySelectorAll(){return []},replaceChildren(){},setAttribute(){},close(){},showModal(){},open:false});return nodes.get(id);}
const doc={getElementById:node,querySelectorAll:()=>[],querySelector:()=>node('q'),createElement:()=>node(Math.random()),addEventListener(){},body:node('body')};
const ls={getItem(k){return this[k]??null},setItem(k,v){this[k]=String(v)},removeItem(k){delete this[k]}};const ss=Object.create(ls);const nav={userAgent:'test',onLine:true};
const docs=new Map(), ctx={console,document:doc,navigator:nav,localStorage:ls,sessionStorage:ss,crypto:crypto.webcrypto,Date,Math,JSON,Map,Set,Promise,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},alert(){},confirm:()=>true,location:{},URL,Blob};
ctx.window=ctx;ctx.addEventListener=()=>{};ctx.matchMedia=()=>({matches:false});ctx.scrollTo=()=>{};
ctx.firebase={firestore:{FieldValue:{serverTimestamp:()=>Date.now()}}};
function ref(key){return {key,get:async()=>({exists:docs.has(key),data:()=>docs.get(key)}),onSnapshot:()=>()=>{}};}
ctx.mockDb={collection:c=>({doc:i=>ref(c+'/'+i)}),runTransaction:async fn=>{const ops=[];const t={get:r=>r.get(),set:(r,v)=>ops.push(()=>docs.set(r.key,v)),update:(r,v)=>ops.push(()=>docs.set(r.key,{...docs.get(r.key),...v})),delete:r=>ops.push(()=>docs.delete(r.key))};const val=await fn(t);ops.forEach(f=>f());return val;}};
ctx.docs=docs;
vm.createContext(ctx);vm.runInContext(source,ctx);
const run=s=>vm.runInContext(s,ctx);
(async()=>{
 run("cloudUser={uid:'test',role:'scorer',name:'Test'};db=mockDb;buildCanonicalStore=()=>{};buildPlayerInputs=()=>{};openOpenerModal=()=>{};renderOverTrack=()=>{};renderScorecard=()=>{};renderOverHistory=()=>{};renderResultScorecard=()=>{};renderPOTM=()=>{};showInningsCard=()=>{};el('setup-overs').value='1';el('setup-players').value='2';el('team1-name').value='A Team';el('team2-name').value='B Team';el('p1-1').value='A';el('p1-2').value='B';el('p2-1').value='C';el('p2-2').value='D';skipToss();setBowler('C');startLiveRoom();");
 const id=run('activeMatch.id');assert.equal(id.length,8);await run('flushQueue()');
 run('addRun(4);addRun(1);undoLast()');assert.equal(run('state.runs'),4);await run('flushQueue()');assert.equal(JSON.parse(docs.get('publicScores/'+id).payload).state.runs,4);
 run('for(let i=0;i<5;i++)addRun(0)');assert.equal(run('currentScreen'),'innings-screen');
 run("startInnings2();setBowler('A');addRun(6)");assert.equal(run('currentScreen'),'result-screen');await run('flushQueue()');assert.equal(docs.get('matches/'+id).status,'finished');assert.equal(run('pendingEntries().length'),0);
 run("resetGame();el('setup-overs').value='2';skipToss();setBowler(config.team2Players[0])");await run('flushQueue()');const id2=run('activeMatch.id');nav.onLine=false;run('addRun(1)');assert.equal(run('pendingEntries().length'),1);docs.get('matches/'+id2).revision++;nav.onLine=true;await run('flushQueue()');assert.equal(run('pendingEntries()[0][1].blocked'),true);assert.equal(JSON.parse(docs.get('matches/'+id2).draft).state.runs,0);
 // Fresh, synced match, with existing public viewer document.
 run("localStorage.removeItem(pendingKey(activeMatch.id));persistClear();resetGame();el('setup-players').value='2';el('p1-1').value='A';el('p1-2').value='B';el('p2-1').value='C';el('p2-2').value='D';skipToss();setBowler('C');startLiveRoom();addRun(1)");
 await run('flushQueue()');const takeId=run('activeMatch.id'),before=docs.get('matches/'+takeId),beforePub=docs.get('publicScores/'+takeId);
 assert.equal(run("fieldingBowler('C')"),'C');assert.equal(run("fieldingBowler('A')"),null);
 assert.equal(run("savedPlayers=['Alice']; savedTeams=[{id:'t',name:'T',players:['Bob']}]; rosterNames().includes('Alice')&&rosterNames().includes('Bob')"),true);
 run("persistClear();cloudUser={uid:'admin',role:'admin',name:'Admin'}");
 await run("resumeMatch('"+takeId+"','test')");
 assert.equal(docs.get('matches/'+takeId).scorerId,'admin');assert.equal(docs.get('matches/'+takeId).revision,before.revision+1);
 assert.equal(docs.get('matches/'+takeId).draft,before.draft);assert.equal(docs.get('publicScores/'+takeId).payload,beforePub.payload);
 assert.equal(run('state.runs'),1);assert.equal(run('isHost'),true);
 run("addRun(4)");await run('flushQueue()');assert.equal(JSON.parse(docs.get('matches/'+takeId).draft).state.runs,5);
 // Replay old owner with pre-transfer revision; transaction must reject.
 run("persistClear();cloudUser={uid:'test',role:'scorer',name:'Test'}");
 const stale={id:takeId,owner:'test',baseRev:before.revision,stamp:'STALE',status:'live',draft:before.draft,publicPayload:beforePub.payload};
 ctx.stale=stale;run("putLocal(pendingKey(stale.id),stale)");await run('flushQueue()');
 assert.equal(run("readLocal(pendingKey(stale.id)).blocked"),true);assert.equal(docs.get('matches/'+takeId).scorerId,'admin');
 assert.equal(JSON.parse(docs.get('matches/'+takeId).draft).state.runs,5);
 const st=run("statsFor([{innings1:{players:[{name:'A',runs:5,balls:2}],bowlerMap:{B:{name:'B',wickets:2,balls:6,runs:7}}}}])");assert.equal(st[0].runs,5);assert.equal(st[1].wickets,2);
 console.log('PASS — VM with mock DOM/Firestore: skip toss, score runs, undo, live payload, innings change, completed record, offline queue, revision conflict, saved roster, bowler membership, admin takeover, same public payload, stale scorer rejection and player aggregation.');
})().catch(e=>{console.error(e);process.exit(1)});
