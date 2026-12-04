/* TCA TIMER - LEARN tab: 3D cube teacher, how-to-solve guides, algorithm lists, train mode.
   Plugs into window.TCA (TCA.views.learn). Data: window.TCA_ALGS.{cfop:{f2l,oll,pll},roux:{cmll,lse},zb:{zbls,zbll}} = arrays of [group,name,alg]. */
(function(){'use strict';
var T=window.TCA;if(!T)return;
var h=T.h;

/* ====================================================================== cube simulator (sticker model) */
var FN=[[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];   /* U R F D L B (colour index = face index) */
function newCube(){
  var st=[],f,a,b;
  for(f=0;f<6;f++){var n=FN[f],ax=n[0]?0:n[1]?1:2,o=[0,1,2].filter(function(i){return i!==ax});
    for(a=-1;a<=1;a++)for(b=-1;b<=1;b++){var p=[0,0,0];p[ax]=n[ax];p[o[0]]=a;p[o[1]]=b;st.push({p:p,n:n.slice(),c:f,h:p.slice()})}}
  return st}
function clone(st){return st.map(function(s){return{p:s.p.slice(),n:s.n.slice(),c:s.c,h:s.h}})}
function rq(v,k,d){var cx=k[1]*v[2]-k[2]*v[1],cy=k[2]*v[0]-k[0]*v[2],cz=k[0]*v[1]-k[1]*v[0],dd=k[0]*v[0]+k[1]*v[1]+k[2]*v[2];
  return[d*cx+k[0]*dd,d*cy+k[1]*dd,d*cz+k[2]*dd]}
var FACEAX={U:[1,1],D:[1,-1],R:[0,1],L:[0,-1],F:[2,1],B:[2,-1]};
var SLICE={M:[0,-1],E:[1,-1],S:[2,1]};
var ROT={x:[0,1],y:[1,1],z:[2,1]};
var mcache={};
function normTok(t){return String(t).replace(/[‘’′´`]/g,"'").replace(/[()\[\]]/g,'')}
function tokens(alg){return String(alg||'').split(/\s+/).map(normTok).filter(Boolean)}
function parseTok(t){
  if(mcache[t]!==undefined)return mcache[t];
  var m=/^([UDLRFB]w|[UDLRFBMESudlrfbxyz])(2'|'2|2|')?$/.exec(t),r=null;
  if(m){
    var L=m[1],suf=m[2]||'',ax,s,lay;
    if(L.length===2)L=L[0].toLowerCase();
    if(FACEAX[L]){ax=FACEAX[L][0];s=FACEAX[L][1];lay=[0,0,1]}
    else if(SLICE[L]){ax=SLICE[L][0];s=SLICE[L][1];lay=[0,1,0]}
    else if(ROT[L]){ax=ROT[L][0];s=ROT[L][1];lay=[1,1,1]}
    else{var U=L.toUpperCase();ax=FACEAX[U][0];s=FACEAX[U][1];lay=[0,1,1]}
    var k=[0,0,0];k[ax]=s;
    r={t:t,ax:ax,s:s,lay:lay,k:k,n:suf.charAt(0)==='2'||suf==="'2"?2:1,dir:suf==="'"?1:-1}}   /* normal turn = clockwise = -90 degrees about the outward axis */
  mcache[t]=r;return r}
function applyMove(st,m){
  var i,s,q;
  for(i=0;i<st.length;i++){s=st[i];
    if(m.lay[s.p[m.ax]*m.s+1]){for(q=0;q<m.n;q++){s.p=rq(s.p,m.k,m.dir);s.n=rq(s.n,m.k,m.dir)}}}}
function apply(st,alg){
  var out=clone(st),tk=tokens(alg),i;
  for(i=0;i<tk.length;i++){var m=parseTok(tk[i]);if(m)applyMove(out,m)}
  return out}
function invertTok(t){return /'$/.test(t)?t.slice(0,-1):/2$/.test(t)?t:t+"'"}
function invert(alg){return tokens(alg).reverse().map(invertTok).join(' ')}
function isSolved(st){
  var seen={},i;
  for(i=0;i<st.length;i++){var k=st[i].n.join(','),c=seen[k];if(c===undefined)seen[k]=st[i].c;else if(c!==st[i].c)return false}
  var cols={},n=0;for(var q in seen){if(!cols[seen[q]]){cols[seen[q]]=1;n++}}
  return n===6}
/* the F2L (and everything below the top layer) is untouched: for last-layer algorithms */
function f2lKept(st){for(var i=0;i<st.length;i++){var s=st[i];if(s.h[1]<=0&&(s.p.join()!==s.h.join()||s.n.join()!==FN[s.c].join()))return false}return true}
function caseState(alg){return apply(newCube(),invert(alg))}

/* ====================================================================== rendering */
var DEFRGB=[[244,244,244],[232,40,58],[30,215,96],[255,213,0],[255,122,26],[31,111,255]];
function curCols(){
  var sc=T.ST&&T.ST.scheme,rgb=null,body='#060d24';
  try{rgb=T.skinRgb(sc)}catch(e){}try{body=(T.BODIES()||{})[sc]||body}catch(e){}
  return{rgb:rgb||DEFRGB,body:body}}
function lightF(n){var d=n[0]*-0.35+n[1]*0.55+n[2]*0.75;return 0.42+0.58*Math.max(0,d)}
var GREY=[92,100,120];
function paint(x,S,st,view,anim,focus){
  var C=curCols(),rgb=C.rgb,body=C.body;
  x.clearRect(0,0,S,S);
  var cr=Math.cos(view.rx),sr=Math.sin(view.rx),cy=Math.cos(view.ry),sy=Math.sin(view.ry),Dc=16,sc=S/11.6,cx=S/2,cyy=S/2+S*0.01;
  var ct=1,sn=0,ak=null,am=null;
  if(anim){ct=Math.cos(anim.ang);sn=Math.sin(anim.ang);ak=anim.m.k;am=anim.m}
  var polys=[],i;
  function Rv(v){var a=[v[0]*cy+v[2]*sy,v[1],-v[0]*sy+v[2]*cy];return[a[0],a[1]*cr-a[2]*sr,a[1]*sr+a[2]*cr]}
  function Rt(v){var cx_=ak[1]*v[2]-ak[2]*v[1],cy_=ak[2]*v[0]-ak[0]*v[2],cz_=ak[0]*v[1]-ak[1]*v[0],d=(ak[0]*v[0]+ak[1]*v[1]+ak[2]*v[2])*(1-ct);
    return[v[0]*ct+cx_*sn+ak[0]*d,v[1]*ct+cy_*sn+ak[1]*d,v[2]*ct+cz_*sn+ak[2]*d]}
  for(i=0;i<st.length;i++){
    var s=st[i],N=s.n,ax=N[0]?0:N[1]?1:2,Cc=[2*s.p[0]+N[0],2*s.p[1]+N[1],2*s.p[2]+N[2]],o0=ax===0?1:0,o1=ax===2?1:2,U=[0,0,0],V=[0,0,0];
    U[o0]=1;V[o1]=1;
    if(am&&am.lay[s.p[am.ax]*am.s+1]){Cc=Rt(Cc);U=Rt(U);V=Rt(V);N=Rt(N)}
    Cc=Rv(Cc);U=Rv(U);V=Rv(V);N=Rv(N);
    if(N[0]*(-Cc[0])+N[1]*(-Cc[1])+N[2]*(Dc-Cc[2])<=0)continue;
    polys.push({z:Cc[2],c:Cc,u:U,v:V,col:s.c,l:lightF(N),g:focus&&s.h[1]<=0})}
  polys.sort(function(a,b){return a.z-b.z});
  var sg=[[-1,-1],[1,-1],[1,1],[-1,1]];
  x.lineJoin='round';
  for(i=0;i<polys.length;i++){
    var p=polys[i],q,pt=[],pi=[],j;
    for(j=0;j<4;j++){
      var a=sg[j][0],b=sg[j][1],w0=p.c[0]+(p.u[0]*a+p.v[0]*b),w1=p.c[1]+(p.u[1]*a+p.v[1]*b),w2=p.c[2]+(p.u[2]*a+p.v[2]*b);
      q=Dc/(Dc-w2);pt.push([cx+w0*sc*q,cyy-w1*sc*q]);
      a*=0.84;b*=0.84;w0=p.c[0]+(p.u[0]*a+p.v[0]*b);w1=p.c[1]+(p.u[1]*a+p.v[1]*b);w2=p.c[2]+(p.u[2]*a+p.v[2]*b);
      q=Dc/(Dc-w2);pi.push([cx+w0*sc*q,cyy-w1*sc*q])}
    x.beginPath();x.moveTo(pt[0][0],pt[0][1]);for(j=1;j<4;j++)x.lineTo(pt[j][0],pt[j][1]);x.closePath();x.fillStyle=body;x.strokeStyle=body;x.lineWidth=S>200?1.2:0.8;x.fill();x.stroke();
    var g=p.g?GREY:rgb[p.col],l=p.l;
    x.beginPath();x.moveTo(pi[0][0],pi[0][1]);for(j=1;j<4;j++)x.lineTo(pi[j][0],pi[j][1]);x.closePath();
    x.fillStyle='rgb('+Math.round(g[0]*l)+','+Math.round(g[1]*l)+','+Math.round(g[2]*l)+')';x.fill()}}
function dprNow(){return T.ST&&T.ST.motion==='saver'?1:Math.min(2,window.devicePixelRatio||1)}
var THUMB_VIEW={rx:0.78,ry:-0.52};
function drawThumb(cv,alg,focus){
  try{var d=2,px=cv.clientWidth||56;cv.width=cv.height=Math.round(px*d);var x=cv.getContext('2d');x.setTransform(d*px/ (px),0,0,d,0,0);
    x.setTransform(d,0,0,d,0,0);paint(x,px,caseState(alg),THUMB_VIEW,null,focus)}catch(e){}}

/* ====================================================================== 3D viewer component */
var EASE=function(t){t=Math.min(1,Math.max(0,t));return 0.5-0.5*Math.cos(Math.PI*t)};
var SPEEDS=[0.5,1,2];
function Viewer(o){
  o=o||{};
  var setup=o.setup||'',alg=o.alg||'',toks=tokens(alg),mv=toks.map(parseTok),i;
  var S0=apply(newCube(),setup),st=clone(S0),idx=0,anim=null,playing=false,speed=o.speed||1,view={rx:0.55,ry:-0.55,vx:0,vy:0,tap:0},drag=false,raf=0,last=0,gapT=0,focus=!!o.focus,hide=!!o.hideAlg,tries=0,dirty=true;
  var cv=h('canvas',{cls:'lnCv','aria-label':'3D cube, drag to turn'}),x=cv.getContext('2d'),size=0,dpr=dprNow();
  var algBox=h('div',{cls:'lnAlg'}),cnt=h('span',{cls:'lnCnt'}),spans=[];
  var bPlay=h('button',{cls:'chip lnB fill',text:'PLAY',onclick:function(){playing?pause():play()}});
  var bSpd=h('button',{cls:'chip lnB',text:speed+'x',onclick:function(){var k=(SPEEDS.indexOf(speed)+1)%SPEEDS.length;speed=SPEEDS[k];bSpd.textContent=speed+'x'}});
  var ctl=h('div',{cls:'lnCtl'},[
    h('button',{cls:'chip lnB',text:'RESTART',onclick:function(){seek(0)}}),
    h('button',{cls:'chip lnB',text:'< BACK',onclick:function(){stepBack()}}),bPlay,
    h('button',{cls:'chip lnB',text:'NEXT >',onclick:function(){stepFwd()}}),bSpd]);
  if(o.focusBtn){var bF=h('button',{cls:'chip lnB'+(focus?' on':''),text:'FOCUS',onclick:function(){focus=!focus;bF.classList.toggle('on',focus);dirty=true;kick()}});ctl.appendChild(bF)}
  var el=h('div',{cls:'lnV'},[cv,ctl]);
  if(!hide)el.appendChild(h('div',{cls:'lnAlgW'},[algBox,cnt]));
  buildAlg();
  function buildAlg(){
    algBox.innerHTML='';spans=[];
    if(!toks.length){algBox.appendChild(h('span',{cls:'lnNo',text:o.note||'Drag the cube to look around.'}));return}
    toks.forEach(function(t,k){var sp=h('span',{cls:'lnTk',text:t,onclick:function(){seek(k+1)}});spans.push(sp);algBox.appendChild(sp)});
    mark()}
  function mark(){
    var ci=anim&&anim.fwd?idx:idx-1,k;
    for(k=0;k<spans.length;k++){var c=k<=ci?'lnTk lnDone':'lnTk';if(k===ci)c+=' lnCur';if(spans[k].className!==c)spans[k].className=c}
    cnt.textContent=toks.length?idx+' / '+toks.length:'';
    bPlay.textContent=playing?'PAUSE':(idx>=toks.length&&toks.length?'AGAIN':'PLAY')}
  function fit(){
    var w=cv.clientWidth;if(!w)return false;
    var px=Math.round(w*dpr);if(cv.width!==px||cv.height!==px){cv.width=cv.height=px}size=w;return true}
  function draw(){
    if(!cv.isConnected&&tries>8)return;
    if(!fit())return;
    x.setTransform(dpr,0,0,dpr,0,0);
    paint(x,size,st,view,anim?{m:anim.m,ang:anim.dir*(Math.PI/2)*anim.m.n*EASE(anim.t)}:null,focus)}
  function startMove(fwd){
    var m;
    if(fwd){if(idx>=mv.length)return false;m=mv[idx];if(!m){idx++;return startMove(fwd)}anim={m:m,dir:m.dir,t:0,dur:m.n===2?0.52:0.34,fwd:true}}
    else{if(idx<=0)return false;m=mv[idx-1];if(!m){idx--;return startMove(fwd)}anim={m:m,dir:-m.dir,t:0,dur:m.n===2?0.52:0.34,fwd:false}}
    mark();return true}
  function finish(){
    var a=anim;anim=null;
    if(a.fwd){applyMove(st,a.m);idx++}
    else{applyMove(st,{ax:a.m.ax,s:a.m.s,lay:a.m.lay,k:a.m.k,n:a.m.n,dir:-a.m.dir});idx--}
    if(playing&&idx>=mv.length){playing=false}
    mark()}
  function tick(ts){
    raf=0;
    if(!cv.isConnected){if(++tries<12){raf=requestAnimationFrame(tick)}return}
    var dt=last?Math.min(0.05,(ts-last)/1000):0.016,again=false;last=ts;
    if(anim){anim.t+=dt*speed/anim.dur;if(anim.t>=1){anim.t=1;draw();finish()}}
    if(!anim&&playing){if(gapT>0)gapT-=dt;else if(!startMove(true)){playing=false;mark()}}
    if(!drag&&Math.abs(view.vx)+Math.abs(view.vy)>0.0008){view.ry+=view.vy;view.rx+=view.vx;view.vx*=0.93;view.vy*=0.93;again=true;dirty=true}
    if(anim||playing)again=true;
    if(anim||dirty||again||drag){draw();dirty=false}
    if(again||drag)raf=requestAnimationFrame(tick);else last=0}
  function kick(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}
  function play(){if(!mv.length)return;if(idx>=mv.length&&!anim){seek(0)}playing=true;gapT=0;mark();kick()}
  function pause(){playing=false;mark()}
  function seek(k){
    anim=null;playing=false;idx=Math.max(0,Math.min(mv.length,k));
    st=clone(S0);for(var q=0;q<idx;q++){if(mv[q])applyMove(st,mv[q])}
    dirty=true;mark();kick()}
  function stepFwd(){if(anim){return}playing=false;if(startMove(true))kick();mark()}
  function stepBack(){if(anim){return}playing=false;if(startMove(false))kick();mark()}
  /* drag to turn the view, flick to spin, double tap to reset */
  var pid=null,lx=0,ly=0,lt=0,mvd=0;
  function pend(e){
    if(e.pointerId!==pid)return;pid=null;drag=false;
    if(mvd<6){var t=Date.now();view.vx=view.vy=0;if(t-view.tap<340){view.tap=0;view.rx=0.55;view.ry=-0.55;dirty=true;kick()}else view.tap=t}
    else if(Date.now()-lt>90){view.vx=view.vy=0}else kick()}
  cv.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse'&&e.button!==0)return;
    pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(z){}
    drag=true;view.vx=view.vy=0;lx=e.clientX;ly=e.clientY;lt=Date.now();mvd=0;e.preventDefault()});
  cv.addEventListener('pointermove',function(e){
    if(e.pointerId!==pid)return;
    var dx=e.clientX-lx,dy=e.clientY-ly,t=Date.now(),dt=Math.max(8,t-lt);mvd+=Math.abs(dx)+Math.abs(dy);
    view.ry+=dx*0.012;view.rx+=dy*0.012;view.vy=dx*0.012/dt*16;view.vx=dy*0.012/dt*16;lx=e.clientX;ly=e.clientY;lt=t;dirty=true;draw();e.preventDefault()});
  cv.addEventListener('pointerup',pend);cv.addEventListener('pointercancel',pend);
  if(window.ResizeObserver){try{new ResizeObserver(function(){dirty=true;if(cv.isConnected){draw();kick()}}).observe(cv)}catch(z){}}
  setTimeout(function(){dirty=true;kick()},0);
  return{el:el,play:play,pause:pause,seek:seek,stepFwd:stepFwd,stepBack:stepBack,
    reveal:function(){hide=false;if(!el.querySelector('.lnAlgW'))el.appendChild(h('div',{cls:'lnAlgW'},[algBox,cnt]));mark()},
    isOn:function(){return cv.isConnected},state:function(){return st},len:function(){return mv.length}}}

/* ====================================================================== persistent state */
var LS=T.DB.learn=T.DB.learn||{};
LS.learned=LS.learned||{};LS.fav=LS.fav||{};LS.method=LS.method||'cfop';LS.tab=LS.tab||'guide';
function save(){try{T.persist()}catch(e){}}
function copyTxt(txt){
  var ok=false;
  try{var ta=h('textarea',{style:'position:fixed;left:-999px;top:0'});ta.value=txt;document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');document.body.removeChild(ta)}catch(e){}
  if(!ok&&navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){T.toast('Copied')},function(){T.toast('Copy failed')});return}
  T.toast(ok?'Copied':'Copy failed')}

/* ====================================================================== guides (the course) */
var GUIDE={};
GUIDE.basics=[
 {t:'The parts of the cube',p:['A 3x3 has 26 visible pieces: 6 CENTERS (one colour, they never move relative to each other), 12 EDGES (two colours) and 8 CORNERS (three colours).','Colours: white is opposite yellow, green is opposite blue, red is opposite orange. In the common scheme white is on top and green in front, so red is on the right.','The centers decide the colour of each side. Every algorithm in this app keeps that in mind: you are never moving centers, only edges and corners around them.'],
  demos:[{l:'A solved cube: drag to look',a:'',show:1,note:'This is a solved cube. Drag with your finger to turn it.'}]},
 {t:'Face turns: U D L R F B',p:['Each letter is a face: U = Up, D = Down, L = Left, R = Right, F = Front, B = Back.','A plain letter means turn that face CLOCKWISE, as if you were looking straight at that face.'],
  demos:[{l:'R (Right face)',a:'R',show:1},{l:'U (Up face)',a:'U',show:1},{l:'F (Front face)',a:'F',show:1},{l:'L (Left face)',a:'L',show:1}]},
 {t:"Prime (') and 2",p:["A letter with a prime, like R', means turn COUNTER-clockwise (the opposite direction).","A letter with a 2, like R2, means turn the face twice (a half turn). It does not matter which way."],
  demos:[{l:"R'",a:"R'",show:1},{l:'R2',a:'R2',show:1},{l:"R U R' U'",a:"R U R' U'",show:1,note:'Watch the order: R, then U, then R prime, then U prime.'}]},
 {t:'Slices and wide moves',p:['M, E and S are the MIDDLE layers: M is the slice between L and R (it turns like L), E is between U and D (turns like D), S is between F and B (turns like F).','A lowercase letter (r, l, u, d, f, b) or a letter with w (Rw) is a WIDE move: the face AND the middle layer together. So r = R + M\'.','Roux uses M a lot. CFOP uses r and f in a few algorithms.'],
  demos:[{l:'M',a:'M',show:1},{l:'E',a:'E',show:1},{l:'r',a:'r',show:1},{l:'f',a:'f',show:1}]},
 {t:'Cube rotations: x y z',p:['x, y and z turn the WHOLE cube: x follows R, y follows U, z follows F. They do not change the puzzle, only how you hold it.','Many algorithms start with x or y so the same trick works from a different angle.'],
  demos:[{l:'x',a:'x',show:1},{l:'y',a:'y',show:1},{l:'z',a:'z',show:1}]},
 {t:"The 'sexy move' and how to read algorithms",p:["R U R' U' is the most useful 4 move trigger in cubing. Do it 6 times in a row and the cube is back to where it started.","Read algorithms left to right, one letter at a time. Practise slowly first, then speed up. In this app you can tap any move in the text to jump there."],
  demos:[{l:"R U R' U' x6",a:"R U R' U' R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'",s:'',show:1}]},
 {t:'How to use this tab',p:['Pick a method (CFOP, ROUX, ZB). Each one has a HOW TO SOLVE course and algorithm lists.','Tap an algorithm to see the case on a 3D cube and watch it solve. Mark it LEARNED with the check, or star it. TRAIN gives you a random case: try to remember the algorithm, then reveal it.','FOCUS greys out the first two layers so the last layer pattern is easier to see.'],
  demos:[{l:'Try the viewer: Sune',a:"R U R' U R U2 R'",inv:1,focus:1}]}
];
GUIDE.cfop=[
 {t:'What is CFOP?',p:['CFOP (also called the Fridrich method) is the most popular method for speedcubing. The name is the four steps: CROSS, F2L (First Two Layers), OLL (Orient the Last Layer), PLL (Permute the Last Layer).','The full method has about 120 algorithms, but you can start with about 10 and add more over time. Most of the solve (Cross and F2L) is intuitive: no algorithms to memorise.'],
  demos:[{l:'After F2L only the last layer is left',a:"R U R' U R U2 R'",inv:1,focus:1}]},
 {t:'Step 1: the Cross',p:['Solve the 4 edges of one colour (white is common) around that centre, and make each edge match its side centre colour.','Hold the cross on the BOTTOM so you can see the rest of the cube. Good cubers plan the whole cross during the 15 seconds of inspection and then solve it without looking at the cube again.'],
  ul:['Aim for 8 moves or fewer.','Do not rotate the cube while solving the cross.','Practise planning the first edge, then the next, then the next.'],
  demos:[{l:'An edge above its spot: F2 drops it in',a:'F2',inv:1},{l:'An edge in the side slot: F drops it down',a:'F',inv:1}]},
 {t:'Step 2: F2L (first two layers)',p:['F2L finishes the first two layers by inserting 4 pairs, each one a corner plus its matching edge, into the 4 slots next to the cross.','The idea: first JOIN the corner and edge into a pair in the top layer, then INSERT both together with a short trick. The two triggers you will use most are R U R\' and F\' U\' F.','Beginners solve F2L slowly, thinking about each piece. Speedcubers recognise a case instantly and do it in about 3 to 5 moves per pair.'],
  ul:['Look for the white-sticker corner first, then find its edge.','Work in the slot at the front right and rotate the cube (y) for the next slot.','Keep the other pairs untouched.'],
  demos:[{l:'Basic pair insert: U R U\' R\'',a:"U R U' R'",inv:1},{l:'Basic pair insert (mirror): U\' R U R\'',a:"U' R U R'",inv:1},{l:'Front trigger: U\' F\' U F',a:"U' F' U F",inv:1}]},
 {t:'F2L: three ideas that fix most cases',p:['1) Separate then rebuild: if the corner and edge are stuck together wrongly, turn U so the slot is free, lift one of them out and rebuild the pair.','2) Free the slot first: if a piece is stuck in the slot, take it out to the top layer with R U R\' (or similar), then solve it as an ordinary case.','3) Match colours: join the pair so that the two matching colours touch (the "ready to insert" pair), then drop it in.','The ALGORITHMS tab has all 41 F2L cases with their algorithms for later.'],
  demos:[{l:'Take a corner out of the slot: R U R\'',a:"R U R'",inv:1},{l:'Take it out the other way: F\' U\' F',a:"F' U' F",inv:1}]},
 {t:'Step 3a: 2-look OLL (edges, then corners)',p:['OLL makes the whole top layer one colour (yellow). You can learn it in two easy looks: first the EDGES (make a yellow cross), then the CORNERS.','Edges: the top shows a DOT, an L shape, a LINE, or already a cross. Line: F R U R\' U\' F\'. L shape (hold it at the back left): f R U R\' U\' f\'. Dot: do the line alg, then the L alg.','Corners: Sune R U R\' U R U2 R\' and Anti-Sune R U2 R\' U\' R U\' R\' fix most cases. If you repeat them (turning the top between) they handle every corner case.'],
  demos:[{l:'Line: F R U R\' U\' F\'',a:"F R U R' U' F'",inv:1,focus:1},{l:'L shape: f R U R\' U\' f\'',a:"f R U R' U' f'",inv:1,focus:1},{l:'Dot: line then L',a:"F R U R' U' F' f R U R' U' f'",inv:1,focus:1},{l:'Sune',a:"R U R' U R U2 R'",inv:1,focus:1},{l:'Anti-Sune',a:"R U2 R' U' R U' R'",inv:1,focus:1}]},
 {t:'Step 3b: full OLL (57 algorithms)',p:['Full OLL solves the top layer in ONE algorithm, for each of the 57 cases. They are grouped by the shape of the yellow stickers (dots, lines, L shapes, T, P, fish, and so on).','Do not try to learn all 57 at once. Add 2 or 3 per week, starting with the ones you meet most. The OLL tab has the whole list: tap a case, watch it, then check it off.','Extra 2-look corner algorithms that are very common: H (F R U R\' U\' R U R\' U\' R U R\' U\' F\') and Pi (R U2 R2 U\' R2 U\' R2 U2 R).'],
  demos:[{l:'H: all four corners need turning',a:"F R U R' U' R U R' U' R U R' U' F'",inv:1,focus:1},{l:'Pi',a:"R U2 R2 U' R2 U' R2 U2 R",inv:1,focus:1}]},
 {t:'Step 4a: 2-look PLL (corners, then edges)',p:['PLL moves the last layer pieces into the right places without changing orientation. Two looks: first the CORNERS, then the EDGES.','Corners: if two corners next to each other are swapped you need an A perm (Aa: x R\' U R\' D2 R U\' R\' D2 R2). If they are diagonal use a Y perm (F R U\' R\' U\' R U R\' F\' R U R\' U\' R\' F R F\').','Edges: Ua (R U\' R U R U R U\' R\' U\' R2) and Ub (R2 U R U R\' U\' R\' U\' R\' U R\') cycle three edges, H (M2 U M2 U2 M2 U M2) swaps two pairs.'],
  demos:[{l:'Aa perm (adjacent corners)',a:"x R' U R' D2 R U' R' D2 R2",inv:1,focus:1},{l:'Y perm (diagonal corners)',a:"F R U' R' U' R U R' F' R U R' U' R' F R F'",inv:1,focus:1},{l:'Ua perm',a:"R U' R U R U R U' R' U' R2",inv:1,focus:1},{l:'H perm',a:"M2 U M2 U2 M2 U M2",inv:1,focus:1}]},
 {t:'Step 4b: full PLL (21 algorithms)',p:['Full PLL has only 21 cases: Aa, Ab, E, F, Ga, Gb, Gc, Gd, H, Ja, Jb, Na, Nb, Ra, Rb, T, Ua, Ub, V, Y, Z.','Recognise a case by the "headlights" (two matching stickers on the same side) and by which side has them. Start with the ones you already know (Ua, Ub, H, Z, A, T, J, Y) then add the rest.','After the PLL you may need one last turn of the top layer (the AUF) to line everything up.'],
  demos:[{l:'T perm',a:"R U R' U' R' F R2 U' R' U' R U R' F'",inv:1,focus:1},{l:'Jb perm',a:"R U R' F' R U R' U' R' F R2 U' R'",inv:1,focus:1},{l:'Z perm',a:"M' U M2 U M2 U M' U2 M2",inv:1,focus:1}]},
 {t:'Lookahead, finger tricks and practice',p:['LOOKAHEAD means looking at the next pair while you finish the current one, so you never pause. It is the biggest difference between a 30 second solver and a 15 second solver.','FINGER TRICKS: do R and U moves with the fingers (right index flicks U, right thumb pushes R) instead of re-gripping the cube. Practise the sexy move R U R\' U\' until it is smooth.'],
  ul:['Daily: 10 minutes of slow solves, thinking about F2L.','Drill one algorithm 10 times in a row, then forget it and come back later.','Record solves in the timer and watch your ao5 and ao12 drop.'],
  demos:[{l:"The sexy move x6 (finger trick drill)",a:"R U R' U' R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'",show:1}]}
];
GUIDE.roux=[
 {t:'What is Roux?',p:['Roux is a block building method by Gilles Roux. It uses very few algorithms and is known for smooth, low move count solves (about 45 to 50 moves).','Steps: FIRST BLOCK (a 1x2x3 on the left), SECOND BLOCK (a 1x2x3 on the right), CMLL (solve the 4 top corners), LSE (solve the last 6 edges using only the M slice and U).','After the two blocks, the middle slice M and the top layer U are all you need. That is why the method feels so light.'],
  demos:[{l:'LSE only uses M and U',a:"M U M' U2 M U M'",show:1}]},
 {t:'Step 1: First block',p:['Build a 1x2x3 block on the LEFT side bottom: the left centre, the 3 edges DL, FL, BL and the corners DFL and DBL.','There are no algorithms: it is all intuitive. Try to do it in about 8 to 10 moves. Plan it in inspection.','You can use any moves at first, but try to build it with L, U, F, B and M so that you keep the block together.'],
  demos:[{l:'Left block solved, rest mixed (turns made with R U M only)',s:"R U M' R' U2 M R2 U' M2 R U",a:'',show:1,note:'The left side is complete. Everything on the right is mixed up.'}]},
 {t:'Step 2: Second block',p:['Now build a second 1x2x3 on the RIGHT side bottom, using only R, r, U and M so you never break the first block.','This is the step where Roux feels different: you slide the M slice to line up pieces and keep U turns to a minimum.'],
  ul:['Solve the DR edge and a pair, then the second pair.','Do not touch the left block.'],
  demos:[{l:'Both blocks solved (mixed with U and M only)',s:"U M U' M' U2 M2 U M'",a:'',show:1,note:'Both side blocks are complete. Only the top layer and the middle slice are left.'}]},
 {t:'Step 3a: CMLL (2-look idea)',p:['CMLL solves the 4 top corners while ignoring the middle slice edges. The beginner version in two looks: first ORIENT the corners (make them all yellow on top), then PERMUTE them.','Orienting uses the same Sune and Anti-Sune you know from CFOP. After that, a corner swap algorithm puts them in place. The full list is under ALGORITHMS > CMLL.'],
  demos:[{l:'Sune (orients 3 corners)',a:"R U R' U R U2 R'",inv:1,focus:1},{l:'Anti-Sune',a:"R U2 R' U' R U' R'",inv:1,focus:1}]},
 {t:'Step 3b: full CMLL (42 cases)',p:['Full CMLL solves all four corners in ONE algorithm: 42 cases, grouped by the corner orientation pattern (O, H, Pi, U, T, L, S, AS).','Learn one group at a time. Sune and Anti-Sune cases come first because they are the shortest.','Open ALGORITHMS > CMLL, tap a case, watch it, then drill it with TRAIN.'],
  demos:[{l:'Sune: the easiest CMLL group',a:"R U R' U R U2 R'",inv:1,focus:1}]},
 {t:'Step 4a: LSE edge orientation (EO)',p:['LSE solves the last six edges (UF, UB, UL, UR, DF, DB) with only M and U moves. First EO: make every edge "good" so M2 and U turns will not flip anything.','A beginner way: look at the 6 edges, find the bad ones (they would be flipped by M\' U M). Use short M U combos like M U M\' U2 M U M\' to fix pairs.','Do it slowly at first; it becomes natural after a few days.'],
  demos:[{l:"M U M' U2 M U M'",a:"M U M' U2 M U M'",show:1}]},
 {t:'Step 4b: UL/UR then EP',p:['After EO, put the left and right edges (UL and UR) into place, usually by lining them with M and turning U, so that they stay in the sides while you finish.','Then EP (edge permutation) with only M2 and U: three common algorithms are the LSE H perm, the Z perm and the U perm.'],
  demos:[{l:'H perm (M and U only)',a:"M2 U M2 U2 M2 U M2",inv:1},{l:'Z perm',a:"M' U M2 U M2 U M' U2 M2",inv:1},{l:'U perm',a:"M2 U M U2 M' U M2",inv:1}]},
 {t:'Practice plan',p:['Week 1: first block only, over and over, until it takes about 8 moves. Week 2: add the second block. Week 3: learn the Sune CMLLs and the LSE algorithms above. Then keep adding CMLL groups.'],
  ul:['Roux is all about smooth M turns. Practise the M moves alone first.','Record your solves in the timer and track your ao12.'],
  demos:[{l:'M2 drill',a:'M2 U2 M2 U2',show:1}]}
];
GUIDE.zb=[
 {t:'What is ZB?',p:['ZB (Zborowski-Bruchem) is an advanced CFOP style method. The goal is to finish the last layer in ONE look: after F2L you solve the whole last layer (corners and edges) with a single algorithm called ZBLL. There are 493 ZBLL cases.','To make that possible all the last layer EDGES must already be oriented when F2L ends. You get that by solving the last F2L pair with a ZBLS algorithm, which inserts the pair AND orients the edges.','So the plan is: Cross, 3 normal F2L pairs, ZBLS, ZBLL.'],
  demos:[{l:'A ZBLL case: Sune then Ua, but done in ONE algorithm in ZB',a:"R U R' U R U2 R' R U' R U R U R U' R' U' R2",inv:1,focus:1}]},
 {t:'Edge orientation (EO)',p:['An edge is GOOD (oriented) if you can put it in its place without F or B turns messing it up; it is BAD if an F or B turn is needed. The number of bad edges is always even.','During cross and F2L you learn to track which edges are good or bad. If you also keep the LL edges good, the last layer is ZBLL-ready.','Algorithms like F R U R\' U\' F\' flip two edges and show you what bad edges look like.'],
  demos:[{l:"F R U R' U' F' flips two edges",a:"F R U R' U' F'",inv:1,focus:1}]},
 {t:'F2L for ZB',p:['Build the cross and the first 3 pairs the normal way. Try to spot the last pair early and, while solving the other pairs, think about which LL edges are bad.','Most ZB solvers choose the last slot at the front right. If the last pair is already placed, and edges are not oriented, you can still solve with normal CFOP.'],
  demos:[{l:'Normal pair insert',a:"U R U' R'",inv:1}]},
 {t:'ZBLS',p:['ZBLS (last slot with orientation of the last layer edges) is a set of about 300 algorithms. Each one inserts the last F2L pair and orients all last layer edges at once.','You do not need all of them. Start with the case where the pair is already joined and the edges are already oriented (that is just an F2L insert), then add the cases with simple edge fixes.'],
  demos:[{l:'Basic insert: the pair goes in',a:"U R U' R'",inv:1},{l:"Edge flip trigger: F R U R' U' F'",a:"F R U R' U' F'",inv:1,focus:1}]},
 {t:'ZBLL: the sets',p:['ZBLL cases are grouped by how the corners are twisted: T, U, L, Pi, H, Sune (S) and Anti-Sune (AS). There is also a group where the corners are already oriented: that is exactly PLL.','Each set has dozens of cases, but cases within a set look similar. Learn one set at a time. Algorithms are usually 10 to 14 moves.'],
  demos:[{l:'PLL is a ZBLL group (corners already oriented): T perm',a:"R U R' U' R' F R2 U' R' U' R U R' F'",inv:1,focus:1}]},
 {t:'Recognising a ZBLL',p:['1) Look at the corners: how many are yellow on top and in what pattern? That tells you the set (T, U, L, Pi, H, S, AS).','2) Look at the sides of the last layer: matching colours next to each other ("headlights" or bars) and how the other pieces are placed. That tells you the exact case.','3) Do the algorithm, then adjust the top layer (AUF) if it is needed.'],
  demos:[{l:'Look at the pattern, then solve (Anti-Sune)',a:"R U2 R' U' R U' R'",inv:1,focus:1}]},
 {t:'Learning order and practice',p:['1) Know full CFOP (OLL and PLL) well. 2) Learn the 7 COLL sets (corner algorithms). 3) Start ZBLL with the easy sets (Sune and Anti-Sune), then T, U, L, then Pi and H. 4) Add ZBLS gradually.','Use TRAIN under ALGORITHMS > ZBLL: a random case appears, try to remember the algorithm, then reveal it. Mark cases LEARNED to track progress.'],
  demos:[{l:'Practise with the T perm',a:"R U R' U' R' F R2 U' R' U' R U R' F'",inv:1,focus:1}]}
];
var METHODS=[['basics','BASICS'],['cfop','CFOP'],['roux','ROUX'],['zb','ZB']];
var SETS={cfop:[['f2l','F2L'],['oll','OLL'],['pll','PLL']],roux:[['cmll','CMLL'],['lse','LSE']],zb:[['zbls','ZBLS'],['zbll','ZBLL']],basics:[]};
function demoSetup(d){return d.inv?invert(d.a):(d.s||'')}
function guideDemos(){
  var out=[];
  Object.keys(GUIDE).forEach(function(m){GUIDE[m].forEach(function(st,i){(st.demos||[]).forEach(function(d,j){out.push({id:m+'.'+i+'.'+j,l:d.l,s:demoSetup(d),a:d.a,show:!!d.show,focus:!!d.focus})})})});
  return out}

/* ====================================================================== data */
var itemCache={};
function items(method,set){
  var src=window.TCA_ALGS&&window.TCA_ALGS[method]&&window.TCA_ALGS[method][set];
  if(!src||!src.length)return[];
  var k=method+'.'+set+'.'+src.length;if(itemCache[k])return itemCache[k];
  var seen={},out=src.map(function(r,i){var name=String(r[1]),id=set+':'+name;if(seen[id]){seen[id]++;id+='#'+seen[id]}else seen[id]=1;return{id:id,group:String(r[0]||'-'),name:name,alg:String(r[2]||''),set:set,method:method,i:i}});
  itemCache[k]=out;return out}
function allCases(){
  var out=[];
  ['cfop','roux','zb'].forEach(function(m){(SETS[m]||[]).forEach(function(s){items(m,s[0]).forEach(function(it){out.push({set:m+'.'+s[0],group:it.group,name:it.name,alg:it.alg})})})});
  return out}
window.TCA_LEARN={newCube:newCube,apply:apply,invert:invert,isSolved:isSolved,tokens:tokens,cases:allCases,f2lKept:f2lKept,guideDemos:guideDemos,Viewer:Viewer,caseState:caseState,GUIDE:GUIDE,parse:parseTok};

/* ====================================================================== UI */
var CSS='.lnTop{display:flex;gap:.3rem;padding:.4rem .5rem .1rem;overflow-x:auto;flex:none;scrollbar-width:none}.lnTop::-webkit-scrollbar{display:none}.lnTop .chip{flex:none;max-width:none}'
+'.lnCtlRow{display:flex;gap:.3rem;padding:.35rem .5rem 0;align-items:center;flex:none;flex-wrap:wrap}'
+'.lnCtlRow input{flex:1;min-width:6rem;padding:.38rem .55rem;background:#0b1830;border:1px solid var(--ln);border-radius:.55rem;font-size:.82rem;outline:none}.lnCtlRow input:focus{border-color:var(--a)}'
+'.lnCtlRow .chip{max-width:none;font-size:.7rem;padding:.3rem .5rem}'
+'.lnWrap{padding:.5rem;display:flex;flex-direction:column;gap:.5rem}'
+'.lnStep{border:1px solid var(--ln);border-radius:.75rem;background:var(--pan);overflow:hidden}'
+'.lnSh{display:flex;gap:.55rem;align-items:center;padding:.6rem .65rem;font-weight:800;letter-spacing:.03em;font-size:.86rem;cursor:pointer}'
+'.lnNum{width:1.6rem;height:1.6rem;border-radius:50%;background:rgba(var(--ar),.18);border:1px solid var(--a);color:var(--a);display:flex;align-items:center;justify-content:center;font-size:.72rem;flex:none}'
+'.lnSb{padding:0 .7rem .7rem;font-family:system-ui,Roboto,"Segoe UI",sans-serif;font-size:.84rem;line-height:1.5;color:#dfe8ff;display:none}.lnStep.on .lnSb{display:block}'
+'.lnSb p{margin:.4rem 0}.lnSb ul{margin:.3rem 0 .3rem 1.1rem;padding:0}.lnSb li{margin:.15rem 0}'
+'.lnDemos{display:flex;flex-wrap:wrap;gap:.3rem;margin:.5rem 0 .2rem}.lnDemos .chip{max-width:100%;white-space:normal;text-align:left;font-size:.72rem;line-height:1.25}'
+'.lnInl{margin-top:.4rem}.lnInl:empty{display:none}'
+'.lnV{display:flex;flex-direction:column;align-items:center;gap:.4rem;width:100%}'
+'.lnCv{display:block;width:min(100%,46vh,21rem);aspect-ratio:1/1;touch-action:none;cursor:grab;border-radius:.7rem;background:radial-gradient(circle at 50% 45%,rgba(var(--br),.18),rgba(3,8,24,.55))}'
+'.lnCtl{display:flex;flex-wrap:wrap;gap:.3rem;justify-content:center}.lnB{font-size:.7rem!important;padding:.34rem .5rem!important;max-width:none!important}'
+'.lnAlgW{width:100%;text-align:center}.lnAlg{display:flex;flex-wrap:wrap;gap:.2rem .3rem;justify-content:center;font-size:.98rem;font-weight:700;line-height:1.35;color:#7f8db3;-webkit-user-select:text;user-select:text}'
+'.lnTk{padding:0 .12rem;border-radius:.3rem;cursor:pointer}.lnTk.lnDone{color:#fff}.lnTk.lnCur{background:rgba(var(--ar),.28);color:var(--a)}.lnNo{color:var(--mu);font-size:.78rem;font-weight:500}'
+'.lnCnt{display:block;font-size:.66rem;color:var(--mu);letter-spacing:.1em;margin-top:.15rem}'
+'.lnGrp{display:flex;align-items:center;gap:.4rem;padding:.5rem .6rem;font-size:.72rem;font-weight:900;letter-spacing:.14em;color:var(--a);border-bottom:1px solid rgba(var(--ar),.25);cursor:pointer;background:rgba(var(--ar),.05)}'
+'.lnRow{display:flex;gap:.55rem;align-items:center;padding:.35rem .5rem;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer}.lnRow:active{background:rgba(var(--ar),.08)}'
+'.lnTh{width:3.6rem;height:3.6rem;flex:none;border-radius:.4rem;background:rgba(4,10,22,.6)}'
+'.lnRi{flex:1;min-width:0}.lnRi b{display:block;font-size:.8rem}.lnRi small{display:block;font-size:.7rem;color:var(--mu);word-break:break-word;line-height:1.3;margin-top:.1rem;font-family:ui-monospace,Menlo,monospace}'
+'.lnIc{width:2rem;height:2rem;flex:none;border:1px solid var(--ln);border-radius:.5rem;color:var(--mu);font-size:1rem;display:flex;align-items:center;justify-content:center}.lnIc.on{color:var(--a);border-color:var(--a);background:rgba(var(--ar),.16)}'
+'.lnIc.ok.on{color:var(--grn);border-color:var(--grn);background:rgba(0,255,102,.12)}'
+'.lnMore{display:block;margin:.6rem auto;padding:.5rem 1rem}'
+'.lnTrain{width:100%;display:flex;flex-direction:column;align-items:center;gap:.5rem}.lnTrain .lnQ{font-size:.8rem;color:var(--mu);text-align:center}'
+'.lnBtns{display:flex;flex-wrap:wrap;gap:.3rem;justify-content:center}.lnBtns .chip{max-width:none}';
(function(){var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st)})();

function statsLine(){var n=0,t=0;['cfop','roux','zb'].forEach(function(m){(SETS[m]||[]).forEach(function(s){items(m,s[0]).forEach(function(it){t++;if(LS.learned[it.method+':'+it.id])n++})})});return n+' / '+t}
function lkey(it){return it.method+':'+it.id}

/* sheet with the animated 3D case */
function caseSheet(it){
  var v=Viewer({setup:invert(it.alg),alg:it.alg,focusBtn:isLL(it),focus:false});
  var lb=h('button',{cls:'chip'+(LS.learned[lkey(it)]?' on':''),text:LS.learned[lkey(it)]?'LEARNED':'MARK LEARNED',onclick:function(){toggleL(it);lb.classList.toggle('on',!!LS.learned[lkey(it)]);lb.textContent=LS.learned[lkey(it)]?'LEARNED':'MARK LEARNED'}});
  var fb=h('button',{cls:'chip'+(LS.fav[lkey(it)]?' on':''),text:LS.fav[lkey(it)]?'★ STARRED':'☆ STAR',onclick:function(){toggleF(it);fb.classList.toggle('on',!!LS.fav[lkey(it)]);fb.textContent=LS.fav[lkey(it)]?'★ STARRED':'☆ STAR'}});
  T.openSheet(it.name.toUpperCase()+(it.group&&it.group!=='-'?'  ·  '+it.group:''),[v.el,h('div',{cls:'lnBtns',style:'margin-top:.5rem'},[h('button',{cls:'chip',text:'COPY ALG',onclick:function(){copyTxt(it.alg)}}),lb,fb])],[h('button',{cls:'chip fill',text:'CLOSE',onclick:T.closeSheet})]);
  setTimeout(function(){if(v.isOn())v.play()},600)}
function isLL(it){return it.set!=='f2l'&&it.set!=='zbls'}
function toggleL(it){var k=lkey(it);if(LS.learned[k])delete LS.learned[k];else LS.learned[k]=1;save()}
function toggleF(it){var k=lkey(it);if(LS.fav[k])delete LS.fav[k];else LS.fav[k]=1;save()}

function trainSheet(list,label){
  if(!list.length){T.toast('Nothing to train here yet');return}
  var holder=h('div',{cls:'lnTrain'}),cur=null,seq=0;
  function next(){
    var it=list[Math.floor(Math.random()*list.length)];
    if(list.length>1){var g=0;while(it===cur&&g++<10)it=list[Math.floor(Math.random()*list.length)]}
    cur=it;seq++;holder.innerHTML='';
    var v=Viewer({setup:invert(it.alg),alg:it.alg,hideAlg:true,focusBtn:isLL(it),focus:false});
    var q=h('div',{cls:'lnQ',text:label+' · what is the algorithm for this case?'});
    var ans=h('div',{cls:'lnBtns'});
    var reveal=h('button',{cls:'chip fill',text:'SHOW ALG',onclick:function(){
      v.reveal();q.textContent=it.name+(it.group&&it.group!=='-'?'  ·  '+it.group:'');q.style.color='var(--a)';
      ans.innerHTML='';
      ans.appendChild(h('button',{cls:'chip',text:'COPY',onclick:function(){copyTxt(it.alg)}}));
      ans.appendChild(h('button',{cls:'chip'+(LS.learned[lkey(it)]?' on':''),text:LS.learned[lkey(it)]?'LEARNED':'I KNEW IT',onclick:function(e){if(!LS.learned[lkey(it)]){toggleL(it)}e.target.classList.add('on');e.target.textContent='LEARNED'}}));
      ans.appendChild(h('button',{cls:'chip fill',text:'NEXT',onclick:next}));
      setTimeout(function(){if(v.isOn())v.play()},300)}});
    ans.appendChild(reveal);
    holder.appendChild(q);holder.appendChild(v.el);holder.appendChild(ans)}
  next();
  T.openSheet('TRAIN',[holder],[h('button',{cls:'chip fill',text:'CLOSE',onclick:T.closeSheet})])}

/* a guide demo, shown inline in the step */
function demoInline(slot,d){
  slot.innerHTML='';
  var v=Viewer({setup:demoSetup(d),alg:d.a,focusBtn:!!d.focus,focus:!!d.focus,note:d.note});
  slot.appendChild(h('div',{cls:'setNote',style:'text-align:center;margin:.2rem 0',text:d.l}));
  slot.appendChild(v.el);
  setTimeout(function(){if(v.isOn())v.play()},500)}

function renderGuide(list,method){
  var wrap=h('div',{cls:'lnWrap'}),steps=GUIDE[method]||[];
  steps.forEach(function(s,i){
    var box=h('div',{cls:'lnStep'+(i===0?' on':'')}),slot=h('div',{cls:'lnInl'});
    var head=h('div',{cls:'lnSh',onclick:function(){box.classList.toggle('on')}},[h('span',{cls:'lnNum',text:String(i+1)}),h('span',{text:s.t})]);
    var body=h('div',{cls:'lnSb'});
    (s.p||[]).forEach(function(t){body.appendChild(h('p',{text:t}))});
    if(s.ul){var ul=h('ul');s.ul.forEach(function(t){ul.appendChild(h('li',{text:t}))});body.appendChild(ul)}
    if(s.demos&&s.demos.length){
      var dm=h('div',{cls:'lnDemos'});
      s.demos.forEach(function(d){dm.appendChild(h('button',{cls:'chip',text:'▶ '+d.l,onclick:function(){demoInline(slot,d);T.buzz&&T.buzz(15)}}))});
      body.appendChild(dm);body.appendChild(slot)}
    box.appendChild(head);box.appendChild(body);wrap.appendChild(box)});
  list.appendChild(wrap)}

/* algorithm lists */
var LF={q:'',f:'all',limit:40,open:{}};
function renderAlgs(host,method,set,label){
  var all=items(method,set);
  host.innerHTML='';
  if(!all.length){host.appendChild(h('div',{cls:'empty',text:'The '+label+' algorithms are not available in this build yet.'}));return}
  var ctl=h('div',{cls:'lnCtlRow'}),list=h('div',{cls:'list'}),io=null;
  var inp=h('input',{type:'text',placeholder:'Search name or moves',value:LF.q,autocomplete:'off'});
  inp.addEventListener('input',function(){LF.q=inp.value;LF.limit=40;build()});
  inp.addEventListener('focus',function(){T.nat&&T.nat('typing',true)});
  var chips={};
  [['all','ALL'],['todo','TO LEARN'],['got','LEARNED'],['fav','★']].forEach(function(f){chips[f[0]]=h('button',{cls:'chip'+(LF.f===f[0]?' on':''),text:f[1],onclick:function(){LF.f=f[0];LF.limit=40;for(var k in chips)chips[k].classList.toggle('on',k===LF.f);build()}});ctl.appendChild(chips[f[0]])});
  var cn=h('span',{cls:'lnCnt',style:'margin:0 .2rem'});
  ctl.insertBefore(inp,ctl.firstChild);ctl.appendChild(h('button',{cls:'chip fill',text:'TRAIN',onclick:function(){trainSheet(filtered(),label)}}));
  host.appendChild(ctl);host.appendChild(list);
  function filtered(){
    var q=LF.q.trim().toLowerCase();
    return all.filter(function(it){
      var k=lkey(it);
      if(LF.f==='got'&&!LS.learned[k])return false;if(LF.f==='todo'&&LS.learned[k])return false;if(LF.f==='fav'&&!LS.fav[k])return false;
      if(q&&(it.name+' '+it.group+' '+it.alg).toLowerCase().indexOf(q)<0)return false;return true})}
  function build(){
    if(io){io.disconnect();io=null}
    list.innerHTML='';list.scrollTop=0;
    var fl=filtered(),groups=[],gm={},q=LF.q.trim(),done=0;
    all.forEach(function(it){if(!gm[it.group]){gm[it.group]=[];groups.push(it.group)}});
    fl.forEach(function(it){gm[it.group].push(it)});
    var learnedN=0;all.forEach(function(it){if(LS.learned[lkey(it)])learnedN++});
    list.appendChild(h('div',{cls:'lnCnt',style:'padding:.4rem .6rem 0;text-align:left',text:label+' · LEARNED '+learnedN+' / '+all.length+(fl.length!==all.length?' · SHOWING '+fl.length:'')}));
    if(!fl.length){list.appendChild(h('div',{cls:'empty',text:'No cases match.'}));return}
    if('IntersectionObserver' in window){io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var c=e.target;io.unobserve(c);drawThumb(c,c._alg,c._ll)}})},{root:list,rootMargin:'120px'})}
    var shown=0,more=false;
    groups.forEach(function(g){
      var rows=gm[g];if(!rows.length||more)return;
      var key=method+'.'+set+'.'+g,isOpen=LF.open[key]!==undefined?LF.open[key]:(all.length<=60||groups.length===1);
      if(q||LF.f!=='all')isOpen=true;
      var lg=0;rows.forEach(function(it){if(LS.learned[lkey(it)])lg++});
      list.appendChild(h('div',{cls:'lnGrp',onclick:function(){LF.open[key]=!isOpen;build()}},[h('span',{text:(isOpen?'▾ ':'▸ ')+g.toUpperCase()}),h('span',{cls:'sp'}),h('span',{style:'color:var(--mu);font-weight:600',text:lg+' / '+rows.length})]));
      if(!isOpen)return;
      for(var r=0;r<rows.length;r++){
        if(shown>=LF.limit){more=true;break}
        list.appendChild(rowFor(rows[r]));shown++}});
    if(more)list.appendChild(h('button',{cls:'chip lnMore',text:'SHOW MORE',onclick:function(){LF.limit+=40;var st=list.scrollTop;build();list.scrollTop=st}}))}
  function rowFor(it){
    var th=h('canvas',{cls:'lnTh'});th._alg=it.alg;th._ll=isLL(it);
    var ok=h('button',{cls:'lnIc ok'+(LS.learned[lkey(it)]?' on':''),text:'✓','aria-label':'Learned',onclick:function(e){e.stopPropagation();toggleL(it);ok.classList.toggle('on',!!LS.learned[lkey(it)])}});
    var fv=h('button',{cls:'lnIc'+(LS.fav[lkey(it)]?' on':''),text:LS.fav[lkey(it)]?'★':'☆','aria-label':'Favourite',onclick:function(e){e.stopPropagation();toggleF(it);fv.classList.toggle('on',!!LS.fav[lkey(it)]);fv.textContent=LS.fav[lkey(it)]?'★':'☆'}});
    var row=h('div',{cls:'lnRow',onclick:function(){caseSheet(it)}},[th,h('div',{cls:'lnRi'},[h('b',{text:it.name}),h('small',{text:it.alg})]),ok,fv]);
    if(io)io.observe(th);else setTimeout(function(){drawThumb(th,it.alg,isLL(it))},0);
    return row}
  build()}

TCA.views.learn=function(body){
  var ph=h('div',{cls:'ph'},[h('span',{text:'LEARN'}),h('span',{cls:'sp'}),h('span',{cls:'lnCnt',text:'LEARNED '+statsLine()})]);
  var mrow=h('div',{cls:'lnTop'}),trow=h('div',{cls:'lnTop'}),host=h('div',{style:'display:flex;flex-direction:column;flex:1;min-height:0'});
  body.appendChild(ph);body.appendChild(mrow);body.appendChild(trow);body.appendChild(host);
  function tabs(){
    mrow.innerHTML='';trow.innerHTML='';
    METHODS.forEach(function(m){mrow.appendChild(h('button',{cls:'chip'+(LS.method===m[0]?' on':''),text:m[1],onclick:function(){LS.method=m[0];LS.tab='guide';LF.limit=40;save();tabs();content()}}))});
    if(!SETS[LS.method].length){trow.style.display='none'}else trow.style.display='flex';
    if(SETS[LS.method].length){
      trow.appendChild(h('button',{cls:'chip'+(LS.tab==='guide'?' on':''),text:'HOW TO SOLVE',onclick:function(){LS.tab='guide';save();tabs();content()}}));
      SETS[LS.method].forEach(function(s){trow.appendChild(h('button',{cls:'chip'+(LS.tab===s[0]?' on':''),text:s[1],onclick:function(){LS.tab=s[0];LF.limit=40;save();tabs();content()}}))})}}
  function content(){
    host.innerHTML='';
    var s=SETS[LS.method].filter(function(x){return x[0]===LS.tab})[0];
    if(!s||LS.tab==='guide'){var list=h('div',{cls:'list'});host.appendChild(list);renderGuide(list,LS.method)}
    else renderAlgs(host,LS.method,s[0],s[1])}
  if(!SETS[LS.method]||(LS.tab!=='guide'&&!SETS[LS.method].some(function(x){return x[0]===LS.tab})))LS.tab='guide';
  tabs();content()};
})();
