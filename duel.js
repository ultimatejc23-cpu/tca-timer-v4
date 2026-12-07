/* TCA TIMER - 1V1 DUEL (v2.19). A live 1v1 between two friends: Firebase room + WebRTC video, the same scramble from a shared seed.
   PRACTICE ONLY: nothing here is ever sent to the leaderboard, quests or achievements. It needs internet; everything else stays offline.

   TURN SERVER (optional): live video works with free STUN for most phones. Phones on strict mobile networks need a TURN server.
   Two places to put its address (use ONE):
     1) in the app: ADMIN > TOOLS > 1V1 DUEL (TURN SERVER)  -> saved in Firebase (config/duel), no new app needed
     2) in this file: fill TURN_EXTRA just below, for example
        {urls:['turn:turn.example.com:3478','turns:turn.example.com:443?transport=tcp'],username:'user',credential:'pass'}
*/
(function(){'use strict';

var STUN=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
var TURN_EXTRA=[];   /* <-- put your TURN server here (see the note above) */
var HB_MS=12000,STALE_MS=34000,INV_MAX_MS=300000;

/* ====================================================================== PART 1: pure logic (no DOM, no network: tested in node) */
var L={};
L.eff=function(r){return !r?null:r.p===2?Infinity:(r.t||0)+(r.p===1?2000:0)};
/* -1 first is faster, 1 second is faster, 0 draw (also DNF vs DNF) */
L.cmp=function(a,b){var x=L.eff(a),y=L.eff(b);if(x===y)return 0;return x<y?-1:1};
L.pzFor=function(pzs,r){var best=0,pz='333',k;pzs=pzs||{};for(k in pzs){var n=parseInt(k,10);if(n<=r&&n>=best){best=n;pz=pzs[k]}}return pz};
/* res: array of {r,u,t,p}. uids: [uidA,uidB]. Returns rounds sorted, each with both results when known and the winner uid / 'draw' / null */
L.rounds=function(res,uids){
  var by={},i;for(i=0;i<res.length;i++){var x=res[i];if(!x||!x.u||!(x.r>=1))continue;(by[x.r]=by[x.r]||{})[x.u]=x}
  return Object.keys(by).map(Number).sort(function(a,b){return a-b}).map(function(r){
    var m=by[r],a=m[uids[0]]||null,b=m[uids[1]]||null,w=null;
    if(a&&b){var c=L.cmp(a,b);w=c===0?'draw':c<0?uids[0]:uids[1]}
    return{r:r,m:m,done:!!(a&&b),w:w}})};
L.curRound=function(rounds){var r=1,i;for(i=0;i<rounds.length;i++){if(rounds[i].r===r&&rounds[i].done)r++;else if(rounds[i].r>=r)break}return r};
L.score=function(rounds,uids){var s={},d=0,n=0;s[uids[0]]=0;s[uids[1]]=0;
  rounds.forEach(function(x){if(!x.done)return;n++;if(x.w==='draw')d++;else s[x.w]++});return{w:s,draws:d,rounds:n}};
/* personal list for one player, in round order */
L.mine=function(rounds,uid){return rounds.filter(function(x){return x.m[uid]}).map(function(x){return x.m[uid]})};
L.aoDefault=function(vals){var n=vals.length,trim=Math.ceil(n*0.05),dn=0,i;for(i=0;i<n;i++)if(vals[i]===Infinity)dn++;if(dn>trim)return Infinity;
  var a=vals.slice().sort(function(x,y){return x-y}),sum=0;for(i=trim;i<n-trim;i++)sum+=a[i];return sum/(n-2*trim)};
L.stats=function(list,aoFn){
  aoFn=aoFn||L.aoDefault;var e=list.map(L.eff),n=e.length,ok=e.filter(function(v){return v!==Infinity}),i,sum=0;
  for(i=0;i<ok.length;i++)sum+=ok[i];
  return{n:n,best:ok.length?Math.min.apply(null,ok):null,total:ok.length?sum:null,mean:ok.length?sum/ok.length:null,
    ao5:n>=5?aoFn(e.slice(n-5)):null,ao12:n>=12?aoFn(e.slice(n-12)):null,dnf:n-ok.length}};
L.sorted2=function(a,b){return a<b?[a,b]:[b,a]};
L.newSeed=function(){var s='',i,c='abcdefghijklmnopqrstuvwxyz0123456789';for(i=0;i<10;i++)s+=c.charAt(Math.floor(Math.random()*c.length));return s};
/* the scramble of one round: same seed + same round + same puzzle = the same text on both phones */
L.scramble=function(room,r,scrFn){var pz=L.pzFor(room.pzs,r);return{puz:pz,sc:scrFn(pz,room.seed+':'+r+':'+pz)}};

/* ---- the duel timer: same behaviour as the main timer (inspection, hold to ready, release to start, tap to stop). Pure: the clock is injected. ---- */
function TimerSM(c){this.c=c;this.s='idle';this.t0=0;this.hT=0;this.iT=0;this.lockT=0;this.deaf=false;this.sup=false;this.arm=false;this.pen=0;this.cue8=false;this.cue12=false}
TimerSM.prototype.press=function(){
  var c=this.c,n=c.now(),s=this.s;
  if(s==='run'){var ms=Math.round(n-this.t0),pen=this.pen;this.s='idle';this.lockT=n+600;this.sup=true;c.ch();c.done(ms,pen,false);return}
  this.sup=false;
  if(n<this.lockT){this.deaf=true;return}   /* an accidental 2nd tap right after a stop is ignored (like the main timer) */
  this.deaf=false;this.arm=false;
  if(!c.can())return;
  if(s==='idle'){if(c.insp()){this.arm=true;return}this.s='hold';this.hT=n;c.ch()}
  else if(s==='insp'){this.s='insphold';this.hT=n;c.ch()}};
TimerSM.prototype.release=function(){
  var n=this.c.now(),s=this.s;
  if(this.deaf){this.deaf=false;return}
  if(this.sup){this.sup=false;return}
  if(s==='idle'&&this.arm){this.arm=false;this.s='insp';this.iT=n;this.cue8=this.cue12=false;this.c.ch();return}
  if(s==='hold'){this.s='idle';this.c.ch();return}
  if(s==='ready'){this.go(0,n);return}
  if(s==='insphold'){this.s='insp';this.c.ch();return}
  if(s==='inspready'){var e=(n-this.iT)/1000;this.go(e<=15?0:e<=17?1:2,n)}};
TimerSM.prototype.go=function(pen,n){this.pen=pen;this.s='run';this.t0=n;this.c.ch();if(this.c.started)this.c.started(pen)};
TimerSM.prototype.tick=function(){
  var c=this.c,n=c.now(),s=this.s,e;
  if(s==='hold'&&n-this.hT>=c.hold()){this.s='ready';c.ch();if(c.buzz)c.buzz(15)}
  else if(s==='insphold'&&n-this.hT>=c.hold()){this.s='inspready';c.ch();if(c.buzz)c.buzz(15)}
  s=this.s;
  if(s==='insp'||s==='insphold'||s==='inspready'){
    e=(n-this.iT)/1000;
    if(e>=17){this.s='idle';this.arm=false;this.lockT=n+600;c.ch();c.done(0,2,true);return}
    if(e>=8&&!this.cue8){this.cue8=true;if(c.cue)c.cue(8)}
    if(e>=12&&!this.cue12){this.cue12=true;if(c.cue)c.cue(12)}}};
TimerSM.prototype.cancel=function(){
  var s=this.s;this.arm=false;
  if(s==='hold'||s==='ready'){this.s='idle';this.c.ch()}
  else if(s==='insphold'||s==='inspready'){this.s='insp';this.c.ch()}};
TimerSM.prototype.abort=function(){this.s='idle';this.arm=false;this.sup=false;this.deaf=false;this.c.ch()};
TimerSM.prototype.elapsed=function(){return this.s==='run'?this.c.now()-this.t0:0};
TimerSM.prototype.inspElapsed=function(){return(this.c.now()-this.iT)/1000};
TimerSM.prototype.busy=function(){return this.s!=='idle'||this.arm};


/* ====================================================================== PART 2: Firebase room (no DOM: tested in node with a fake Firestore)
   duels/{id}             the room: users[2] (sorted), a (host), n (names), st invite|live|ended|declined|cancelled, seed, pzs {fromRound:puzzle}
   duels/{id}/res/{r_uid} one result per player per round {r,u,t,p,z,f}   (p: 0 ok, 1 +2, 2 DNF; f: forced DNF by the opponent)
   duels/{id}/pl/{uid}    live state of one player {sid,hb,q,s,r,away,rq}
   duels/{id}/sig/{offer|answer}, duels/{id}/ice/*   WebRTC signalling
   duelInbox/{uid}        {inv:{id,from,fn,pz,ts}}: an invitation waiting for that player                                                  */
function rid(n){var s='',c='abcdefghijklmnopqrstuvwxyz0123456789',i;for(i=0;i<n;i++)s+=c.charAt(Math.floor(Math.random()*c.length));return s}
function tms(v){return v&&v.toMillis?v.toMillis():(typeof v==='number'?v:0)}

function Session(F,o){
  var self=this;this.F=F;this.S=F.S;this.db=F.db;this.id=o.id;this.me=o.me;this.opp=o.opp;this.myName=o.myName||'ME';this.oppName=o.oppName||'OPPONENT';
  this.host=!!o.host;this.scrFn=o.scrFn;this.now=o.now||function(){return Date.now()};
  this.room=null;this.snapRes={};this.pend={};this.res={};this.pl=null;this.seq=0;this.sid=rid(8);this.myPl=null;
  this.oppHb=null;this.oppSeenAt=0;this.oppSid='';this.oppQ=-1;this.oppSt={s:'idle',r:0,at:0};this.oppAway=false;this.oppRq=0;
  this.unsubs=[];this.hbT=0;this.closed=false;this.err='';this.dcSend=null;this.onChange=function(){};this.uids=L.sorted2(o.me,o.opp);
  this.rm=this.S.doc(this.db,'duels',this.id);this.plRef=this.S.doc(this.db,'duels',this.id,'pl',this.me);
  this.chT=0}
Session.prototype.changed=function(){var s=this;if(s.closed)return;if(s.chT)return;s.chT=setTimeout(function(){s.chT=0;if(!s.closed)s.onChange()},0)};
Session.prototype.fail=function(e){this.err=(e&&e.code)||String(e||'error');this.changed()};
Session.prototype.start=function(){
  var s=this,S=this.S,db=this.db;
  this.unsubs.push(S.onSnapshot(this.rm,function(d){
    s.room=d.exists()?d.data({serverTimestamps:'estimate'}):null;
    if(s.room&&s.room.users)s.uids=s.room.users;
    s.changed()},function(e){s.fail(e)}));
  this.unsubs.push(S.onSnapshot(S.collection(db,'duels',this.id,'res'),function(sn){
    var m={};sn.forEach(function(d){m[d.id]=d.data()});s.snapRes=m;s.merge();s.changed()},function(e){s.fail(e)}));
  this.unsubs.push(S.onSnapshot(S.collection(db,'duels',this.id,'pl'),function(sn){
    sn.forEach(function(d){if(d.id===s.me){s.myPl=d.data();return}s.gotOpp(d.data())});s.changed()},function(e){s.fail(e)}));
  this.writePl({s:'idle',r:1,away:false,joined:this.now()});
  this.hbT=setInterval(function(){if(!s.closed)s.writePl({})},HB_MS)};
/* results = what Firebase says + results heard first through the live data channel (kept until Firebase shows them) */
Session.prototype.merge=function(){var m={},k;for(k in this.snapRes)m[k]=this.snapRes[k];
  for(k in this.pend){if(this.snapRes[k])delete this.pend[k];else m[k]=this.pend[k]}this.res=m};
Session.prototype.gotOpp=function(o){
  if(!o)return;
  if(o.hb!==this.oppHb){this.oppHb=o.hb;this.oppSeenAt=this.now()}
  if(o.sid!==this.oppSid){this.oppSid=o.sid;this.oppSidAt=this.now();this.oppQ=-1}
  this.oppAway=!!o.away;this.oppRq=o.rq||0;this.oppPl=o;
  this.applyOpp({s:o.s,r:o.r,q:o.q})};
Session.prototype.applyOpp=function(st){
  if(typeof st.q==='number'){if(st.q<=this.oppQ)return;this.oppQ=st.q}
  this.oppSt={s:st.s||'idle',r:st.r||0,at:this.now()};this.oppSeenAt=this.now()};
/* a message that came through the live data channel */
Session.prototype.fromDc=function(m){
  if(!m)return;this.oppSeenAt=this.now();
  if(m.k==='st')this.applyOpp(m);
  else if(m.k==='done'&&m.r>=1){var key=m.r+'_'+this.opp;if(!this.snapRes[key]&&!this.pend[key]){this.pend[key]={r:m.r,u:this.opp,t:m.t,p:m.p,z:m.z||''};this.merge()}}
  this.changed()};
Session.prototype.sendDc=function(m){try{if(this.dcSend)return!!this.dcSend(m)}catch(e){}return false};
Session.prototype.writePl=function(extra){
  var d={sid:this.sid,hb:this.now(),q:this.seq},k;for(k in extra)d[k]=extra[k];
  return this.S.setDoc(this.plRef,d,{merge:true}).catch(function(){})};
/* own state: hold / ready go through the data channel only, insp / run / idle are also saved in Firebase */
Session.prototype.setState=function(s,r){
  this.seq++;var m={k:'st',s:s,r:r,q:this.seq};this.sendDc(m);
  if(s==='insp'||s==='run'||s==='idle'){this.writePl({s:s,r:r,q:this.seq})}};
Session.prototype.setAway=function(a){this.writePl({away:!!a})};
Session.prototype.askRenegotiate=function(){this.rq=(this.rq||0)+1;this.writePl({rq:this.rq})};
Session.prototype.rounds=function(){var s=this,a=[],k;for(k in this.res)a.push(this.res[k]);return L.rounds(a,this.uids)};
Session.prototype.cur=function(){return L.curRound(this.rounds())};
Session.prototype.myRes=function(r){return this.res[r+'_'+this.me]||null};
Session.prototype.oppRes=function(r){return this.res[r+'_'+this.opp]||null};
Session.prototype.puzzle=function(r){return L.pzFor(this.room&&this.room.pzs,r)};
Session.prototype.scramble=function(r){if(!this.room)return{puz:'333',sc:''};return L.scramble(this.room,r,this.scrFn)};
/* what the opponent is doing in round r (an older round means: not started yet) */
Session.prototype.oppLive=function(r){var o=this.oppSt;return o.r===r?o.s:'idle'};
Session.prototype.finish=function(r,ms,pen){
  var s=this,key=r+'_'+this.me;
  if(this.snapRes[key]||this.pend[key])return Promise.resolve(false);
  var doc={r:r,u:this.me,t:Math.max(0,Math.round(ms)),p:pen,z:this.puzzle(r)};
  this.pend[key]=Object.assign({},doc);this.merge();this.changed();
  this.sendDc({k:'done',r:r,t:doc.t,p:pen,z:doc.z});
  doc.ts=this.S.serverTimestamp();
  return this.S.setDoc(this.S.doc(this.db,'duels',this.id,'res',key),doc).then(function(){return true},function(e){s.fail(e);return false})};
Session.prototype.setPen=function(r,p){
  var s=this,key=r+'_'+this.me,x=this.res[key];if(!x||x.f)return Promise.resolve(false);
  if(this.pend[key])this.pend[key].p=p;if(this.snapRes[key])this.snapRes[key]=Object.assign({},this.snapRes[key],{p:p});
  this.merge();this.changed();
  return this.S.updateDoc(this.S.doc(this.db,'duels',this.id,'res',key),{p:p}).then(function(){return true},function(e){s.fail(e);return false})};
Session.prototype.markOppDnf=function(r){
  var s=this,key=r+'_'+this.opp;if(this.res[key])return Promise.resolve(false);
  var doc={r:r,u:this.opp,t:0,p:2,f:true,z:this.puzzle(r)};this.pend[key]=Object.assign({},doc);this.merge();this.changed();
  doc.ts=this.S.serverTimestamp();
  return this.S.setDoc(this.S.doc(this.db,'duels',this.id,'res',key),doc).then(function(){return true},function(e){s.fail(e);return false})};
Session.prototype.setPuzzle=function(puz){
  var r=this.cur(),o={};o['pzs.'+r]=puz;
  if(this.room){this.room.pzs=Object.assign({},this.room.pzs||{});this.room.pzs[r]=puz;this.changed()}
  return this.S.updateDoc(this.rm,o).then(function(){return true},function(){return false})};
Session.prototype.presence=function(linkUp){
  var rm=this.room;
  if(rm&&rm.st==='ended'&&rm.by===this.opp)return'left';
  if(!this.oppSeenAt)return'waiting';
  var age=this.now()-this.oppSeenAt;
  if(linkUp||age<STALE_MS)return this.oppAway?'away':'online';
  return'gone'};
Session.prototype.leave=function(){
  var s=this;
  var p=this.S.updateDoc(this.rm,{st:'ended',by:this.me}).catch(function(){});
  this.writePl({bye:true,s:'idle'});this.close();return p};
Session.prototype.close=function(){
  this.closed=true;clearInterval(this.hbT);
  this.unsubs.forEach(function(u){try{u()}catch(e){}});this.unsubs=[]};

/* ---- invitations ---- */
var Inv={};
Inv.send=async function(F,me,myName,fuid,fname,puz){
  var S=F.S,id='d'+Date.now().toString(36)+rid(5),seed=rid(10),users=L.sorted2(me,fuid),n={};n[me]=String(myName).slice(0,24);n[fuid]=String(fname).slice(0,24);
  var pzs={'1':puz};
  await S.setDoc(S.doc(F.db,'duels',id),{users:users,a:me,n:n,st:'invite',seed:seed,pzs:pzs,ts:S.serverTimestamp(),v:1});
  await S.setDoc(S.doc(F.db,'duelInbox',fuid),{inv:{id:id,from:me,fn:String(myName).slice(0,24),pz:puz,ts:S.serverTimestamp()}},{merge:true});
  return id};
Inv.answer=async function(F,me,id,from,accept,why){
  var S=F.S,o={st:accept?'live':'declined'};if(!accept&&why)o.why=why;
  await S.updateDoc(S.doc(F.db,'duels',id),o);
  try{await S.setDoc(S.doc(F.db,'duelInbox',me),{inv:S.deleteField()},{merge:true})}catch(e){}};
Inv.cancel=async function(F,id,fuid){
  var S=F.S;try{await S.updateDoc(S.doc(F.db,'duels',id),{st:'cancelled'})}catch(e){}
  try{await S.setDoc(S.doc(F.db,'duelInbox',fuid),{inv:S.deleteField()},{merge:true})}catch(e){}};
/* my own inbox: calls cb(inv|null) */
Inv.watch=function(F,me,cb){var S=F.S;return S.onSnapshot(S.doc(F.db,'duelInbox',me),function(d){var o=d.exists()?d.data({serverTimestamps:'estimate'}):null;cb(o&&o.inv?o.inv:null)},function(){cb(null)})};
Inv.fresh=function(inv,now){if(!inv||!inv.id)return false;var t=tms(inv.ts);return!t||Math.abs((now||Date.now())-t)<600000};

window.TCA_DUEL_T={L:L,TimerSM:TimerSM,Session:Session,Inv:Inv,HB_MS:HB_MS,STALE_MS:STALE_MS};   /* for the offline tests */
var TCA=window.TCA;
if(!TCA||typeof document==='undefined'||!document.body){return}   /* in node (tests) there is no page */

/* ====================================================================== PART 3: WebRTC (live video + a small data channel). Signalling goes through Firebase. */
var QUAL={low:{w:320,h:240,fps:15,br:180000,name:'LOW'},mid:{w:640,h:480,fps:24,br:550000,name:'MEDIUM'},high:{w:1280,h:720,fps:30,br:1400000,name:'HIGH'}};
function noop(){}
function iceList(cfg){
  var a=STUN.slice();TURN_EXTRA.forEach(function(t){a.push(t)});
  if(cfg&&cfg.turnUrls){var u=String(cfg.turnUrls).split(',').map(function(x){return x.trim()}).filter(function(x){return/^turns?:/i.test(x)});
    if(u.length)a.push({urls:u,username:cfg.turnUser||'',credential:cfg.turnPass||''})}
  return a}

function Link(sess,opt){
  this.s=sess;this.S=sess.S;this.ice=opt.ice;this.onTrack=opt.onTrack||noop;this.onState=opt.onState||noop;
  this.gen=0;this.pc=null;this.dc=null;this.state='new';this.vs=null;this.as=null;this.local=null;this.pendIce={};this.unsubs=[];
  this.forSid='';this.lastNeg=0;this.rqSeen=0;this.badSince=0;this.lastAsk=0;this.negBusy=false;this.chain=Promise.resolve();this.closed=false;this.timer=0;this.pingT=0;this.remote=null}
Link.prototype.sig=function(id){return this.S.doc(this.s.db,'duels',this.s.id,'sig',id)};
Link.prototype.start=function(){
  var me=this,S=this.S,s=this.s;
  this.unsubs.push(S.onSnapshot(S.collection(s.db,'duels',s.id,'sig'),function(sn){sn.forEach(function(d){
    var x=d.data();if(d.id==='offer'&&!s.host)me.chain=me.chain.then(function(){return me.gotOffer(x)}).catch(noop);
    else if(d.id==='answer'&&s.host)me.chain=me.chain.then(function(){return me.gotAnswer(x)}).catch(noop)})},noop));
  this.unsubs.push(S.onSnapshot(S.collection(s.db,'duels',s.id,'ice'),function(sn){
    sn.docChanges().forEach(function(ch){if(ch.type!=='added')return;var x=ch.doc.data();if(x.f===s.me)return;
      var c=null;try{c=JSON.parse(x.c)}catch(e){return}
      if(x.g===me.gen&&me.pc&&me.pc.remoteDescription)me.pc.addIceCandidate(c).catch(noop);
      else(me.pendIce[x.g]=me.pendIce[x.g]||[]).push(c)})},noop));
  this.timer=setInterval(function(){me.watch()},2500);
  this.pingT=setInterval(function(){s.sendDc({k:'p'})},6000);
  this.watch()};
Link.prototype.up=function(){return this.state==='connected'||(this.dc&&this.dc.readyState==='open')};
Link.prototype.setState=function(st){if(st===this.state)return;this.state=st;
  if(st==='connected'){this.badSince=0;this.applyQuality(this.q)}
  else if(st==='disconnected'||st==='failed'||st==='closed'){if(!this.badSince)this.badSince=Date.now()}
  this.onState(st)};
Link.prototype.makePc=function(g){
  var me=this,s=this.s,S=this.S;
  if(this.pc){try{this.pc.onconnectionstatechange=null;this.pc.onicecandidate=null;this.pc.ontrack=null;this.pc.close()}catch(e){}}
  var pc=new RTCPeerConnection({iceServers:this.ice,bundlePolicy:'max-bundle'});this.pc=pc;this.gen=g;this.remote=new MediaStream();this.vs=this.as=null;this.dc=null;s.dcSend=null;
  pc.onicecandidate=function(e){if(!e.candidate||me.pc!==pc)return;S.addDoc(S.collection(s.db,'duels',s.id,'ice'),{f:s.me,g:g,c:JSON.stringify(e.candidate)}).catch(noop)};
  pc.ontrack=function(e){if(me.pc!==pc)return;var st=(e.streams&&e.streams[0])||me.remote;if(st!==me.remote){me.remote=st}else me.remote.addTrack(e.track);me.onTrack(me.remote)};
  pc.onconnectionstatechange=function(){if(me.pc!==pc)return;var st=pc.connectionState||pc.iceConnectionState;me.setState(st)};
  pc.oniceconnectionstatechange=function(){if(me.pc!==pc)return;if(!pc.connectionState){var st=pc.iceConnectionState;me.setState(st==='completed'?'connected':st)}};
  pc.ondatachannel=function(e){me.hookDc(e.channel)};
  me.setState('connecting');return pc};
Link.prototype.hookDc=function(dc){
  var me=this,s=this.s;this.dc=dc;
  dc.onopen=function(){s.dcSend=function(m){if(dc.readyState!=='open')return false;dc.send(JSON.stringify(m));return true};me.onState(me.state)};
  dc.onclose=function(){if(me.dc===dc){s.dcSend=null;me.onState(me.state)}};
  dc.onmessage=function(e){var m=null;try{m=JSON.parse(e.data)}catch(x){return}s.fromDc(m)}};
Link.prototype.flushIce=function(g){var a=this.pendIce[g]||[],pc=this.pc;delete this.pendIce[g];a.forEach(function(c){pc.addIceCandidate(c).catch(noop)})};
/* HOST: builds the offer */
Link.prototype.negotiate=async function(){
  if(this.negBusy||this.closed)return;this.negBusy=true;var s=this.s,S=this.S;
  try{
    var base=this.gen;try{var d=await S.getDoc(this.sig('offer'));if(d.exists())base=Math.max(base,d.data().g||0)}catch(e){}
    var g=base+1,pc=this.makePc(g);
    var vt=pc.addTransceiver('video',{direction:'sendrecv'}),at=pc.addTransceiver('audio',{direction:'sendrecv'});this.vs=vt.sender;this.as=at.sender;
    await this.attach();
    this.hookDc(pc.createDataChannel('d',{ordered:true}));
    var off=await pc.createOffer();await pc.setLocalDescription(off);
    this.forSid=s.oppSid;this.rqSeen=s.oppRq;
    await S.setDoc(this.sig('offer'),{g:g,for:s.oppSid,d:off.sdp,ty:'offer',ts:S.serverTimestamp()})
  }catch(e){this.setState('failed')}
  finally{this.negBusy=false;this.lastNeg=Date.now()}};
/* GUEST: answers an offer made for this visit */
Link.prototype.gotOffer=async function(x){
  var s=this.s;if(!x||x.for!==s.sid||!(x.g>this.gen)||this.closed)return;
  var pc=this.makePc(x.g);
  await pc.setRemoteDescription({type:'offer',sdp:x.d});
  var me=this;pc.getTransceivers().forEach(function(t){var k=t.receiver&&t.receiver.track&&t.receiver.track.kind;try{t.direction='sendrecv'}catch(e){}if(k==='video')me.vs=t.sender;else if(k==='audio')me.as=t.sender});
  await this.attach();this.flushIce(x.g);
  var ans=await pc.createAnswer();await pc.setLocalDescription(ans);
  await this.S.setDoc(this.sig('answer'),{g:x.g,d:ans.sdp,ty:'answer',sid:s.sid,ts:this.S.serverTimestamp()})};
Link.prototype.gotAnswer=async function(x){
  var pc=this.pc;if(!x||!pc||x.g!==this.gen||pc.signalingState!=='have-local-offer')return;
  await pc.setRemoteDescription({type:'answer',sdp:x.d});this.flushIce(x.g)};
Link.prototype.attach=async function(){
  var L2=this.local;
  if(this.vs){try{await this.vs.replaceTrack(L2&&L2.getVideoTracks()[0]||null)}catch(e){}}
  if(this.as){try{await this.as.replaceTrack(L2&&L2.getAudioTracks()[0]||null)}catch(e){}}
  this.applyQuality(this.q)};
Link.prototype.setLocal=function(stream){this.local=stream;if(this.pc)this.attach()};
Link.prototype.applyQuality=function(q){
  this.q=q;if(!q||!this.vs)return;
  try{var p=this.vs.getParameters();if(!p.encodings||!p.encodings.length)p.encodings=[{}];p.encodings[0].maxBitrate=q.br;p.encodings[0].maxFramerate=q.fps;
    p.degradationPreference='maintain-framerate';this.vs.setParameters(p).catch(noop)}catch(e){}};
Link.prototype.watch=function(){
  var s=this.s,now=Date.now();if(this.closed)return;
  var bad=this.badSince&&now-this.badSince;
  if(s.host){
    var oppHere=s.oppSid&&(now-s.oppSeenAt<STALE_MS);
    if(oppHere&&now-this.lastNeg>7000&&(!this.pc||this.forSid!==s.oppSid||s.oppRq>this.rqSeen||bad>9000))this.negotiate()}
  else if(bad>10000&&now-this.lastAsk>15000){this.lastAsk=now;s.askRenegotiate()}};
Link.prototype.close=function(){
  this.closed=true;clearInterval(this.timer);clearInterval(this.pingT);
  this.unsubs.forEach(function(u){try{u()}catch(e){}});this.unsubs=[];
  if(this.pc){try{this.pc.close()}catch(e){}}this.pc=null;this.s.dcSend=null};

/* ---- the phone's own camera and microphone ---- */
var Media={stream:null,front:true,qual:'low',mic:true,err:'',
  constraints:function(){var q=QUAL[this.qual];return{video:{facingMode:this.front?'user':'environment',width:{ideal:q.w},height:{ideal:q.h},frameRate:{ideal:q.fps,max:q.fps}},
    audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}},
  open:async function(){
    this.err='';
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){this.err='This phone or browser cannot use the camera here';return null}
    var c=this.constraints(),st=null;
    try{st=await navigator.mediaDevices.getUserMedia(c)}
    catch(e){
      try{st=await navigator.mediaDevices.getUserMedia({video:c.video})}catch(e2){
        try{st=await navigator.mediaDevices.getUserMedia({audio:c.audio})}catch(e3){this.err=(e&&e.name==='NotAllowedError')?'Camera and microphone were not allowed':'No camera or microphone found'}}}
    this.stream=st;this.apply();return st},
  apply:function(){var a=this.stream&&this.stream.getAudioTracks()[0];if(a)a.enabled=!!this.mic},
  setMic:function(on){this.mic=!!on;this.apply()},
  /* front <-> back: a new camera track replaces the old one (the link keeps sending) */
  flip:async function(){
    if(!this.stream)return false;this.front=!this.front;
    var old=this.stream.getVideoTracks()[0],q=QUAL[this.qual];
    try{var n=await navigator.mediaDevices.getUserMedia({video:{facingMode:this.front?'user':'environment',width:{ideal:q.w},height:{ideal:q.h},frameRate:{ideal:q.fps,max:q.fps}}});
      var t=n.getVideoTracks()[0];if(old){this.stream.removeTrack(old);old.stop()}this.stream.addTrack(t);return true}
    catch(e){this.front=!this.front;return false}},
  setQuality:async function(k){
    this.qual=k;var t=this.stream&&this.stream.getVideoTracks()[0],q=QUAL[k];
    if(t&&t.applyConstraints){try{await t.applyConstraints({width:{ideal:q.w},height:{ideal:q.h},frameRate:{ideal:q.fps,max:q.fps}})}catch(e){}}},
  close:function(){if(this.stream){this.stream.getTracks().forEach(function(t){try{t.stop()}catch(e){}})}this.stream=null}};

/* ====================================================================== PART 4: screens */
var $=function(i){return document.getElementById(i)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.innerHTML=x;return e}
function xs(s){return TCA.esc?TCA.esc(String(s==null?'':s)):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(m){try{TCA.toast(m)}catch(e){}}
function fmt(ms){return ms===Infinity?'DNF':ms==null?'--':TCA.fmt(ms)}
function fmtA(ms){return ms===Infinity?'DNF':ms==null?'--':TCA.fmt(ms,true)}
function fmtR(x){if(!x)return'--';if(x.p===2)return'DNF';return fmt(x.t+(x.p===1?2000:0))+(x.p===1?'+':'')}
function ST(){return TCA.ST||{}}
function loggedIn(){return!!localStorage.getItem('tca_acct')}
function ago(ms){if(!ms)return'a while ago';var m=Math.round((Date.now()-ms)/60000);if(m<1)return'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<24)return h+' h ago';return Math.round(h/24)+' d ago'}
function seenMs(o){return tms(o&&o.seen)}
function isOn(o){var s=seenMs(o);return s>0&&Date.now()-s<200000}
function avHtml(o,nm){var t=o&&(o.thumb||o.logo);if(t&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(t))return'<img src="'+t+'" alt="">';return xs(String(nm||(o&&o.username)||'?').charAt(0).toUpperCase())}
function scrFn(puz,seed){return TCA.scrambleSeed(puz,seed)}
function pzName(k){return TCA.puzName?TCA.puzName(k):k}

var CSS='#dl{position:fixed;inset:0;z-index:27;display:none;flex-direction:column;color:#eef4ff;font-family:system-ui,Roboto,"Segoe UI",sans-serif;background:radial-gradient(120% 70% at 50% -10%,#2a1a0c 0%,#0b0a1c 45%,#02040c 100%);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#dl.on{display:flex}'
+'#dl button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}'
+'.dlTop{display:flex;align-items:center;gap:.4rem;padding:calc(.45rem + env(safe-area-inset-top,0px)) .6rem .4rem;border-bottom:1px solid rgba(255,255,255,.1);flex:none}'
+'.dlTop b{font-size:.9rem;letter-spacing:.12em;color:#ffb35c;flex:1;white-space:nowrap}'
+'.dlB{padding:.42rem .65rem;border-radius:.6rem;border:1px solid rgba(255,255,255,.22)!important;background:rgba(255,255,255,.07)!important;font-weight:800;font-size:.68rem;letter-spacing:.06em;white-space:nowrap}'
+'.dlB.go{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a!important;border-color:transparent!important}.dlB.red{background:rgba(255,77,109,.25)!important;border-color:#ff4d6d!important}.dlB.on{background:rgba(61,220,151,.25)!important;border-color:#3ddc97!important}.dlB:disabled{opacity:.45}'
+'.dlBody{flex:1;min-height:0;overflow-y:auto;padding:.6rem .6rem calc(.8rem + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}'
+'.dlBox{border:1px solid rgba(255,255,255,.14);border-radius:.9rem;background:rgba(8,14,40,.7);padding:.6rem .7rem;margin-bottom:.6rem}.dlBox h4{margin:0 0 .4rem;font-size:.75rem;letter-spacing:.12em;color:#ffcf85}'
+'.dlNote{font-size:.74rem;color:#9db8ff;line-height:1.4}.dlWarn{color:#ffb0c0}'
+'.dlRow{display:flex;align-items:center;gap:.55rem;padding:.45rem 0;border-top:1px solid rgba(255,255,255,.08)}.dlRow:first-of-type{border-top:0}.dlRow b{flex:1;min-width:0;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dlRow small{display:block;font-weight:600;font-size:.66rem;color:#9db8ff}'
+'.dlAv{width:2.2rem;height:2.2rem;border-radius:50%;background:#1b2a63;display:flex;align-items:center;justify-content:center;font-weight:900;overflow:hidden;flex:none;position:relative}.dlAv img{width:100%;height:100%;object-fit:cover}.dlDot{position:absolute;right:0;bottom:0;width:.65rem;height:.65rem;border-radius:50%;background:#556;border:2px solid #0b0a1c}.dlDot.on{background:#3ddc97}'
+'.dlChips{display:flex;flex-wrap:wrap;gap:.35rem}.dlChips .dlB.sel{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a!important}'
+'.dlCenter{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:.8rem;flex:1;padding:1rem}.dlSpin{width:3rem;height:3rem;border-radius:50%;border:4px solid rgba(255,255,255,.15);border-top-color:#ffb35c;animation:dlsp 1s linear infinite}@keyframes dlsp{to{transform:rotate(360deg)}}'
+'.dlSt{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;padding:.3rem .6rem;flex:none;font-size:.66rem;font-weight:800;letter-spacing:.06em}'
+'.dlPill{padding:.2rem .55rem;border-radius:1rem;background:rgba(255,255,255,.1)}.dlPill.ok{background:rgba(61,220,151,.25);color:#7dffc0}.dlPill.bad{background:rgba(255,77,109,.28);color:#ffb0c0}.dlPill.warn{background:rgba(255,194,51,.25);color:#ffd27a}'
+'.dlRec{display:none;align-items:center;gap:.35rem;padding:.2rem .55rem;border-radius:1rem;background:#c1122f;color:#fff;font-weight:900}.dlRec.on{display:inline-flex}.dlRec i{width:.6rem;height:.6rem;border-radius:50%;background:#fff;animation:dlbl 1s steps(1) infinite}@keyframes dlbl{50%{opacity:.15}}'
+'.dlScr{display:flex;gap:.5rem;align-items:stretch;margin-bottom:.5rem}.dlScr .tx{flex:1;min-width:0;font-size:.82rem;line-height:1.35;font-weight:700;word-break:break-word;white-space:pre-wrap;max-height:9rem;overflow:auto;padding:.4rem .5rem;border-radius:.6rem;background:rgba(3,6,12,.5);border:1px solid rgba(255,255,255,.12)}.dlScr .tx small{display:block;color:#ffcf85;font-size:.64rem;letter-spacing:.1em;margin-bottom:.2rem}.dlScr .pic{width:46%;flex:none;min-width:0}.dlScr .pic .spBox{margin:0;padding:.3rem}'
+'.dlCams{display:grid;grid-template-columns:1fr 1fr;gap:.45rem}.dlCam{position:relative;aspect-ratio:4/3;border-radius:.7rem;overflow:hidden;background:#05070f;border:2px solid rgba(255,255,255,.15)}.dlCam video{width:100%;height:100%;object-fit:cover;display:block}.dlCam.me video.mir{transform:scaleX(-1)}.dlCam .nm{position:absolute;left:.3rem;top:.3rem;padding:.12rem .45rem;border-radius:.5rem;background:rgba(0,0,0,.6);font-size:.62rem;font-weight:900;letter-spacing:.06em;max-width:80%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dlCam .ms{position:absolute;right:.3rem;bottom:.3rem;font-size:.9rem}.dlCam .off{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:.68rem;color:#9db8ff;padding:.5rem;pointer-events:none}'
+'.dlCtl{display:flex;flex-wrap:wrap;gap:.35rem;margin:.5rem 0}.dlCtl .dlB{flex:1 1 auto;text-align:center}'
+'.dlPan{display:grid;grid-template-columns:1fr 1fr;gap:.45rem}.dlP{border:1px solid rgba(255,255,255,.14);border-radius:.8rem;background:rgba(8,14,40,.7);padding:.4rem;min-width:0}.dlP.me{border-color:rgba(255,179,92,.5)}'
+'.dlTm{height:6.2rem;border-radius:.7rem;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(3,6,12,.6);border:2px solid rgba(255,255,255,.15);touch-action:none;text-align:center;overflow:hidden}.dlTm b{font-size:2.1rem;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:.02em}.dlTm small{font-size:.58rem;letter-spacing:.08em;margin-top:.3rem;color:#9db8ff;padding:0 .2rem}'
+'.dlTm.hold{border-color:#ff4d6d;background:rgba(255,77,109,.18)}.dlTm.ready{border-color:#2bff88;background:rgba(43,255,136,.2)}.dlTm.insp{border-color:#ffc233}.dlTm.run{border-color:#fff}.dlTm.win{border-color:#2bff88}.dlTm.lose{border-color:#ff4d6d}'
+'.dlRs{margin-top:.35rem}.dlRs h5{margin:0 0 .2rem;font-size:.6rem;letter-spacing:.12em;color:#9db8ff}.dlSv{display:flex;align-items:center;gap:.25rem;padding:.2rem 0;border-top:1px solid rgba(255,255,255,.07);font-size:.78rem;font-variant-numeric:tabular-nums}.dlSv span{flex:1;min-width:0;white-space:nowrap}.dlSv em{font-style:normal;color:#8a97c4;font-size:.6rem;margin-right:.25rem}.dlSv .dlB{padding:.18rem .35rem;font-size:.6rem;border-radius:.4rem}.dlSv.win span{color:#7dffc0}.dlSv.lose span{color:#ffb0c0}'
+'.dlSS{display:grid;grid-template-columns:1fr 1fr;gap:.2rem;margin-top:.35rem}.dlSS div{background:rgba(255,255,255,.06);border-radius:.4rem;padding:.2rem .3rem;font-size:.7rem;font-variant-numeric:tabular-nums}.dlSS small{display:block;font-size:.5rem;letter-spacing:.1em;color:#9db8ff}'
+'.dlBan{position:absolute;left:0;right:0;top:34%;z-index:6;text-align:center;pointer-events:none;display:none}.dlBan.on{display:block}.dlBan div{display:inline-block;padding:.7rem 1.4rem;border-radius:1rem;background:rgba(0,0,0,.82);border:2px solid #ffb35c;font-weight:900;font-size:1.2rem;letter-spacing:.08em}'
+'.dlOv{position:absolute;inset:0;z-index:8;background:rgba(2,4,10,.82);display:flex;align-items:center;justify-content:center;padding:1rem}.dlCard{max-width:26rem;width:100%;max-height:92%;overflow:auto;border:1px solid rgba(255,255,255,.25);border-radius:1rem;background:#0b1236;padding:.9rem}.dlCard h3{margin:0 0 .5rem;font-size:1rem;letter-spacing:.08em;color:#ffcf85}.dlCard .btns{display:flex;gap:.5rem;margin-top:.7rem}.dlCard .btns .dlB{flex:1;padding:.7rem}'
+'.dlH{display:flex;align-items:center;gap:.4rem;padding:.5rem .3rem;border-top:1px solid rgba(255,255,255,.1);font-variant-numeric:tabular-nums;font-size:.8rem;cursor:pointer}.dlH .n{width:1.7rem;color:#9db8ff;font-weight:800}.dlH .t{flex:1;text-align:center;min-width:0}.dlH .t.w{color:#7dffc0;font-weight:900}.dlH .z{width:3.2rem;font-size:.6rem;color:#9db8ff;text-align:right}'
+'.dlScore{display:flex;justify-content:center;align-items:center;gap:1rem;font-size:1.6rem;font-weight:900}.dlScore small{display:block;font-size:.6rem;letter-spacing:.1em;color:#9db8ff;font-weight:700;text-align:center}'
+'#dlInv{position:fixed;left:.6rem;right:.6rem;top:calc(.6rem + env(safe-area-inset-top,0px));z-index:10040;display:none;border:2px solid #ffb35c;border-radius:1rem;background:#12163a;color:#fff;padding:.7rem;box-shadow:0 8px 30px #000a;font-family:system-ui,Roboto,sans-serif}#dlInv.on{display:block}#dlInv b{display:block;font-size:.95rem;margin-bottom:.2rem}#dlInv p{margin:0 0 .5rem;font-size:.78rem;color:#cfe0ff}#dlInv .r{display:flex;gap:.5rem}#dlInv button{flex:1;padding:.65rem;border-radius:.7rem;font-weight:900;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font-size:.8rem}#dlInv button.go{background:linear-gradient(180deg,#ffd75e,#e6a216);color:#07102a;border-color:transparent}'
+'@media (min-width:700px){.dlBody{max-width:46rem;margin:0 auto;width:100%}}@media (prefers-reduced-motion:reduce){.dlSpin,.dlRec i{animation:none}}';

var ROOT=null,built=false,F=null,ME=null,MYN='',V='lobby';   /* V: lobby | wait | duel */
var SES=null,LINK=null,SM=null,UNFR=[],FRP={},FRL=[],DUEL_CFG=null,ST_SENT='',RAF=0,LASTCUR=0,SHOWN={r:0,pz:''},BANT=0,REC={on:false,t0:0,tk:0},HIST_KEY='tca_duel_hist_v1',SAVET=0,PREVDONE=0,WAITUN=null,WAITID='',OPPPHOTO=null,lastRound={};

async function getF(){if(F)return F;F=await TCA.fb();await F.auth.authStateReady();return F}
async function ensureMe(){var f=await getF();var u=f.auth.currentUser;if(!u)return null;ME=u.uid;MYN=localStorage.getItem('tca_acct')||'ME';return u}

function build(){
  if(built)return;built=true;
  var st=el('style');st.textContent=CSS;document.head.appendChild(st);
  ROOT=el('div');ROOT.id='dl';document.body.appendChild(ROOT);
  var inv=el('div');inv.id='dlInv';document.body.appendChild(inv)}

function setBody(html,title,btns){
  ROOT.innerHTML='<div class="dlTop"><b>'+(title||'\u2694 1V1 DUEL')+'</b><span id="dlTR"></span></div><div class="dlBody" id="dlBd"></div>';
  if(html)$('dlBd').innerHTML=html}
function topBtn(txt,cls,fn){var b=el('button','dlB '+(cls||''),txt);b.onclick=fn;$('dlTR').appendChild(b);return b}

/* ---------------------------------------------------------------- lobby */
function open(){
  build();
  if(TCA.duelLocked&&TCA.duelLocked()){toast('1V1 Duel is locked');return}
  ROOT.classList.add('on');document.documentElement.classList.add('duopen');
  try{if(window.cubeSetPaused)window.cubeSetPaused(true);if(window.xbgPause)window.xbgPause(true)}catch(e){}
  if(SES&&V==='duel'){showDuel();return}
  lobby()}
function close(){
  if(!ROOT)return;
  if(SES)leaveNow(false);
  stopLobby();ROOT.classList.remove('on');document.documentElement.classList.remove('duopen');
  try{if(!document.documentElement.classList.contains('cam')&&window.cubeSetPaused)window.cubeSetPaused(false);if(window.xbgPause)window.xbgPause(document.hidden)}catch(e){}}
function isOpen(){return!!ROOT&&ROOT.classList.contains('on')}
function stopLobby(){UNFR.forEach(function(u){try{u()}catch(e){}});UNFR=[];FRP={}}

async function lobby(){
  V='lobby';stopLobby();
  setBody('<div class="dlCenter"><div class="dlSpin"></div><div class="dlNote">Checking your connection...</div></div>');
  topBtn('\u2190 BACK','',close);
  if(!navigator.onLine){setBody('<div class="dlCenter"><div style="font-size:2rem">\uD83D\uDCF6</div><b>1V1 DUEL NEEDS INTERNET</b><div class="dlNote">Connect to Wi-Fi or mobile data. The timer and everything else still work offline.</div></div>');topBtn('\u2190 BACK','',close);return}
  if(!loggedIn()){setBody('<div class="dlCenter"><div style="font-size:2rem">\uD83D\uDC65</div><b>SIGN IN FIRST</b><div class="dlNote">Open COMMUNITY, sign in and add a friend. Then you can invite them to a duel.</div></div>');topBtn('\u2190 BACK','',close);return}
  var f,u;try{f=await getF();u=await ensureMe()}catch(e){u=null}
  if(!isOpen()||V!=='lobby')return;
  if(!u){setBody('<div class="dlCenter"><b>COULD NOT CONNECT</b><div class="dlNote">Sign in again from COMMUNITY, or check the internet.</div></div>');topBtn('\u2190 BACK','',close);return}
  var puz=ST().duelPuz||'333';
  setBody('<div class="dlBox"><h4>PUZZLE FOR THIS DUEL</h4><div class="dlChips" id="dlPz"></div></div><div id="dlRj"></div><div class="dlBox"><h4>\uD83D\uDC65 CHOOSE A FRIEND</h4><div id="dlFr"><div class="dlNote">Loading your friends...</div></div></div><div class="dlBox"><h4>PAST DUELS</h4><div id="dlPd"></div></div><div class="dlNote">Practice only: duel times never go on the leaderboard. Two players, live camera, needs internet.</div>');
  topBtn('\u2190 BACK','',close);
  var pz=$('dlPz');TCA.puzzles.forEach(function(p){var b=el('button','dlB'+(p[0]===puz?' sel':''),xs(p[1]));b.onclick=function(){puz=p[0];ST().duelPuz=puz;TCA.persist();Array.prototype.forEach.call(pz.children,function(c){c.classList.remove('sel')});b.classList.add('sel')};pz.appendChild(b)});
  drawPast();rejoinCard();
  var S=f.S;
  try{
    var sn=await S.getDocs(S.query(S.collection(f.db,'friendships'),S.where('users','array-contains',ME),S.limit(100)));
    FRL=[];sn.forEach(function(d){var o=d.data(),fu=(o.users||[]).filter(function(x){return x!==ME})[0];if(fu)FRL.push({uid:fu,name:(o.names&&o.names[fu])||'?'})});
    FRL.forEach(function(fr){UNFR.push(S.onSnapshot(S.doc(f.db,'profiles',fr.uid),function(p){FRP[fr.uid]=p.exists()?p.data():null;drawFriends(function(){return puz})},function(){}))});
    drawFriends(function(){return puz})
  }catch(e){$('dlFr').innerHTML='<div class="dlNote dlWarn">Could not load friends ('+xs((e&&e.code)||'offline')+').</div>'}}

function drawFriends(getPuz){
  var box=$('dlFr');if(!box)return;
  if(!FRL.length){box.innerHTML='<div class="dlNote">No friends yet. Open COMMUNITY &gt; FRIENDS, add a friend, then come back.</div>';return}
  var L2=FRL.slice().sort(function(a,b){var oa=isOn(FRP[a.uid])?1:0,ob=isOn(FRP[b.uid])?1:0;return ob-oa||seenMs(FRP[b.uid])-seenMs(FRP[a.uid])});
  box.innerHTML='';
  L2.forEach(function(fr){
    var p=FRP[fr.uid],on=isOn(p),nm=(p&&p.username)||fr.name,row=el('div','dlRow','<span class="dlAv">'+avHtml(p,nm)+'<span class="dlDot'+(on?' on':'')+'"></span></span><b>'+xs(nm)+'<small style="color:'+(on?'#3ddc97':'#9db8ff')+'">'+(on?'ONLINE':'offline \u00B7 '+ago(seenMs(p)))+'</small></b>');
    var b=el('button','dlB '+(on?'go':''),on?'\u2694 DUEL':'INVITE');
    b.onclick=function(){if(!on)toast(nm+' looks offline: they see the invite when they open the app');invite(fr.uid,nm,getPuz(),b)};
    row.appendChild(b);box.appendChild(row)})}

function rejoinCard(){
  var cur=null;try{cur=JSON.parse(localStorage.getItem('tca_duel_cur')||'null')}catch(e){}
  if(!cur||!cur.id||Date.now()-cur.at>6*3600000)return;
  F.S.getDoc(F.S.doc(F.db,'duels',cur.id)).then(function(d){
    if(!d.exists()||V!=='lobby'||!$('dlRj'))return;var o=d.data();
    if(o.st!=='live'||(o.users||[]).indexOf(ME)<0){localStorage.removeItem('tca_duel_cur');return}
    var opp=(o.users||[]).filter(function(x){return x!==ME})[0],nm=(o.n&&o.n[opp])||'friend';
    var b=el('div','dlBox','<h4>\u21BA DUEL IN PROGRESS</h4><div class="dlNote">Your duel with <b>'+xs(nm)+'</b> is still open.</div>');
    var r=el('div','btns');r.style.cssText='display:flex;gap:.5rem;margin-top:.5rem';
    var a=el('button','dlB go','REJOIN');a.style.flex='1';a.onclick=function(){enterDuel(cur.id)};
    var c=el('button','dlB red','END IT');c.style.flex='1';c.onclick=async function(){try{await F.S.updateDoc(F.S.doc(F.db,'duels',cur.id),{st:'ended',by:ME})}catch(e){}localStorage.removeItem('tca_duel_cur');b.remove()};
    r.appendChild(a);r.appendChild(c);b.appendChild(r);$('dlRj').appendChild(b)}).catch(function(){})}

/* ---------------------------------------------------------------- sending an invite, waiting */
async function invite(fuid,fname,puz,btn){
  if(btn)btn.disabled=true;
  try{
    var id=await Inv.send(F,ME,MYN,fuid,fname,puz);
    waitScreen(id,fuid,fname)
  }catch(e){toast('Could not send the invite ('+((e&&e.code)||'offline')+')');if(btn)btn.disabled=false}}
function waitScreen(id,fuid,fname){
  V='wait';WAITID=id;stopLobby();
  setBody('<div class="dlCenter"><div class="dlSpin"></div><b>WAITING FOR '+xs(fname.toUpperCase())+'</b><div class="dlNote">Your invite was sent. When they tap ACCEPT, the duel opens on both phones.</div></div>');
  var done=false,to=setTimeout(function(){if(!done){end();Inv.cancel(F,id,fuid);toast('No answer. Invite cancelled');lobby()}},300000);
  function end(){done=true;clearTimeout(to);if(WAITUN){try{WAITUN()}catch(e){}WAITUN=null}}
  topBtn('CANCEL','red',function(){end();Inv.cancel(F,id,fuid);lobby()});
  WAITUN=F.S.onSnapshot(F.S.doc(F.db,'duels',id),function(d){
    if(done||!d.exists())return;var o=d.data();
    if(o.st==='live'){end();enterDuel(id)}
    else if(o.st==='declined'){end();toast(o.why==='busy'?fname+' is in another duel':fname+' declined');lobby()}},function(){})}

/* ---------------------------------------------------------------- incoming invite (shown anywhere in the app) */
var WATCH={un:null,uid:'',inv:null,timer:0};
function invBusy(){return document.documentElement.classList.contains('tmrun')}
function showInvite(inv){
  var box=$('dlInv');if(!box)return;
  if(!inv||!Inv.fresh(inv)){box.classList.remove('on');return}
  if(invBusy()){clearTimeout(WATCH.timer);WATCH.timer=setTimeout(function(){showInvite(WATCH.inv)},1500);return}
  F.S.getDoc(F.S.doc(F.db,'duels',inv.id)).then(function(d){
    if(!d.exists()||d.data().st!=='invite'){box.classList.remove('on');F.S.setDoc(F.S.doc(F.db,'duelInbox',ME),{inv:F.S.deleteField()},{merge:true}).catch(function(){});return}
    box.innerHTML='<b>\u2694 '+xs(inv.fn||'A friend')+' invites you to a 1V1 DUEL</b><p>'+xs(pzName(inv.pz||'333'))+' \u00B7 live camera, same scramble. Practice only.</p><div class="r"><button class="go" id="dlYes">ACCEPT</button><button id="dlNo">DECLINE</button></div>';
    box.classList.add('on');try{TCA.beep(880,90);TCA.buzz(60)}catch(e){}
    $('dlYes').onclick=async function(){box.classList.remove('on');
      if(TCA.duelLocked&&TCA.duelLocked()){toast('1V1 Duel is locked');return}
      if(SES){try{await Inv.answer(F,ME,inv.id,inv.from,false,'busy')}catch(e){}return}
      try{await Inv.answer(F,ME,inv.id,inv.from,true);build();ROOT.classList.add('on');document.documentElement.classList.add('duopen');try{if(window.cubeSetPaused)window.cubeSetPaused(true);if(window.xbgPause)window.xbgPause(true)}catch(e){}enterDuel(inv.id)}
      catch(e){toast('Could not accept ('+((e&&e.code)||'offline')+')')}};
    $('dlNo').onclick=async function(){box.classList.remove('on');try{await Inv.answer(F,ME,inv.id,inv.from,false)}catch(e){}}}).catch(function(){})}
async function startWatch(){
  try{
    if(!navigator.onLine||!loggedIn())return;
    if(TCA.duelLocked&&TCA.duelLocked())return;
    build();var f=await getF();var u=f.auth.currentUser;if(!u)return;
    if(WATCH.un&&WATCH.uid===u.uid)return;
    if(WATCH.un){try{WATCH.un()}catch(e){}}
    ME=u.uid;MYN=localStorage.getItem('tca_acct')||'ME';WATCH.uid=u.uid;
    WATCH.un=Inv.watch(f,u.uid,function(inv){WATCH.inv=inv;showInvite(inv)})
  }catch(e){}}
setTimeout(startWatch,5000);window.addEventListener('online',function(){setTimeout(startWatch,1500)});
setInterval(function(){if(!WATCH.un)startWatch()},30000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&WATCH.inv)showInvite(WATCH.inv)});

/* ---------------------------------------------------------------- entering the duel */
async function enterDuel(id){
  V='duel';stopLobby();if(WAITUN){try{WAITUN()}catch(e){}WAITUN=null}
  setBody('<div class="dlCenter"><div class="dlSpin"></div><b>OPENING THE DUEL...</b><div class="dlNote">Allow the camera and microphone if your phone asks.</div></div>');
  try{
    var snap=await F.S.getDoc(F.S.doc(F.db,'duels',id));
    if(!snap.exists())throw new Error('gone');
    var o=snap.data();
    if(o.st!=='live')throw new Error('notlive');
    var opp=(o.users||[]).filter(function(x){return x!==ME})[0];
    SES=new Session(F,{id:id,me:ME,opp:opp,myName:MYN,oppName:(o.n&&o.n[opp])||'OPPONENT',host:o.a===ME,scrFn:scrFn});
    try{var cd=await F.S.getDoc(F.S.doc(F.db,'config','duel'));DUEL_CFG=cd.exists()?cd.data():null}catch(e){DUEL_CFG=null}
    SM=new TimerSM({now:function(){return performance.now()},hold:function(){return ST().hold||300},insp:function(){return!!ST().insp},
      can:canStart,ch:smChanged,done:smDone,buzz:function(ms){try{TCA.buzz(ms)}catch(e){}},cue:smCue,started:function(){try{TCA.buzz(25)}catch(e){}}});
    SES.onChange=onSes;
    try{localStorage.setItem('tca_duel_cur',JSON.stringify({id:id,at:Date.now()}))}catch(e){}
    await Media.open();
    SES.start();
    LINK=new Link(SES,{ice:iceList(DUEL_CFG),onTrack:function(st){var v=$('dlRv');if(v){v.srcObject=st;v.play&&v.play().catch(function(){})}var o2=$('dlRo');if(o2)o2.style.display='none'},onState:function(){render()}});
    LINK.q=QUAL[Media.qual];LINK.setLocal(Media.stream);LINK.start();
    showDuel()
  }catch(e){
    if(SES){try{SES.close()}catch(x){}SES=null}Media.close();
    toast(e&&e.message==='notlive'?'This duel is over':'Could not open the duel ('+((e&&e.code)||(e&&e.message)||'error')+')');
    if(isOpen())lobby()}}

/* ---------------------------------------------------------------- duel screen */
function showDuel(){
  V='duel';SHOWN={r:0,pz:''};LASTCUR=0;PBUILT=false;LASTSIG='';ST_SENT='';
  var opp=xs(SES.oppName),me=xs(SES.myName);
  setBody('',null);
  var top=$('dlTR');top.innerHTML='';
  var rec=el('span','dlRec','<i></i><span id="dlRt">REC 0:00</span>');rec.id='dlRecI';top.appendChild(rec);
  var hb=el('button','dlB','HISTORY');hb.onclick=function(){histOpen(currentHist(),true)};top.appendChild(hb);
  var lb=el('button','dlB red','LEAVE');lb.onclick=function(){askLeave()};top.appendChild(lb);
  var body=$('dlBd');body.style.padding='0';body.style.display='flex';body.style.flexDirection='column';
  body.innerHTML='<div class="dlSt" id="dlStat"></div><div style="flex:1;min-height:0;overflow-y:auto;padding:.3rem .6rem calc(.8rem + env(safe-area-inset-bottom,0px))" id="dlSc">'
  +'<div class="dlScr"><div class="tx" id="dlScT"></div><div class="pic" id="dlScP"></div></div>'
  +'<div class="dlCams"><div class="dlCam me"><video id="dlLv" class="mir" autoplay playsinline muted></video><div class="nm">'+me+' (YOU)</div><div class="off" id="dlLo"></div></div>'
  +'<div class="dlCam"><video id="dlRv" autoplay playsinline></video><div class="nm">'+opp+'</div><div class="off" id="dlRo">CONNECTING VIDEO...</div></div></div>'
  +'<div class="dlCtl"><button class="dlB" id="dlMic"></button><button class="dlB" id="dlFlip">\u21C4 FLIP</button><button class="dlB" id="dlQ"></button><button class="dlB" id="dlPz2"></button><button class="dlB" id="dlIn"></button><button class="dlB" id="dlRec"></button></div>'
  +'<div class="dlPan"><div class="dlP me" id="dlPm"></div><div class="dlP" id="dlPo"></div></div></div><div class="dlBan" id="dlBan"></div>';
  var lv=$('dlLv');if(Media.stream){lv.srcObject=Media.stream;lv.play&&lv.play().catch(function(){})}else $('dlLo').textContent=Media.err||'NO CAMERA';
  if(LINK&&LINK.remote&&LINK.remote.getTracks().length){$('dlRv').srcObject=LINK.remote;$('dlRo').style.display='none'}
  $('dlMic').onclick=function(){Media.setMic(!Media.mic);ctlLabels();SES.writePl({mic:Media.mic})};
  $('dlFlip').onclick=async function(){var ok=await Media.flip();if(!ok)toast('Could not switch the camera');else{LINK.setLocal(Media.stream);var l=$('dlLv');l.srcObject=Media.stream;l.className=Media.front?'mir':'';l.play&&l.play().catch(function(){})}ctlLabels()};
  $('dlQ').onclick=async function(){var k=Media.qual==='low'?'mid':Media.qual==='mid'?'high':'low';await Media.setQuality(k);LINK.applyQuality(QUAL[k]);ctlLabels();toast('Video quality: '+QUAL[k].name+(k==='low'?' (smoothest)':''))};
  $('dlPz2').onclick=puzzlePick;
  $('dlIn').onclick=function(){ST().insp=!ST().insp;TCA.persist();ctlLabels()};
  $('dlRec').onclick=recToggle;
  var pm=$('dlPm');
  ['pointerdown'].forEach(function(){});
  $('dlSc').addEventListener('pointerdown',function(e){var t=e.target.closest&&e.target.closest('#dlTmM');if(!t)return;e.preventDefault();try{t.setPointerCapture(e.pointerId)}catch(x){}SM.press();kick()});
  $('dlSc').addEventListener('pointerup',function(e){var t=e.target.closest&&e.target.closest('#dlTmM');if(!t)return;e.preventDefault();SM.release();kick()});
  $('dlSc').addEventListener('pointercancel',function(){SM.cancel();kick()});
  ctlLabels();render();kick()}

function ctlLabels(){
  var m=$('dlMic');if(!m)return;
  m.textContent='\uD83C\uDFA4 MIC '+(Media.mic?'ON':'OFF');m.classList.toggle('on',Media.mic);m.classList.toggle('red',!Media.mic);
  $('dlFlip').textContent='\u21C4 '+(Media.front?'FRONT':'BACK');$('dlFlip').disabled=!Media.stream;
  $('dlQ').textContent='VIDEO '+QUAL[Media.qual].name;
  $('dlPz2').textContent='PUZZLE '+pzName(SES.puzzle(SES.cur()));
  $('dlIn').textContent='INSP '+(ST().insp?'ON':'OFF');$('dlIn').classList.toggle('on',!!ST().insp);
  var r=$('dlRec');r.textContent=REC.on?'\u25A0 STOP REC':'\u25CF REC';r.classList.toggle('red',REC.on)}

function canStart(){
  if(!SES||!SES.room||SES.room.st!=='live')return false;
  var r=SES.cur();return!SES.myRes(r)}
function puzzlePick(){
  if(SM.busy()||SES.myRes(SES.cur())||SES.oppLive(SES.cur())!=='idle'||SES.oppRes(SES.cur())){toast('Change the puzzle between rounds');return}
  var ov=el('div','dlOv'),c=el('div','dlCard','<h3>PUZZLE FOR BOTH PLAYERS</h3><div class="dlChips" id="dlPk"></div><div class="btns"><button class="dlB" id="dlPc">CLOSE</button></div>');ov.appendChild(c);ROOT.appendChild(ov);
  var cur=SES.puzzle(SES.cur());
  TCA.puzzles.forEach(function(p){var b=el('button','dlB'+(p[0]===cur?' sel':''),xs(p[1]));b.onclick=function(){ov.remove();if(p[0]!==cur){ST().duelPuz=p[0];SES.setPuzzle(p[0]);toast('Puzzle: '+p[1])}};$('dlPk').appendChild(b)});
  $('dlPc').onclick=function(){ov.remove()}}

/* ---- timer glue ---- */
function mapSt(s){return s==='hold'||s==='insphold'?'hold':s==='ready'||s==='inspready'?'ready':s}
function smChanged(){
  var m=mapSt(SM.s);if(m===ST_SENT)return;ST_SENT=m;
  if(SES)SES.setState(m,SES.cur());
  kick()}
function smDone(ms,pen,auto){
  var r=SES.cur();ST_SENT='idle';
  SES.finish(r,ms,pen);
  if(auto)toast('DNF: no start within 17 seconds');
  render();kick()}
function smCue(n){try{TCA.beep(880,n===8?160:120)}catch(e){}}

function onSes(){
  if(!SES)return;
  var rm=SES.room;
  if(rm&&rm.st==='ended'&&rm.by!==ME){endedByOpp();return}
  var cur=SES.cur();
  if(cur!==LASTCUR){
    if(LASTCUR&&cur>LASTCUR){roundBanner(LASTCUR);SM.abort();ST_SENT=''}
    LASTCUR=cur}
  render();saveLater()}
function endedByOpp(){
  if(!SES||SES._ended)return;SES._ended=true;
  saveNow();
  var ov=el('div','dlOv'),c=el('div','dlCard','<h3>'+xs(SES.oppName)+' LEFT THE DUEL</h3><div class="dlNote">Your results are saved in PAST DUELS.</div><div class="btns"><button class="dlB" id="dlHv">HISTORY</button><button class="dlB go" id="dlOk">OK</button></div>');ov.appendChild(c);ROOT.appendChild(ov);
  $('dlHv').onclick=function(){ov.remove();histOpen(currentHist(),true,true)};$('dlOk').onclick=function(){ov.remove();leaveNow(false);lobby()}}

function roundBanner(r){
  var uids=SES.uids,rd=SES.rounds().filter(function(x){return x.r===r})[0];if(!rd||!rd.done)return;
  var me=SES.me,txt,col;
  if(rd.w==='draw'){txt='DRAW';col='#ffd27a'}else if(rd.w===me){txt='YOU WIN \uD83C\uDFC6';col='#7dffc0'}else{txt=xs(SES.oppName)+' WINS';col='#ffb0c0'}
  var a=rd.m[me],b=rd.m[SES.opp],d=$('dlBan');if(!d)return;
  d.innerHTML='<div style="border-color:'+col+';color:'+col+'">'+txt+'<br><small style="font-size:.75rem;color:#fff">'+fmtR(a)+'  vs  '+fmtR(b)+'</small></div>';
  d.classList.add('on');clearTimeout(BANT);BANT=setTimeout(function(){d.classList.remove('on')},2000);
  try{TCA.buzz(rd.w===me?60:30)}catch(e){}}

function leaveNow(announce){
  stopRecIfOn();
  var s=SES;SES=null;
  saveNowOf(s);
  if(LINK){try{LINK.close()}catch(e){}LINK=null}
  Media.close();cancelAnimationFrame(RAF);RAF=0;
  try{localStorage.removeItem('tca_duel_cur')}catch(e){}
  if(s)s.leave();
  V='lobby'}
function askLeave(){
  var ov=el('div','dlOv'),c=el('div','dlCard','<h3>LEAVE THE DUEL?</h3><div class="dlNote">Your friend is told that you left. Your rounds stay saved in PAST DUELS on this phone.</div><div class="btns"><button class="dlB" id="dlNo2">STAY</button><button class="dlB red" id="dlYes2">LEAVE</button></div>');ov.appendChild(c);ROOT.appendChild(ov);
  $('dlNo2').onclick=function(){ov.remove()};$('dlYes2').onclick=function(){ov.remove();leaveNow(true);lobby()}}

/* ---- drawing ---- */
function kick(){if(!RAF&&SES)RAF=requestAnimationFrame(loop)}
function loop(){
  RAF=0;if(!SES||V!=='duel'||!isOpen())return;
  SM.tick();
  var cur=SES.cur(),act=SM.busy()||SES.oppLive(cur)==='run'||SES.oppLive(cur)==='insp';
  paintTimers();
  if(act||SM.s!=='idle')RAF=requestAnimationFrame(loop)}
function paintTimers(){
  var tm=$('dlTmM'),to=$('dlTmO');if(!tm)return;
  var cur=SES.cur(),mr=SES.myRes(cur),s=SM.s,txt,sub='',cls='';
  if(mr){txt=fmtR(mr);sub=SES.oppRes(cur)?'ROUND DONE':'WAITING FOR '+SES.oppName.toUpperCase()}
  else if(s==='run'){var hide=ST().show==='hidden'||ST().hideTm;txt=hide?'...':ST().show==='sec'?String(Math.floor(SM.elapsed()/1000)):fmt(SM.elapsed());cls='run';sub='SOLVING'+(SM.pen===1?' \u00B7 +2':SM.pen===2?' \u00B7 DNF':'')}
  else if(s==='insp'||s==='insphold'||s==='inspready'){var e=SM.inspElapsed();txt=e<15?String(Math.max(Math.ceil(15-e),0)):'+2';cls=s==='insp'?(e>=12?'insp':'insp'):s==='insphold'?'hold':'ready';sub=s==='insphold'?'HOLD...':s==='inspready'?'RELEASE TO START':e>=15?'+2 \u00B7 DNF AT 17 S':'INSPECTION'}
  else if(s==='hold'){txt='0.00';cls='hold';sub='HOLD...'}
  else if(s==='ready'){txt='0.00';cls='ready';sub='RELEASE TO START'}
  else{txt='0.00';sub=ST().insp?'TAP TO START INSPECTION':'HOLD, RELEASE TO START'}
  setTm(tm,txt,sub,cls);
  /* the opponent's panel */
  var orr=SES.oppRes(cur),ol=SES.oppLive(cur),t2,s2='',c2='';
  if(orr){t2=mr?fmtR(orr):'DONE';s2=mr?'':'FINISHED';if(mr){var cmp=L.cmp(mr,orr);c2=cmp<0?'lose':cmp>0?'win':''}}
  else if(ol==='run'){t2=fmt(Date.now()-SES.oppSt.at);c2='run';s2='SOLVING'}
  else if(ol==='insp'){t2='INSP';c2='insp';s2='INSPECTION'}
  else if(ol==='ready'){t2='READY';c2='ready';s2='GET READY'}
  else if(ol==='hold'){t2='HOLD';c2='hold';s2='HOLDING'}
  else{t2='0.00';s2='WAITING'}
  if(orr&&mr){var cm=L.cmp(mr,orr);tm.classList.toggle('win',cm<0);tm.classList.toggle('lose',cm>0)}else{tm.classList.remove('win','lose')}
  setTm(to,t2,s2,c2)}
function setTm(e,t,s,c){var b=e.firstChild,sm=e.lastChild;if(b.textContent!==t)b.textContent=t;if(sm.textContent!==s)sm.textContent=s;if(e.dataset.c!==c){e.dataset.c=c;e.className='dlTm'+(c?' '+c:'')}}

function statsHtml(st){return'<div><small>AO5</small>'+(st.ao5===null?'--':fmtA(st.ao5))+'</div><div><small>AO12</small>'+(st.ao12===null?'--':fmtA(st.ao12))+'</div><div><small>BEST</small>'+(st.best===null?'--':fmt(st.best))+'</div><div><small>SOLVES</small>'+st.n+'</div><div><small>TOTAL</small>'+(st.total===null?'--':fmt(st.total))+'</div><div><small>MEAN</small>'+(st.mean===null?'--':fmtA(st.mean))+'</div>'}
var PBUILT=false,LASTSIG='';
function render(){
  if(!SES||V!=='duel'||!$('dlPm'))return;
  var rs=SES.rounds(),cur=SES.cur(),sc=L.score(rs,SES.uids),rm=SES.room||{};
  /* status line */
  var pr=SES.presence(LINK&&LINK.up()),pc=pr==='online'?'ok':pr==='away'||pr==='waiting'?'warn':'bad',
      pt=pr==='online'?'OPPONENT CONNECTED':pr==='away'?'OPPONENT AWAY':pr==='waiting'?'WAITING FOR OPPONENT':pr==='left'?'OPPONENT LEFT':'OPPONENT DISCONNECTED';
  var vt=LINK&&LINK.state==='connected'?'VIDEO LIVE':LINK&&(LINK.state==='failed'||LINK.state==='disconnected')?'VIDEO LOST':'VIDEO CONNECTING';
  var vc=vt==='VIDEO LIVE'?'ok':vt==='VIDEO LOST'?'bad':'warn';
  var net=navigator.onLine?'':'<span class="dlPill bad">YOU ARE OFFLINE</span>';
  $('dlStat').innerHTML='<span class="dlPill '+pc+'">\u25CF '+pt+'</span><span class="dlPill '+vc+'">'+vt+'</span>'+net+'<span class="dlPill">ROUND '+cur+'</span><span class="dlPill">YOU '+sc.w[SES.me]+' - '+sc.w[SES.opp]+' '+xs(SES.oppName.toUpperCase().slice(0,10))+'</span>'+(SES.err?'<span class="dlPill bad">'+xs(SES.err)+'</span>':'');
  /* scramble */
  var pz=SES.puzzle(cur);
  if(SHOWN.r!==cur||SHOWN.pz!==pz){SHOWN={r:cur,pz:pz};var s=SES.scramble(cur);SES._sc=s;
    $('dlScT').innerHTML='<small>ROUND '+cur+' \u00B7 '+xs(pzName(pz).toUpperCase())+' \u00B7 SAME FOR BOTH</small>'+xs(s.sc);
    var pb=$('dlScP');pb.innerHTML='';var pic=null;try{pic=TCA.duelPic(s.sc,s.puz)}catch(e){}if(pic)pb.appendChild(pic);
    ctlLabels();ST_SENT='';SM.abort()}
  /* panels (rebuilt only when the data changed) */
  var sig=[cur,rs.length,Object.keys(SES.res).map(function(k){var x=SES.res[k];return k+':'+x.t+':'+x.p}).join(','),pr,SES.oppName,Media.mic].join('|');
  if(sig!==LASTSIG||!PBUILT){LASTSIG=sig;PBUILT=true;panels(rs,cur,pr)}
  disc(pr,cur);
  var lo=$('dlLo');if(lo&&Media.stream)lo.textContent='';
  paintTimers();kick()}

function recent(uid,rs,mine){
  var list=rs.filter(function(x){return x.m[uid]}).map(function(x){return{r:x.r,x:x.m[uid],o:x.m[uid===SES.me?SES.opp:SES.me]}}).slice(-5).reverse(),h='<div class="dlRs"><h5>RECENT SOLVES</h5>';
  if(!list.length)h+='<div class="dlNote">No solves yet</div>';
  list.forEach(function(it){
    var w=it.o?(L.cmp(it.x,it.o)<0?' win':L.cmp(it.x,it.o)>0?' lose':''):'';
    h+='<div class="dlSv'+w+'"><span><em>'+it.r+'</em>'+fmtR(it.x)+'</span>'+(mine&&!it.x.f?'<button class="dlB'+(it.x.p===1?' on':'')+'" data-r="'+it.r+'" data-p="1">+2</button><button class="dlB'+(it.x.p===2?' red':'')+'" data-r="'+it.r+'" data-p="2">DNF</button>':(it.x.p?'<em>'+(it.x.p===1?'+2':'DNF')+(it.x.f?' (forced)':'')+'</em>':''))+'</div>'});
  return h+'</div>'}
function panels(rs,cur,pr){
  var pm=$('dlPm'),po=$('dlPo');
  var mst=L.stats(L.mine(rs,SES.me),TCA.aoOf),ost=L.stats(L.mine(rs,SES.opp),TCA.aoOf);
  pm.innerHTML='<div class="dlTm" id="dlTmM"><b>0.00</b><small></small></div>'+recent(SES.me,rs,true)+'<div class="dlSS">'+statsHtml(mst)+'</div>';
  po.innerHTML='<div class="dlTm" id="dlTmO"><b>0.00</b><small></small></div>'+recent(SES.opp,rs,false)+'<div class="dlSS">'+statsHtml(ost)+'</div>';
  Array.prototype.forEach.call(pm.querySelectorAll('button[data-r]'),function(b){b.onclick=function(){var r=+b.dataset.r,p=+b.dataset.p,x=SES.myRes(r);if(!x)return;SES.setPen(r,x.p===p?0:p)}})}
var DISC=null;
function disc(pr,cur){
  var show=pr==='gone'&&SES.room&&SES.room.st==='live';
  if(!show){if(DISC){DISC.remove();DISC=null}return}
  if(DISC)return;
  var can=!!SES.myRes(cur)&&!SES.oppRes(cur);
  DISC=el('div','dlOv');
  DISC.innerHTML='<div class="dlCard"><h3>'+xs(SES.oppName.toUpperCase())+' DISCONNECTED</h3><div class="dlNote">Their phone stopped answering. Wait for them to come back, or '+(can?'mark their solve DNF so the next scramble can start.':'finish your solve first, then you can mark their solve DNF.')+'</div><div class="btns"><button class="dlB" id="dlW">WAIT</button>'+(can?'<button class="dlB red" id="dlD">MARK DNF</button>':'')+'<button class="dlB" id="dlL">LEAVE</button></div></div>';
  ROOT.appendChild(DISC);
  var close=function(){if(DISC){DISC.remove();DISC=null}SES._discHide=Date.now()};
  $('dlW').onclick=function(){close();SES.oppSeenAt=Date.now()};   /* keep waiting: ask again later */
  if($('dlD'))$('dlD').onclick=function(){SES.markOppDnf(SES.cur());close();SES.oppSeenAt=Date.now();toast('Marked DNF')};
  $('dlL').onclick=function(){close();leaveNow(true);lobby()}}

/* ---------------------------------------------------------------- history */
function currentHist(){
  var rs=SES.rounds(),out=[];
  rs.forEach(function(x){var s=SES.scramble(x.r),z=(x.m[SES.me]&&x.m[SES.me].z)||(x.m[SES.opp]&&x.m[SES.opp].z)||s.puz;
    var sc=z===s.puz?s.sc:L.scramble({seed:SES.room.seed,pzs:(function(){var o={};o[x.r]=z;return o})()},x.r,scrFn).sc;
    out.push({r:x.r,puz:z,sc:sc,a:x.m[SES.uids[0]]?{t:x.m[SES.uids[0]].t,p:x.m[SES.uids[0]].p}:null,b:x.m[SES.uids[1]]?{t:x.m[SES.uids[1]].t,p:x.m[SES.uids[1]].p}:null})});
  var n={};n[SES.me]=SES.myName;n[SES.opp]=SES.oppName;
  return{id:SES.id,ts:Date.now(),uids:SES.uids,n:n,me:SES.me,rounds:out}}
function normRounds(h){return h.rounds.map(function(r){var m={};if(r.a)m[h.uids[0]]=r.a;if(r.b)m[h.uids[1]]=r.b;
  var w=null;if(r.a&&r.b){var c=L.cmp(r.a,r.b);w=c===0?'draw':c<0?h.uids[0]:h.uids[1]}return{r:r.r,puz:r.puz,sc:r.sc,m:m,w:w,done:!!(r.a&&r.b)}})}
function histOpen(h,inDuel,final){
  var rs=normRounds(h),sc=L.score(rs.map(function(x){return{done:x.done,w:x.w}}),h.uids),o=h.uids.filter(function(u){return u!==h.me})[0];
  var ov=el('div','dlOv');ov.style.alignItems='stretch';ov.style.padding='0';ov.id='dlHist';
  var c=el('div','dlCard');c.style.cssText='max-width:none;border-radius:0;height:100%;max-height:none;padding:calc(.7rem + env(safe-area-inset-top,0px)) .7rem .7rem';
  var html='<div style="display:flex;align-items:center;gap:.5rem"><h3 style="flex:1;margin:0">DUEL HISTORY</h3><button class="dlB go" id="dlHc">'+(inDuel?'\u2190 BACK TO DUEL':'\u2190 CLOSE')+'</button></div>'
   +'<div class="dlBox" style="margin-top:.6rem"><div class="dlScore"><div>'+sc.w[h.me]+'<small>'+xs(h.n[h.me]||'YOU')+'</small></div><div style="font-size:1rem;color:#9db8ff">-</div><div>'+sc.w[o]+'<small>'+xs(h.n[o]||'OPPONENT')+'</small></div></div><div class="dlNote" style="text-align:center;margin-top:.3rem">'+sc.rounds+' rounds \u00B7 '+sc.draws+' draws \u00B7 total score = rounds won</div></div>';
  if(!rs.length)html+='<div class="dlNote">No rounds yet. Solve with your friend and every round appears here.</div>';
  else{html+='<div class="dlH" style="cursor:default;color:#9db8ff;font-size:.6rem;letter-spacing:.1em"><span class="n">#</span><span class="t">YOU</span><span class="t">'+xs((h.n[o]||'OPP').toUpperCase().slice(0,8))+'</span><span class="z">PUZZLE</span></div>';
    rs.slice().reverse().forEach(function(r){var mine=r.m[h.me],theirs=r.m[o];
      html+='<div class="dlH" data-r="'+r.r+'"><span class="n">'+r.r+'</span><span class="t'+(r.w===h.me?' w':'')+'">'+fmtR(mine)+(r.w===h.me?' \uD83C\uDFC6':'')+'</span><span class="t'+(r.w===o?' w':'')+'">'+fmtR(theirs)+(r.w===o?' \uD83C\uDFC6':'')+'</span><span class="z">'+xs(pzName(r.puz))+'</span></div>'})}
  c.innerHTML=html;ov.appendChild(c);ROOT.appendChild(ov);
  $('dlHc').onclick=function(){ov.remove();if(final){leaveNow(false);lobby()}};
  Array.prototype.forEach.call(c.querySelectorAll('.dlH[data-r]'),function(row){row.onclick=function(){var r=rs.filter(function(x){return x.r===+row.dataset.r})[0];if(r)solveOpen(r,h,o)}})}
function solveOpen(r,h,o){
  var ov=el('div','dlOv');ov.style.zIndex='9';var mine=r.m[h.me],theirs=r.m[o];
  var win=r.w==='draw'?'DRAW':r.w===h.me?'YOU WON THIS ROUND':r.w?xs(h.n[o]||'OPPONENT')+' WON THIS ROUND':'NOT FINISHED';
  var c=el('div','dlCard','<h3>ROUND '+r.r+' \u00B7 '+xs(pzName(r.puz).toUpperCase())+'</h3><div class="dlNote" style="color:#ffd27a;font-weight:800;margin-bottom:.4rem">'+win+'</div>'
   +'<div style="display:flex;gap:.5rem;text-align:center"><div class="dlBox" style="flex:1;margin:0"><small class="dlNote">'+xs(h.n[h.me]||'YOU')+'</small><div style="font-size:1.4rem;font-weight:900">'+fmtR(mine)+'</div></div><div class="dlBox" style="flex:1;margin:0"><small class="dlNote">'+xs(h.n[o]||'OPPONENT')+'</small><div style="font-size:1.4rem;font-weight:900">'+fmtR(theirs)+'</div></div></div>'
   +'<div class="dlNote" style="margin-top:.5rem">SCRAMBLE</div><div style="font-size:.82rem;font-weight:700;white-space:pre-wrap;word-break:break-word" id="dlHs"></div><div id="dlHp"></div><div class="btns"><button class="dlB go" id="dlHx">CLOSE</button></div>');
  ov.appendChild(c);ROOT.appendChild(ov);$('dlHs').textContent=r.sc;
  var pic=null;try{pic=TCA.duelPic(r.sc,r.puz)}catch(e){}if(pic)$('dlHp').appendChild(pic);
  $('dlHx').onclick=function(){ov.remove()}}

/* ---- saved on this phone: PAST DUELS ---- */
function hist(){try{return JSON.parse(localStorage.getItem(HIST_KEY)||'[]')||[]}catch(e){return[]}}
function saveNowOf(s){
  if(!s||!s.room)return;
  var save=SES;
  try{SES=s;var h=currentHist();if(!h.rounds.length)return;
    var a=hist().filter(function(x){return x.id!==h.id});a.unshift(h);a=a.slice(0,30);
    localStorage.setItem(HIST_KEY,JSON.stringify(a))}catch(e){}finally{SES=save}}
function saveNow(){saveNowOf(SES)}
function saveLater(){if(SAVET)return;SAVET=setTimeout(function(){SAVET=0;if(SES)saveNow()},2500)}
function drawPast(){
  var b=$('dlPd');if(!b)return;var a=hist();
  if(!a.length){b.innerHTML='<div class="dlNote">No duels yet. They are saved here after you play.</div>';return}
  b.innerHTML='';
  a.forEach(function(h){var o=h.uids.filter(function(u){return u!==h.me})[0],rs=normRounds(h),sc=L.score(rs.map(function(x){return{done:x.done,w:x.w}}),h.uids);
    var row=el('div','dlRow','<b>vs '+xs(h.n[o]||'?')+'<small>'+new Date(h.ts).toLocaleString()+' \u00B7 '+sc.rounds+' rounds</small></b><span style="font-weight:900;font-size:1.05rem">'+sc.w[h.me]+' - '+sc.w[o]+'</span>');
    row.style.cursor='pointer';row.onclick=function(){histOpen(h,false)};b.appendChild(row)})}

/* ---------------------------------------------------------------- recording of the whole screen (the phone itself does it, with sound) */
function recUI(on){
  REC.on=on;clearInterval(REC.tk);var i=$('dlRecI');
  if(on){REC.t0=Date.now();var f=function(){var t=Math.floor((Date.now()-REC.t0)/1000),e=$('dlRt');if(e)e.textContent='REC '+Math.floor(t/60)+':'+('0'+t%60).slice(-2)};f();REC.tk=setInterval(f,500);if(i)i.classList.add('on')}
  else if(i)i.classList.remove('on');
  if(SES&&$('dlRec'))ctlLabels()}
function recToggle(){
  var n=window.CubeNative;
  if(REC.on){if(n&&n.scrRec)n.scrRec(false);else webRecStop();return}
  if(n&&n.scrRec){n.scrRec(true);toast('Allow screen recording when your phone asks')}
  else if(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia)webRecStart();
  else toast('Screen recording needs the Android app')}
function stopRecIfOn(){if(!REC.on)return;var n=window.CubeNative;if(n&&n.scrRec)n.scrRec(false);else webRecStop()}
/* the Android app answers here: rec, saved:<where>, error:<why>, denied */
var oldScr=window.tcaScr;
window.tcaScr=function(st){st=String(st||'');
  if(st==='rec')recUI(true);
  else if(st==='denied'){recUI(false);toast('Screen recording was not allowed')}
  else if(st.indexOf('saved:')===0){recUI(false);toast('Video saved: '+st.slice(6))}
  else if(st.indexOf('error:')===0){recUI(false);toast(st.slice(6))}
  else if(st==='recoff')recUI(false);
  else if(oldScr)oldScr(st)};
/* browsers (web app): screen + microphone to a file you download. Not available in the Android WebView, which uses the native recorder above. */
var WR=null;
async function webRecStart(){
  try{
    var disp=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true}),tracks=disp.getTracks().slice();
    try{var mic=await navigator.mediaDevices.getUserMedia({audio:true});mic.getAudioTracks().forEach(function(t){tracks.push(t)})}catch(e){}
    var ms=new MediaStream(tracks),ch=[],mr=new MediaRecorder(ms,{mimeType:MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')?'video/webm;codecs=vp8,opus':'video/webm'});
    mr.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
    mr.onstop=function(){tracks.forEach(function(t){t.stop()});var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(ch,{type:'video/webm'}));a.download='TCA-duel-'+Date.now()+'.webm';document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500);recUI(false);toast('Video saved to your downloads')};
    disp.getVideoTracks()[0].onended=function(){if(mr.state!=='inactive')mr.stop()};
    mr.start(1000);WR=mr;recUI(true)
  }catch(e){toast('Screen recording was not allowed')}}
function webRecStop(){if(WR&&WR.state!=='inactive')WR.stop();WR=null}

/* ---------------------------------------------------------------- keys, back button, other timers */
function isBtn(e){if(e.code==='Space'||e.key===' ')return true;try{var ks=ST().keys,k=e.code||e.key;return!!(ks&&ks.indexOf(k)>=0)}catch(x){return false}}
window.addEventListener('keydown',function(e){
  if(!isOpen()||V!=='duel'||!SM)return;
  var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
  e.stopPropagation();
  if(e.key==='Escape'){SM.cancel();return}
  if(e.repeat){e.preventDefault();return}
  if(isBtn(e)){e.preventDefault();SM.press();kick();return}
  if(SM.s==='run'){e.preventDefault();SM.press();kick()}},true);
window.addEventListener('keyup',function(e){if(!isOpen()||V!=='duel'||!SM)return;e.stopPropagation();if(isBtn(e)){e.preventDefault();SM.release();kick()}},true);
window.addEventListener('blur',function(){if(SM&&SES)SM.cancel()});
document.addEventListener('visibilitychange',function(){if(!SES)return;if(document.hidden){SM.cancel();SES.setAway(true)}else{SES.setAway(false);render()}});
window.addEventListener('online',function(){if(SES)render()});window.addEventListener('offline',function(){if(SES)render()});
var oldBack=window.tcaBack;
window.tcaBack=function(){
  if(isOpen()){
    var ov=ROOT.querySelectorAll('.dlOv');if(ov.length){ov[ov.length-1].remove();return'y'}
    if(V==='duel'){askLeave();return'y'}
    if(V==='wait'){var b=$('dlTR')&&$('dlTR').firstChild;if(b)b.click();return'y'}
    close();return'y'}
  return oldBack?oldBack():'n'};
/* a Stackmat / GAN timer must not drive the hidden main timer while a duel is open */
var oldDev=window.tcaDev;
window.tcaDev=function(ev,ms){if(isOpen()&&(ev==='hold'||ev==='ready'||ev==='cancel'||ev==='run'||ev==='stop'||ev==='reset'))return;if(oldDev)return oldDev(ev,ms)};

window.TCA_DUEL={open:open,close:close,isOpen:isOpen,busy:function(){return!!SES},back:function(){return window.tcaBack()==='y'}};
})();
