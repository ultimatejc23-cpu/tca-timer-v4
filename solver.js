/* TCA TIMER - CUBE SOLVER (v2.18). Fully offline, no libraries, nothing is sent online.
   Tap the colours of your own puzzle (3x3 or 2x2), the app checks them and then solves the puzzle SLOWLY, one move at a time,
   so you can follow it with your hands. It reuses the offline engine of AI BATTLE (battle.js). */
(function(){
'use strict';
var NAMES6=['WHITE','RED','GREEN','YELLOW','ORANGE','BLUE'];
var HEX=['#f6f6f1','#d8222d','#12b455','#ffd10a','#ff7a10','#1b5fe0'];
var FACE_L='URFDLB';
var FN={U:'TOP',D:'BOTTOM',L:'LEFT',R:'RIGHT',F:'FRONT',B:'BACK'};
var E=null;
function eng(){if(!E&&window.TCA_BATTLE)E=window.TCA_BATTLE.engine;return E}

/* ====================================================================== 2x2 SOLVER (runs inside the worker too, so it must stay self contained)
   The 2x2 is the 8 corners of the engine cube. The back-bottom-left corner never moves (U, R, F turns only), so 7 corners are free:
   5040 arrangements x 729 twists = 3,674,160 states. One breadth first search from the solved state gives the exact distance of every
   state, then we walk down the table: the answer is a shortest solution (at most 11 turns). */
function SOLVE2(E,cube){
  var PC=E.PIECES,SN=E.SN,i,j,m,C=[],pieceOfRef=[];
  PC.forEach(function(p){if(p.t==='c')C.push(p);p.refs.forEach(function(r){pieceOfRef[r]=p})});
  var fx=-1;for(i=0;i<8;i++)if(C[i].pos.join()==='-1,-1,-1')fx=i;
  var ord=C.map(function(p){var u=0,k;for(k=0;k<3;k++){var f=Math.floor(p.refs[k]/9);if(f===0||f===3)u=k}
    var a=(u+1)%3,b=(u+2)%3,n0=SN[p.refs[u]],n1=SN[p.refs[a]],n2=SN[p.refs[b]];
    var cr=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]];
    return (n0[0]*cr[0]+n0[1]*cr[1]+n0[2]*cr[2])>0?[u,a,b]:[u,b,a]});
  function cs(cu){var cp=[],co=[];
    for(i=0;i<8;i++){var p=C[i];cp.push(C.indexOf(pieceOfRef[cu.cur[p.refs[0]]]));
      var k=0;for(j=0;j<3;j++){var f=Math.floor(cu.cur[p.refs[j]]/9);if(f===0||f===3)k=j}
      co.push(ord[i].indexOf(k))}
    return{cp:cp,co:co}}
  var MV=['U',"U'",'U2','R',"R'",'R2','F',"F'",'F2'],src=[],dco=[];
  for(m=0;m<9;m++){var s=cs(new E.Cube().move(MV[m]));src.push(s.cp);dco.push(s.co)}
  var T=SOLVE2.T;
  if(!T){
    T={};var perms=[],pm=Object.create(null),idp=[0,1,2,3,4,5,6,7],qi,np,k;
    perms.push(idp);pm[idp.join('')]=0;
    for(qi=0;qi<perms.length;qi++){var p=perms[qi];for(m=0;m<9;m++){np=[];for(i=0;i<8;i++)np.push(p[src[m][i]]);k=np.join('');if(!(k in pm)){pm[k]=perms.length;perms.push(np)}}}
    var NP=perms.length,MPt=[];
    for(m=0;m<9;m++){var a=new Int16Array(NP);for(qi=0;qi<NP;qi++){np=[];for(i=0;i<8;i++)np.push(perms[qi][src[m][i]]);a[qi]=pm[np.join('')]}MPt.push(a)}
    var FP=[];for(i=0;i<8;i++)if(i!==fx)FP.push(i);
    function oriIdx(o){var v=0,q=1;for(var z=0;z<6;z++){v+=o[FP[z]]*q;q*=3}return v}
    function oriDec(v){var o=[0,0,0,0,0,0,0,0],sum=0;for(var z=0;z<6;z++){o[FP[z]]=v%3;sum+=v%3;v=(v-v%3)/3}o[FP[6]]=(3-sum%3)%3;return o}
    var MOt=[];
    for(m=0;m<9;m++){var b=new Int16Array(729);for(var oi=0;oi<729;oi++){var o=oriDec(oi),no=[];for(i=0;i<8;i++)no.push((o[src[m][i]]+dco[m][i])%3);b[oi]=oriIdx(no)}MOt.push(b)}
    var dist=new Uint8Array(NP*729).fill(255),q=new Int32Array(NP*729),h=0,t=1;dist[0]=0;q[0]=0;
    while(h<t){var s0=q[h++],pi=(s0/729)|0,oj=s0-pi*729,d=dist[s0]+1;
      for(m=0;m<9;m++){var s1=MPt[m][pi]*729+MOt[m][oj];if(dist[s1]===255){dist[s1]=d;q[t++]=s1}}}
    T={pm:pm,MPt:MPt,MOt:MOt,dist:dist,oriIdx:oriIdx};SOLVE2.T=T}
  var st=cs(cube),pi0=T.pm[st.cp.join('')];
  if(pi0===undefined||st.co[fx]!==0)return null;
  var sum=0;for(i=0;i<8;i++)sum+=st.co[i];if(sum%3!==0)return null;
  var pi=pi0,oi=T.oriIdx(st.co),d0=T.dist[pi*729+oi],out=[];
  if(d0===255)return null;
  while(d0>0){var moved=false;
    for(m=0;m<9;m++){var p2=T.MPt[m][pi],o2=T.MOt[m][oi];if(T.dist[p2*729+o2]===d0-1){out.push({m:MV[m],ph:'SOLUTION'});pi=p2;oi=o2;d0--;moved=true;break}}
    if(!moved)return null}
  return out}

/* ====================================================================== colours -> engine cube (with a friendly check)
   st: 54 numbers, the colour (0-5 = face of its centre) of every sticker in the engine order (U R F D L B, 9 each, row by row).
   Returns {cube} or {err:[texts],bad:{stickerIndex:1}}. opt.two = 2x2 (edges and centres are filled in as solved, no permutation parity rule). */
function toCube(st,opt){
  opt=opt||{};var En=eng(),PC=En.PIECES,SN=En.SN,i,j,k,errs=[],bad={};
  var missing=0;for(i=0;i<54;i++)if(st[i]<0||st[i]===undefined){missing++;bad[i]=1}
  if(missing)return{err:['Colour every sticker first. '+missing+' still empty.'],bad:bad};
  var pieceOfRef=[];PC.forEach(function(p,ix){p.refs.forEach(function(r){pieceOfRef[r]=ix})});
  var per=opt.two?4:9,cnt=[0,0,0,0,0,0],wrongCnt=false;
  if(opt.two){for(i=0;i<54;i++){if(PC[pieceOfRef[i]].t==='c')cnt[st[i]]++}}else for(i=0;i<54;i++)cnt[st[i]]++;
  for(i=0;i<6;i++)if(cnt[i]!==per){errs.push(NAMES6[i]+' has '+cnt[i]+' stickers, but it must have exactly '+per+'.');wrongCnt=true}
  if(wrongCnt)return{err:errs,bad:{},cnt:cnt};
  var keyHome={};PC.forEach(function(p,ix){if(p.t==='m')return;keyHome[p.refs.map(function(r){return Math.floor(r/9)}).sort().join()]=ix});
  var cur=new Uint8Array(54),used={};
  PC.forEach(function(p,ix){
    if(p.t==='m'){cur[p.refs[0]]=p.refs[0];return}
    var cols=p.refs.map(function(r){return st[r]}),key=cols.slice().sort().join(),q=keyHome[key];
    if(q===undefined){p.refs.forEach(function(r){bad[r]=1});errs.push('A '+(p.t==='e'?'2':'3')+'-colour piece ('+cols.map(function(c){return NAMES6[c]}).join(' + ')+') cannot exist on a real cube (two touching stickers can never be the same colour or opposite colours).');return}
    (used[q]=used[q]||[]).push(ix);
    cols.forEach(function(c,n){var hr=PC[q].refs.filter(function(r){return Math.floor(r/9)===c})[0];cur[p.refs[n]]=hr})});
  Object.keys(used).forEach(function(q){if(used[q].length>1){used[q].forEach(function(ix){PC[ix].refs.forEach(function(r){bad[r]=1})});
    errs.push('The same piece ('+PC[q].refs.map(function(r){return NAMES6[Math.floor(r/9)]}).join(' + ')+') shows up '+used[q].length+' times. Every piece exists only once.')}});
  if(errs.length)return{err:dedupe(errs),bad:bad};
  /* twists, flips and permutation parity */
  var corners=[],edges=[];PC.forEach(function(p,ix){if(p.t==='c')corners.push(ix);else if(p.t==='e')edges.push(ix)});
  var ord={};corners.forEach(function(ix){var p=PC[ix],u=0;for(k=0;k<3;k++){var f=Math.floor(p.refs[k]/9);if(f===0||f===3)u=k}
    var a=(u+1)%3,b=(u+2)%3,n0=SN[p.refs[u]],n1=SN[p.refs[a]],n2=SN[p.refs[b]];
    var cr=[n1[1]*n2[2]-n1[2]*n2[1],n1[2]*n2[0]-n1[0]*n2[2],n1[0]*n2[1]-n1[1]*n2[0]];
    ord[ix]=(n0[0]*cr[0]+n0[1]*cr[1]+n0[2]*cr[2])>0?[u,a,b]:[u,b,a]});
  var tw=0,fl=0,cperm=[],eperm=[];
  corners.forEach(function(ix){var p=PC[ix],h=pieceOfRef[cur[p.refs[0]]];cperm.push(corners.indexOf(h));
    var kk=0;for(j=0;j<3;j++){var f=Math.floor(cur[p.refs[j]]/9);if(f===0||f===3)kk=j}tw+=ord[ix].indexOf(kk)});
  edges.forEach(function(ix){var p=PC[ix],h=pieceOfRef[cur[p.refs[0]]];eperm.push(edges.indexOf(h));
    /* standard edge orientation: the piece's good colour (U/D colour, else F/B colour) must sit on the position's good slot (U/D face, else F/B face) */
    var hf=PC[h].refs.map(function(r){return Math.floor(r/9)}),pg=(hf.indexOf(0)>=0||hf.indexOf(3)>=0)?[0,3]:[2,5];
    var pf=p.refs.map(function(r){return Math.floor(r/9)}),sg=(pf.indexOf(0)>=0||pf.indexOf(3)>=0)?[0,3]:[2,5],kk=0,sl=0;
    for(j=0;j<2;j++){if(pg.indexOf(Math.floor(cur[p.refs[j]]/9))>=0)kk=j;if(sg.indexOf(pf[j])>=0)sl=j}
    fl+=kk===sl?0:1});
  function parity(a){var seen=[],par=0;for(var z=0;z<a.length;z++){if(seen[z])continue;var l=0,y=z;while(!seen[y]){seen[y]=1;y=a[y];l++}par+=l-1}return par%2}
  if(tw%3!==0)errs.push('One corner is twisted. On a real cube the corners can never be turned alone, so check the corner colours you tapped.');
  if(!opt.two){
    if(fl%2!==0)errs.push('One edge is flipped. On a real cube a single edge can never be flipped alone, so check the edge colours you tapped.');
    if(parity(cperm)!==parity(eperm))errs.push('Two pieces look swapped. Check that you did not mix up two edges or two corners.')}
  if(errs.length)return{err:errs,bad:{}};
  var c=new En.Cube();c.cur.set(cur);return{cube:c}}
function dedupe(a){var o=[];a.forEach(function(x){if(o.indexOf(x)<0)o.push(x)});return o.slice(0,4)}

/* 2x2 colours (24, own colours) -> a 54 face list of the engine frame + the colour scheme found from the back-bottom-left corner */
var ID2=[];(function(){for(var f=0;f<6;f++)for(var r=0;r<2;r++)for(var c=0;c<2;c++)ID2.push(f*9+r*6+c*2)})();
function twoTo54(st2){
  var En=eng(),SP=En.SP,dlb=[];for(var i=0;i<54;i++)if(SP[i].join()==='-1,-1,-1')dlb.push(i);
  var col={};dlb.forEach(function(id){col[Math.floor(id/9)]=st2[ID2.indexOf(id)]});
  var cD=col[3],cL=col[4],cB=col[5];
  if(cD<0||cL<0||cB<0)return{err:['Colour all 24 stickers first.']};
  var opp=function(c){return(c+3)%6};
  var scheme=[opp(cD),opp(cL),opp(cB),cD,cL,cB];   /* face index -> the colour that belongs on it */
  var okc=true,seen={};scheme.forEach(function(c){if(seen[c])okc=false;seen[c]=1});
  if(!okc)return{err:['The three colours of the back-bottom-left corner must be three different colours that are not opposite each other (white-yellow, red-orange and green-blue are opposites).'],bad:{}};
  var faceOf={};scheme.forEach(function(c,f){faceOf[c]=f});
  var st=new Array(54);for(i=0;i<54;i++)st[i]=Math.floor(i/9);
  for(var j=0;j<24;j++){if(st2[j]<0)return{err:['Colour all 24 stickers first.']};st[ID2[j]]=faceOf[st2[j]]}
  return{st:st,scheme:scheme}}

/* ====================================================================== the screen */
var ROOT=null,built=false,G=null;
var KEY='tca_solver_v1';
function $(id){return document.getElementById(id)}
function toast(m){try{if(window.TCA&&TCA.toast)TCA.toast(m)}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.st3&&o.st3.length===54&&o.st2&&o.st2.length===24)return o}catch(e){}return null}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({p:G.p,st3:G.st3,st2:G.st2}))}catch(e){}}
function blank3(){var a=[];for(var i=0;i<54;i++)a.push(i%9===4?Math.floor(i/9):-1);return a}
function blank2(){var a=[];for(var i=0;i<24;i++)a.push(-1);return a}
function newG(){var o=load();G={p:o&&o.p==='2'?'2':'3',st3:o?o.st3:blank3(),st2:o?o.st2:blank2(),sel:0,mode:'in',errs:[],bad:{},sol:[],idx:0,start:null,cur:null,scheme:[0,1,2,3,4,5],auto:false,spd:3500,timer:0,reqId:0,list:false}}

/* ---- the folded-out picture ---- */
var POS=[[0,1],[1,2],[1,1],[2,1],[1,0],[1,3]];   /* U R F D L B -> row, column of the net */
function netHTML(n,cellFn,opt){
  opt=opt||{};var h='<div class="cs-net n'+n+'" style="--n:'+n+'">';
  for(var f=0;f<6;f++){
    h+='<div class="cs-f" style="grid-row:'+(POS[f][0]+1)+';grid-column:'+(POS[f][1]+1)+'"'+(opt.hlFace===f?' data-ar="'+esc(opt.arrow)+'"':'')+'><u>'+FACE_L[f]+'</u>';
    for(var r=0;r<n;r++)for(var c=0;c<n;c++){var i=f*n*n+r*n+c,cell=cellFn(i,f);
      h+='<i class="c'+(cell.cls?' '+cell.cls:'')+(opt.hlFace===f?' hl':'')+'" data-i="'+i+'" style="background:'+cell.bg+'">'+(cell.t||'')+'</i>'}
    h+='</div>'}
  return h+'</div>'}
function cellsIn(){
  var n=G.p==='3'?3:2,st=n===3?G.st3:G.st2;
  return netHTML(n,function(i,f){var c=st[i],fixed=n===3&&i%9===4;
    return{bg:c<0?'#1a2350':HEX[c],cls:(c<0?'empty':'')+(fixed?' fx':'')+(G.bad[n===3?i:ID2[i]]?' bad':''),t:fixed?'\u2022':''}})}
function cellsGuide(){
  var n=G.p==='3'?3:2,cu=G.cur.cur,mv=G.sol[G.idx],hl=-1,arrow='';
  if(mv){hl=FACE_L.indexOf(mv.m[0]);var sfx=mv.m.slice(1);arrow=sfx==="'"?'\u21BA':sfx==='2'?'\u21BB2':'\u21BB'}
  return netHTML(n,function(i){var id=n===3?i:ID2[i],home=Math.floor(cu[id]/9);return{bg:HEX[G.scheme[home]]}},{hlFace:hl,arrow:arrow})}

/* ---- text ---- */
function moveText(m){
  var f=FN[m[0]],s=m.slice(1);
  if(s==='2')return'Turn the '+f+' face a HALF turn (180\u00B0). Either direction is the same.';
  if(s==="'")return'Turn the '+f+' face a quarter turn COUNTER-CLOCKWISE.';
  return'Turn the '+f+' face a quarter turn CLOCKWISE.'}
var PHTIP={'CROSS':'Make the + cross on the BOTTOM face (the YELLOW side).','OLL':'Make the whole TOP face one colour (WHITE).','PLL':'Move the top pieces into their places.','SOLUTION':'Follow every move in order.'};
function phTip(n){return PHTIP[n]||(/^F2L/.test(n)?'Pair a corner with its edge and put the pair in the bottom two layers.':'')}
function phases(sol){var o=[],last=null;sol.forEach(function(s,i){if(!last||last.name!==s.ph){last={name:s.ph,from:i,n:0};o.push(last)}last.n++});return o}
function counts(){
  var n=G.p==='3'?3:2,st=n===3?G.st3:G.st2,c=[0,0,0,0,0,0];st.forEach(function(x){if(x>=0)c[x]++});return c}

/* ---- the solve (in a worker, so the screen stays smooth) ---- */
var WK=null,WKOK=false,WCB={},WID=0;
function initWorker(){
  try{
    var body='var ENGINE='+window.TCA_ENGINE_FN.toString()+';var SOLVE2='+SOLVE2.toString()+';var E=null;self.onmessage=function(ev){var d=ev.data;if(d.algs){self.TCA_ALGS=d.algs;E=ENGINE(self);E.prepAlgs();return}'+
      'var cu=new E.Cube();cu.cur.set(d.cur);var r=null;try{r=d.k===2?SOLVE2(E,cu):E.solveCFOP(cu)}catch(x){r=null}self.postMessage({id:d.id,sol:r})};';
    var url=URL.createObjectURL(new Blob([body],{type:'application/javascript'}));WK=new Worker(url);
    WK.onmessage=function(ev){var d=ev.data,cb=WCB[d.id];if(cb){delete WCB[d.id];cb(d.sol)}};
    WK.onerror=function(){WKOK=false;try{WK.terminate()}catch(e){}WK=null;var ks=Object.keys(WCB);ks.forEach(function(k){var cb=WCB[k];delete WCB[k];if(cb.args)syncSolve(cb.args,cb)})};
    WK.postMessage({algs:window.TCA_ALGS});WKOK=true}catch(e){WK=null;WKOK=false}}
function syncSolve(a,cb){setTimeout(function(){var r=null;try{var cu=new (eng().Cube)();cu.cur.set(a.cur);r=a.k===2?SOLVE2(eng(),cu):eng().solveCFOP(cu)}catch(x){r=null}cb(r)},40)}
function solveAsync(cur,k,cb){
  var id=++WID,done=false;function fin(r){if(done)return;done=true;delete WCB[id];cb(r)}
  var arr=Array.prototype.slice.call(cur);
  if(!WK&&!WKOK&&!solveAsync.w){solveAsync.w=1;initWorker()}
  if(WK&&WKOK){var f=function(r){fin(r)};f.args={cur:arr,k:k};WCB[id]=f;WK.postMessage({id:id,cur:arr,k:k});setTimeout(function(){if(!done)syncSolve({cur:arr,k:k},fin)},k===2?15000:12000)}
  else syncSolve({cur:arr,k:k},fin)}

function startSolve(){
  var En=eng();if(!En){toast('Cube Solver did not load');return}
  var n=G.p==='3'?3:2,res,scheme=[0,1,2,3,4,5];
  if(n===3)res=toCube(G.st3);
  else{var t=twoTo54(G.st2);if(t.err){G.errs=t.err;G.bad=t.bad||{};render();return}scheme=t.scheme;res=toCube(t.st,{two:true})}
  if(res.err){G.errs=res.err;G.bad=res.bad||{};
    if(n===2){var b2={};Object.keys(G.bad).forEach(function(id){var j=ID2.indexOf(+id);if(j>=0)b2[id]=1});G.bad=b2}
    render();return}
  G.errs=[];G.bad={};G.scheme=scheme;
  var cube=res.cube;
  if(n===2?cornersDone(cube):cube.solved()){G.errs=['Your '+(n===3?'cube':'2x2')+' is already solved. Nothing to do.'];render();return}
  G.mode='busy';G.start=cube.clone();var rid=++G.reqId;render();
  solveAsync(cube.cur,n,function(sol){
    if(rid!==G.reqId||G.mode!=='busy')return;
    if(!sol||!sol.length){G.mode='in';G.errs=['The solver could not solve this one. Most likely a colour was tapped wrongly. Check every face and try again.'];render();return}
    G.sol=sol;G.idx=0;G.cur=G.start.clone();G.mode='guide';G.auto=false;persist();render()})}
function cornersDone(cube){var En=eng(),i;for(i=0;i<54;i++){var p=En.PIECES[pieceIndexOf(i)];if(p.t==='c'&&Math.floor(cube.cur[i]/9)!==Math.floor(i/9))return false}return true}
function pieceIndexOf(r){var En=eng(),PC=En.PIECES;if(!pieceIndexOf.m){pieceIndexOf.m=[];PC.forEach(function(p,ix){p.refs.forEach(function(x){pieceIndexOf.m[x]=ix})})}return pieceIndexOf.m[r]}

/* ---- guide controls ---- */
function stopAuto(){G.auto=false;clearInterval(G.timer);G.timer=0}
function goTo(k){
  k=Math.max(0,Math.min(G.sol.length,k));
  G.cur=G.start.clone();for(var i=0;i<k;i++)G.cur.move(G.sol[i].m);G.idx=k}
function step(d){
  if(d>0&&G.idx<G.sol.length){G.cur.move(G.sol[G.idx].m);G.idx++}
  else if(d<0&&G.idx>0){G.idx--;G.cur.move(inv(G.sol[G.idx].m))}
  if(G.idx>=G.sol.length)stopAuto();
  render()}
function inv(m){var s=m.slice(1);return m[0]+(s===''?"'":s==="'"?'':'2')}
function toggleAuto(){
  if(G.auto){stopAuto();render();return}
  if(G.idx>=G.sol.length)goTo(0);
  G.auto=true;clearInterval(G.timer);G.timer=setInterval(function(){if(!ROOT||!ROOT.classList.contains('on')){stopAuto();return}step(1)},G.spd);render()}
function setSpeed(ms){G.spd=ms;if(G.auto){clearInterval(G.timer);G.timer=setInterval(function(){step(1)},G.spd)}render()}

/* ---- fill helpers ---- */
function fillFromScramble(txt){
  var En=eng(),cube=new En.Cube(),mv;
  try{mv=En.parseAlg(txt)}catch(e){toast('That scramble has a move the solver does not know');return false}
  if(!mv.length&&txt.trim()){toast('Type a scramble like R U R\' U\'');return false}
  cube.apply(mv);
  if(G.p==='3'){for(var i=0;i<54;i++)G.st3[i]=Math.floor(cube.cur[i]/9)}
  else{for(var j=0;j<24;j++)G.st2[j]=Math.floor(cube.cur[ID2[j]]/9)}
  G.errs=[];G.bad={};persist();return true}
function randScr(n){var f='URFDLB',o=[],l=-1,ll=-1,len=n===2?12:22,set=n===2?'URF':f;
  while(o.length<len){var x=set[Math.floor(Math.random()*set.length)],fi=f.indexOf(x);if(fi===l)continue;if(ll>=0&&fi%3===l%3&&fi%3===ll%3)continue;o.push(x+['','2',"'"][Math.floor(Math.random()*3)]);ll=l;l=fi}return o.join(' ')}

/* ---- render ---- */
function render(){
  if(!ROOT)return;var b=$('csBody'),h='';
  var n=G.p==='3'?3:2;
  ['3','2'].forEach(function(p){var e=$('csT'+p);if(e)e.classList.toggle('on',G.p===p)});
  if(G.mode==='busy'){
    b.innerHTML='<div class="cs-busy"><div class="cs-spin"></div><b>THINKING...</b><small>The AI is working out your solution. This stays on your phone, no internet.</small><button class="cs-btn" data-act="cancel">CANCEL</button></div>';return}
  if(G.mode==='in'){
    var cnt=counts(),per=n===3?9:4;
    h+='<div class="cs-hint">'+(n===3?'Hold the cube with the <b>WHITE centre on top</b> and the <b>GREEN centre in front</b>. Pick a colour below, then tap the stickers on the picture. The centres are fixed.':'Hold the 2x2 any way you like. Pick a colour, then tap the stickers. Letters show the face: <b>U</b> top, <b>F</b> front, <b>R</b> right, <b>L</b> left, <b>B</b> back, <b>D</b> bottom.')+'</div>';
    h+='<div class="cs-pal">';
    for(var c=0;c<6;c++)h+='<button class="cs-col'+(G.sel===c?' on':'')+(cnt[c]>per?' over':'')+'" data-act="col" data-c="'+c+'" style="--c:'+HEX[c]+'" aria-label="'+NAMES6[c]+'"><span>'+cnt[c]+'/'+per+'</span></button>';
    h+='</div>'+cellsIn();
    h+='<div class="cs-row"><button class="cs-btn sm" data-act="clear">CLEAR</button><button class="cs-btn sm" data-act="solved">SOLVED</button><button class="cs-btn sm" data-act="rand">RANDOM</button></div>';
    h+='<div class="cs-scr"><input id="csScr" type="text" placeholder="or type a scramble: R U R\' F2 ..." autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="cs-btn sm" data-act="fill">FILL</button></div>';
    if(G.errs.length){h+='<div class="cs-err">';G.errs.forEach(function(e){h+='<p>\u26A0 '+esc(e)+'</p>'});h+='</div>'}
    h+='<button class="cs-btn big" data-act="solve">SOLVE IT, STEP BY STEP</button>';
    h+='<div class="cs-note">Works offline. Every colour you tap is saved on this phone. The 4x4, 5x5, Pyraminx and Skewb solvers are coming in a next update.</div>';
    b.innerHTML=h;return}
  /* guide */
  var N=G.sol.length,mv=G.sol[G.idx],ph=phases(G.sol),curPh=mv?mv.ph:(G.sol[N-1]&&G.sol[N-1].ph);
  h+='<div class="cs-ph">';ph.forEach(function(p){var on=G.idx>=p.from&&G.idx<p.from+p.n,dn=G.idx>=p.from+p.n;h+='<button class="'+(on?'on':dn?'dn':'')+'" data-act="goto" data-k="'+p.from+'">'+esc(p.name)+(dn?' \u2713':'')+'</button>'});h+='</div>';
  h+=cellsGuide();
  if(mv){
    h+='<div class="cs-mv"><div class="cs-big">'+esc(mv.m.replace("'","\u2032"))+'</div><div class="cs-tx"><b>'+esc(moveText(mv.m))+'</b><small>'+esc(phTip(mv.ph))+'</small></div></div>';
    h+='<div class="cs-prog"><i style="width:'+(100*G.idx/N)+'%"></i></div><div class="cs-cnt">MOVE '+(G.idx+1)+' OF '+N+'</div>';
    var nx=G.sol.slice(G.idx+1,G.idx+5);
    if(nx.length){h+='<div class="cs-nx"><span>NEXT:</span>';nx.forEach(function(x){h+='<em>'+esc(x.m.replace("'","\u2032"))+'</em>'});h+='</div>'}
  }else{
    h+='<div class="cs-done"><b>SOLVED! \uD83C\uDF89</b><small>'+(n===3?'Your cube':'Your 2x2')+' should look just like the picture now.</small></div>'}
  h+='<div class="cs-ctl"><button class="cs-btn" data-act="back"'+(G.idx?'':' disabled')+'>\u25C0 BACK</button><button class="cs-btn gold" data-act="auto">'+(G.auto?'\u23F8 PAUSE':G.idx>=N?'\u21BB REPLAY':'\u25B6 AUTO')+'</button><button class="cs-btn" data-act="next"'+(G.idx<N?'':' disabled')+'>NEXT \u25B6</button></div>';
  h+='<div class="cs-spd"><span>AUTO SPEED</span>';[['SLOW',5500],['NORMAL',3500],['FAST',1800]].forEach(function(s){h+='<button class="'+(G.spd===s[1]?'on':'')+'" data-act="spd" data-ms="'+s[1]+'">'+s[0]+'</button>'});h+='</div>';
  h+='<div class="cs-row"><button class="cs-btn sm" data-act="edit">EDIT COLOURS</button><button class="cs-btn sm" data-act="list">'+(G.list?'HIDE':'SHOW')+' ALL MOVES</button></div>';
  if(G.list){h+='<div class="cs-all">';var last='';G.sol.forEach(function(s,i){if(s.ph!==last){h+='<div class="cs-lp">'+esc(s.ph)+'</div>';last=s.ph}h+='<button class="'+(i<G.idx?'dn':i===G.idx?'on':'')+'" data-act="goto" data-k="'+i+'">'+esc(s.m.replace("'","\u2032"))+'</button>'});h+='</div>'}
  h+='<div class="cs-note">'+(n===3?'Keep the cube held with WHITE on top and GREEN in front, exactly like when you tapped the colours. ':'Keep the 2x2 held exactly the way you held it when you tapped the colours. ')+'Lost your place? Tap EDIT COLOURS: it opens the colours of the current step, fix them and solve again.</div>';
  b.innerHTML=h}

/* ---- events ---- */
function onClick(e){
  var t=e.target;if(t.nodeType!==1)t=t.parentNode;
  var cell=t.closest&&t.closest('.cs-net .c');
  if(cell&&G.mode==='in'){
    var i=+cell.getAttribute('data-i'),n=G.p==='3'?3:2;
    if(n===3&&i%9===4){toast('Centres never move on a cube. They are fixed.');return}
    (n===3?G.st3:G.st2)[i]=G.sel;G.errs=[];G.bad={};persist();render();return}
  var a=t.closest&&t.closest('[data-act]');if(!a)return;
  var act=a.getAttribute('data-act');
  if(act==='col'){G.sel=+a.getAttribute('data-c');render()}
  else if(act==='clear'){if(G.p==='3')G.st3=blank3();else G.st2=blank2();G.errs=[];G.bad={};persist();render()}
  else if(act==='solved'){if(G.p==='3'){for(var i2=0;i2<54;i2++)G.st3[i2]=Math.floor(i2/9)}else{for(var j2=0;j2<24;j2++)G.st2[j2]=Math.floor(ID2[j2]/9)}G.errs=[];G.bad={};persist();render()}
  else if(act==='rand'){fillFromScramble(randScr(G.p==='3'?3:2));render()}
  else if(act==='fill'){var inp=$('csScr');if(inp&&fillFromScramble(inp.value))render()}
  else if(act==='solve')startSolve();
  else if(act==='cancel'){G.reqId++;G.mode='in';render()}
  else if(act==='next'){stopAuto();step(1)}
  else if(act==='back'){stopAuto();step(-1)}
  else if(act==='auto')toggleAuto();
  else if(act==='spd')setSpeed(+a.getAttribute('data-ms'));
  else if(act==='goto'){stopAuto();goTo(+a.getAttribute('data-k'));render()}
  else if(act==='list'){G.list=!G.list;render()}
  else if(act==='edit'){stopAuto();
    var n2=G.p==='3'?3:2;
    if(n2===3){for(var q=0;q<54;q++)G.st3[q]=Math.floor(G.cur.cur[q]/9)}
    else{for(var q2=0;q2<24;q2++)G.st2[q2]=G.scheme[Math.floor(G.cur.cur[ID2[q2]]/9)]}
    G.mode='in';G.errs=[];G.bad={};persist();render()}
  else if(act==='puz'){var p=a.getAttribute('data-p');if(p==='soon'){toast('Coming in a next update');return}if(p!==G.p){stopAuto();G.reqId++;G.p=p;G.mode='in';G.errs=[];G.bad={};persist();render()}}
  else if(act==='close')close()}

var CSS='\
#cs{position:fixed;inset:0;z-index:25;display:none;flex-direction:column;color:#eef4ff;font-family:system-ui,Roboto,"Segoe UI",sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;background:radial-gradient(120% 70% at 50% -10%,#14215a 0%,#070d26 45%,#02040c 100%);padding:env(safe-area-inset-top,0) env(safe-area-inset-right,0) env(safe-area-inset-bottom,0) env(safe-area-inset-left,0);touch-action:manipulation}\
#cs.on{display:flex}#cs *{box-sizing:border-box}\
:where(#cs) :where(button){font-family:inherit;font-size:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}\
.cs-hd{display:flex;align-items:center;gap:.6rem;padding:.55rem .7rem .4rem}\
.cs-x{width:2.3rem;height:2.3rem;border-radius:.8rem;border:1px solid rgba(120,160,255,.35)!important;display:flex;align-items:center;justify-content:center;background:rgba(10,20,60,.6)!important;font-size:1.1rem}\
.cs-ttl{line-height:1.1}.cs-ttl b{display:block;font-size:1.15rem;font-weight:900;letter-spacing:.16em;background:linear-gradient(90deg,#9dffd8,#4fd6ff 45%,#8d7bff);-webkit-background-clip:text;background-clip:text;color:transparent}\
.cs-ttl small{font-size:.55rem;letter-spacing:.16em;color:#7f90c4;font-weight:700}\
.cs-tabs{display:flex;gap:.35rem;padding:.2rem .7rem .45rem;overflow-x:auto;scrollbar-width:none}.cs-tabs::-webkit-scrollbar{display:none}\
.cs-tabs button{flex:none;padding:.38rem .8rem;border-radius:99px;font-weight:800;font-size:.7rem;letter-spacing:.08em;color:#8d9cc6;border:1px solid rgba(120,160,255,.25)!important;background:rgba(10,20,60,.5)!important}\
.cs-tabs button.on{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a;border-color:transparent!important}.cs-tabs button.soon{opacity:.5}\
#csBody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:.2rem .75rem 1.2rem;display:flex;flex-direction:column;align-items:center;gap:.65rem}\
#csBody>*{width:100%;max-width:30rem}\
.cs-hint,.cs-note{font-size:.7rem;line-height:1.45;color:#9fb0dd;text-align:center}.cs-note{font-size:.62rem;color:#6f80b4}.cs-hint b{color:#eef4ff}\
.cs-pal{display:flex;justify-content:center;gap:.5rem}\
.cs-col{position:relative;width:2.6rem;height:2.6rem;border-radius:50%;background:var(--c)!important;border:3px solid rgba(255,255,255,.15)!important;box-shadow:inset 0 -.3rem .5rem rgba(0,0,0,.25)}\
.cs-col.on{border-color:#fff!important;transform:scale(1.12);box-shadow:0 0 0 3px rgba(255,215,94,.7),inset 0 -.3rem .5rem rgba(0,0,0,.25)}\
.cs-col span{position:absolute;left:50%;bottom:-.95rem;transform:translateX(-50%);font-size:.55rem;font-weight:800;color:#8d9cc6;letter-spacing:.04em}.cs-col.over span{color:#ff6b86}\
.cs-net{display:grid;justify-content:center;margin:1rem auto .3rem;grid-template-columns:repeat(4,auto);grid-template-rows:repeat(3,auto);gap:.28rem;--cs:min(calc((100vw - 2.2rem) / 13.4),2.5rem)}\
.cs-net.n2{--cs:min(calc((100vw - 2.2rem) / 9.4),3.4rem)}\
.cs-f{position:relative;display:grid;grid-template-columns:repeat(var(--n),var(--cs));gap:.12rem;padding:.14rem;border-radius:.35rem;background:rgba(0,0,0,.35)}\
.cs-f u{position:absolute;top:-.62rem;left:.1rem;font-size:.5rem;font-weight:900;letter-spacing:.1em;color:#6f80b4;text-decoration:none}\
.cs-net .c{display:flex;align-items:center;justify-content:center;width:var(--cs);height:var(--cs);border-radius:.22rem;font-style:normal;font-size:.5rem;color:rgba(0,0,0,.45);box-shadow:inset 0 -.12rem .2rem rgba(0,0,0,.22),inset 0 .08rem .12rem rgba(255,255,255,.3)}\
.cs-net .c.empty{box-shadow:inset 0 0 0 1px rgba(120,160,255,.3)}.cs-net .c.bad{outline:2px solid #ff4d6d;outline-offset:-2px;animation:csb .8s ease-in-out infinite alternate}\
@keyframes csb{to{outline-color:#ffb3c0}}\
.cs-net .c.hl{outline:2px solid #fff;outline-offset:-2px;animation:csh .9s ease-in-out infinite alternate;z-index:1}@keyframes csh{from{filter:brightness(1)}to{filter:brightness(1.35);box-shadow:0 0 .5rem #fff}}\
.cs-f[data-ar]:after{content:attr(data-ar);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--cs)*1.9);font-weight:900;color:rgba(20,30,70,.8);text-shadow:0 0 .4rem rgba(255,255,255,.85);pointer-events:none}\
.cs-row,.cs-scr,.cs-ctl,.cs-spd{display:flex;gap:.5rem;justify-content:center;align-items:center}\
.cs-scr input{flex:1;min-width:0;padding:.55rem .7rem;border-radius:.7rem;border:1px solid rgba(120,160,255,.3);background:rgba(10,20,60,.7);color:#eef4ff;font:700 .78rem ui-monospace,Menlo,Consolas,monospace;-webkit-user-select:text;user-select:text}\
.cs-btn{padding:.7rem .9rem;border-radius:.85rem;font-weight:900;font-size:.78rem;letter-spacing:.08em;background:rgba(14,26,70,.9)!important;border:1px solid rgba(120,160,255,.35)!important;flex:1}\
.cs-btn.sm{flex:none;padding:.5rem .8rem;font-size:.68rem}.cs-btn.gold{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a;border-color:transparent!important}\
.cs-btn.big{padding:.95rem;font-size:.9rem;background:linear-gradient(180deg,#38e0a6,#12a67a)!important;color:#03221a;border-color:transparent!important;box-shadow:0 .3rem 1.2rem rgba(25,211,162,.25)}\
.cs-btn:disabled{opacity:.35}.cs-btn:active{filter:brightness(1.2)}\
.cs-err{padding:.55rem .7rem;border-radius:.8rem;background:rgba(255,77,109,.12);border:1px solid rgba(255,77,109,.4);font-size:.72rem;line-height:1.4;color:#ffc2cd}.cs-err p{margin:.15rem 0}\
.cs-busy{display:flex;flex-direction:column;align-items:center;gap:.7rem;padding:3rem 1rem;text-align:center}.cs-busy b{letter-spacing:.2em}.cs-busy small{color:#8d9cc6;font-size:.7rem;line-height:1.4}\
.cs-spin{width:3rem;height:3rem;border-radius:50%;border:4px solid rgba(120,160,255,.2);border-top-color:#4fd6ff;animation:css 0.9s linear infinite}@keyframes css{to{transform:rotate(360deg)}}\
.cs-ph{display:flex;gap:.3rem;overflow-x:auto;scrollbar-width:none;padding:.1rem 0}.cs-ph::-webkit-scrollbar{display:none}\
.cs-ph button{flex:none;padding:.3rem .65rem;border-radius:99px;font-size:.62rem;font-weight:800;letter-spacing:.08em;color:#8d9cc6;border:1px solid rgba(120,160,255,.25)!important}\
.cs-ph button.on{background:#4fd6ff!important;color:#021a24;border-color:transparent!important}.cs-ph button.dn{color:#19d3a2;border-color:rgba(25,211,162,.5)!important}\
.cs-mv{display:flex;align-items:center;gap:.8rem;padding:.7rem .8rem;border-radius:1rem;background:linear-gradient(180deg,rgba(20,36,90,.95),rgba(8,16,48,.95));border:1px solid rgba(120,160,255,.35)}\
.cs-big{flex:none;min-width:4.2rem;text-align:center;font:900 3rem/1 ui-monospace,Menlo,Consolas,monospace;color:#ffd75e;text-shadow:0 0 1rem rgba(255,215,94,.4)}\
.cs-tx b{display:block;font-size:.82rem;line-height:1.35}.cs-tx small{display:block;margin-top:.25rem;font-size:.66rem;color:#8d9cc6;line-height:1.35}\
.cs-prog{height:.3rem;border-radius:9px;background:rgba(120,160,255,.18);overflow:hidden}.cs-prog i{display:block;height:100%;background:linear-gradient(90deg,#4fd6ff,#19d3a2)}\
.cs-cnt{font-size:.6rem;letter-spacing:.16em;color:#8d9cc6;font-weight:800;text-align:center;margin-top:-.3rem}\
.cs-nx{display:flex;align-items:center;gap:.4rem;justify-content:center}.cs-nx span{font-size:.6rem;letter-spacing:.14em;color:#6f80b4;font-weight:800}\
.cs-nx em{font:800 .85rem ui-monospace,Menlo,Consolas,monospace;font-style:normal;padding:.2rem .5rem;border-radius:.5rem;background:rgba(255,255,255,.07)}\
.cs-done{text-align:center;padding:1rem;border-radius:1rem;background:rgba(25,211,162,.12);border:1px solid rgba(25,211,162,.5)}.cs-done b{display:block;font-size:1.3rem;letter-spacing:.12em;color:#19d3a2}.cs-done small{color:#9fe8d0;font-size:.7rem}\
.cs-spd span{font-size:.58rem;letter-spacing:.14em;color:#6f80b4;font-weight:800;margin-right:.2rem}\
.cs-spd button{padding:.3rem .65rem;border-radius:99px;font-size:.62rem;font-weight:800;letter-spacing:.08em;color:#8d9cc6;border:1px solid rgba(120,160,255,.25)!important}.cs-spd button.on{background:#ffd75e!important;color:#07102a;border-color:transparent!important}\
.cs-all{display:flex;flex-wrap:wrap;gap:.3rem;justify-content:center}.cs-lp{width:100%;font-size:.58rem;letter-spacing:.14em;color:#6f80b4;font-weight:800;margin-top:.3rem}\
.cs-all button{font:800 .8rem ui-monospace,Menlo,Consolas,monospace;padding:.3rem .5rem;border-radius:.5rem;background:rgba(255,255,255,.07)!important}.cs-all button.dn{color:#19d3a2;opacity:.7}.cs-all button.on{background:#ffd75e!important;color:#07102a}\
@media (max-height:560px) and (orientation:landscape){.cs-net{margin-top:.6rem}}';

function build(){
  if(built)return;built=true;newG();
  var st=document.createElement('style');st.id='tcaSolverCss';st.textContent=CSS;document.head.appendChild(st);
  ROOT=document.createElement('div');ROOT.id='cs';
  ROOT.innerHTML='<div class="cs-hd"><button class="cs-x" data-act="close" aria-label="Close">\u2715</button><div class="cs-ttl"><b>CUBE SOLVER</b><small>OFFLINE \u00B7 TAP YOUR COLOURS \u00B7 SOLVED SLOWLY</small></div></div>'+
    '<div class="cs-tabs"><button id="csT3" data-act="puz" data-p="3">3x3</button><button id="csT2" data-act="puz" data-p="2">2x2</button><button class="soon" data-act="puz" data-p="soon">4x4</button><button class="soon" data-act="puz" data-p="soon">5x5</button><button class="soon" data-act="puz" data-p="soon">PYRAMINX</button><button class="soon" data-act="puz" data-p="soon">SKEWB</button></div>'+
    '<div id="csBody"></div>';
  ROOT.addEventListener('click',onClick);
  document.body.appendChild(ROOT)}
function open(){
  if(!eng()){toast('Cube Solver did not load');return}
  build();
  try{if(window.cubeSetPaused)window.cubeSetPaused(true);if(window.xbgPause)window.xbgPause(true)}catch(e){}
  ROOT.classList.add('on');render()}
function close(){
  if(!ROOT)return;stopAuto();G.reqId++;if(G.mode==='busy')G.mode='in';
  ROOT.classList.remove('on');
  try{if(!document.documentElement.classList.contains('cam')&&window.cubeSetPaused)window.cubeSetPaused(false);if(window.xbgPause)window.xbgPause(document.hidden)}catch(e){}}
function back(){
  if(!ROOT||!ROOT.classList.contains('on'))return false;
  if(G.mode==='busy'){G.reqId++;G.mode='in';render();return true}
  close();return true}
document.addEventListener('visibilitychange',function(){if(document.hidden&&G&&G.auto){stopAuto();render()}});

window.TCA_SOLVER={open:open,close:close,back:back,isOpen:function(){return!!ROOT&&ROOT.classList.contains('on')},logic:{SOLVE2:SOLVE2,toCube:toCube,twoTo54:twoTo54,ID2:ID2}};
var oldBack=window.tcaBack;
window.tcaBack=function(){if(window.TCA_SOLVER.isOpen()){back();return'y'}return oldBack?oldBack():'n'};
})();
