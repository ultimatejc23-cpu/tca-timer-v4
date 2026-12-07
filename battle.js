/* TCA TIMER - AI BATTLE (v2.11). Fully offline: 3D cubes, AI solvers (CFOP, ROUX, ZB), race + watch modes. Nothing here is sent online and nothing is saved to the leaderboard. */
(function(){
/* TCA AI BATTLE engine: 3x3 sticker model + offline staged solvers (CFOP, ROUX, ZB). No network, no libraries. */
function ENGINE(root){
'use strict';
var FACES='URFDLB';
var FD={U:{n:[0,1,0],r:[1,0,0],d:[0,0,1]},R:{n:[1,0,0],r:[0,0,-1],d:[0,-1,0]},F:{n:[0,0,1],r:[1,0,0],d:[0,-1,0]},
        D:{n:[0,-1,0],r:[1,0,0],d:[0,0,-1]},L:{n:[-1,0,0],r:[0,0,1],d:[0,-1,0]},B:{n:[0,0,-1],r:[-1,0,0],d:[0,-1,0]}};
var SP=[],SN=[],KEY={};
(function(){for(var f=0;f<6;f++){var F=FD[FACES[f]];for(var r=0;r<3;r++)for(var c=0;c<3;c++){var id=f*9+r*3+c,p=[0,0,0];
  for(var k=0;k<3;k++)p[k]=F.n[k]+F.r[k]*(c-1)+F.d[k]*(r-1);SP[id]=p;SN[id]=F.n.slice();KEY[p.join()+'|'+F.n.join()]=id}}})();
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function crs(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function rotCW(v,ax){var c=crs(ax,v),d=dot(ax,v);return[-c[0]+ax[0]*d,-c[1]+ax[1]*d,-c[2]+ax[2]*d]}   /* clockwise quarter turn seen from outside along +axis */
/* atomic moves */
var NAMES=[],MP={},DESC={},AXIS_OF=[],FIDX=[];
function addMove(base,ax,layer,axisGroup,order){
  [['',1],['2',2],["'",3]].forEach(function(s){
    var nm=base+s[0],perm=new Int8Array(54),i;
    for(i=0;i<54;i++){var p=SP[i],n=SN[i];if(dot(p,ax)!==layer){perm[i]=i;continue}
      for(var t=0;t<s[1];t++){p=rotCW(p,ax);n=rotCW(n,ax)}perm[i]=KEY[p.join()+'|'+n.join()]}
    MP[nm]=perm;DESC[nm]={ax:ax,layer:layer,turns:s[1],base:base};NAMES.push(nm)})}
addMove('U',[0,1,0],1);addMove('D',[0,-1,0],1);addMove('R',[1,0,0],1);addMove('L',[-1,0,0],1);addMove('F',[0,0,1],1);addMove('B',[0,0,-1],1);
addMove('M',[-1,0,0],0);addMove('E',[0,-1,0],0);addMove('S',[0,0,1],0);
var MOVEIDX={};NAMES.forEach(function(n,i){MOVEIDX[n]=i});
var AX_ORDER={U:[1,2],D:[1,0],E:[1,1],R:[0,2],L:[0,0],M:[0,1],F:[2,2],B:[2,0],S:[2,1]};   /* axis group, order along axis */
NAMES.forEach(function(n,i){var o=AX_ORDER[n[0]];AXIS_OF[i]=o[0];FIDX[i]=o[1]});
function inv(nm){var b=nm[0],s=nm.slice(1);return b+(s===''?"'":s==="'"?'':'2')}
function invSeq(a){return a.slice().reverse().map(inv)}
/* ---- notation -> cube-frame atomic moves (rotations removed) ---- */
var FACE_VEC={U:[0,1,0],D:[0,-1,0],R:[1,0,0],L:[-1,0,0],F:[0,0,1],B:[0,0,-1]};
function matMul(A,B){var C=[[0,0,0],[0,0,0],[0,0,0]];for(var i=0;i<3;i++)for(var j=0;j<3;j++)for(var k=0;k<3;k++)C[i][j]+=A[i][k]*B[k][j];return C}
function matVec(A,v){return[A[0][0]*v[0]+A[0][1]*v[1]+A[0][2]*v[2],A[1][0]*v[0]+A[1][1]*v[1]+A[1][2]*v[2],A[2][0]*v[0]+A[2][1]*v[1]+A[2][2]*v[2]]}
function colsToMat(c0,c1,c2){return[[c0[0],c1[0],c2[0]],[c0[1],c1[1],c2[1]],[c0[2],c1[2],c2[2]]]}
var ID3=[[1,0,0],[0,1,0],[0,0,1]];
/* rotation X: new U = old F, new F = old D, new R = R  (columns = images of x,y,z unit vectors  R=x U=y F=z) */
var ROTM={ x:colsToMat([1,0,0],[0,0,1],[0,-1,0]),  /* R->R, U->F, F->D */
           y:colsToMat([0,0,-1],[0,1,0],[1,0,0]),  /* R->B, U->U, F->R */
           z:colsToMat([0,1,0],[-1,0,0],[0,0,1]) };/* R->U, U->L, F->F */
function nameFor(ax,layer,q){   /* axis vector in cube frame, layer value, clockwise quarter turns about ax -> move name */
  q=((q%4)+4)%4;if(!q)return null;
  if(layer===1){for(var f in FACE_VEC)if(FACE_VEC[f][0]===ax[0]&&FACE_VEC[f][1]===ax[1]&&FACE_VEC[f][2]===ax[2])return f+(q===1?'':q===2?'2':"'")}
  else{var sl={M:[-1,0,0],E:[0,-1,0],S:[0,0,1]};for(var s in sl){var v=sl[s];
    if(v[0]===ax[0]&&v[1]===ax[1]&&v[2]===ax[2])return s+(q===1?'':q===2?'2':"'");
    if(v[0]===-ax[0]&&v[1]===-ax[1]&&v[2]===-ax[2]){q=(4-q)%4;return s+(q===1?'':q===2?'2':"'")}}}
  return null}
function parseAlg(str){   /* returns array of move names in the fixed cube frame (no rotations) */
  var toks=String(str).replace(/[()]/g,' ').trim().split(/\s+/),Q=ID3,out=[];
  toks.forEach(function(t){if(!t)return;
    var m=/^([UDLRFBudlrfbMESxyz])(w?)(2'|'2|2|')?$/.exec(t);if(!m)throw new Error('bad token '+t);
    var b=m[1],w=m[2]==='w',s=m[3]||'',q=s==='2'||s==="2'"||s==="'2"?2:s==="'"?3:1;   /* q = clockwise quarter turns */
    if(b==='x'||b==='y'||b==='z'){for(var k=0;k<q;k++)Q=matMul(Q,ROTM[b]);return}
    var wide=w||(b>='a'&&b<='z'),B=b.toUpperCase(),atoms=[];
    if(B==='M')atoms.push([[-1,0,0],0,q]);else if(B==='E')atoms.push([[0,-1,0],0,q]);else if(B==='S')atoms.push([[0,0,1],0,q]);
    else{var v=FACE_VEC[B];atoms.push([v,1,q]);if(wide)atoms.push([v,0,q])}
    atoms.forEach(function(a){var nm=nameFor(matVec(Q,a[0]),a[1],a[2]);if(nm)out.push(nm)})});
  return out}
/* ---- state ---- */
function Cube(){this.cur=new Uint8Array(54);for(var i=0;i<54;i++)this.cur[i]=i}
Cube.prototype.clone=function(){var c=new Cube();c.cur.set(this.cur);return c};
Cube.prototype.move=function(nm){var mp=MP[nm],o=this.cur,n=new Uint8Array(54);for(var i=0;i<54;i++)n[mp[i]]=o[i];this.cur=n;return this};
Cube.prototype.apply=function(seq){for(var i=0;i<seq.length;i++)this.move(seq[i]);return this};
Cube.prototype.solved=function(){for(var i=0;i<54;i++)if(this.cur[i]!==i)return false;return true};
Cube.prototype.posOf=function(){var p=new Uint8Array(54);for(var i=0;i<54;i++)p[this.cur[i]]=i;return p};   /* home sticker -> where it is now */
/* ---- pieces ---- */
var PIECES=[],PIDX={};   /* each: {refs:[sticker ids], t:'e'|'c'|'m'} */
(function(){var g={};for(var i=0;i<54;i++){var k=SP[i].join();(g[k]=g[k]||[]).push(i)}
  Object.keys(g).forEach(function(k){var a=g[k];PIECES.push({k:k,refs:a,t:a.length===2?'e':a.length===3?'c':'m',pos:SP[a[0]]})});
  PIECES.forEach(function(p,i){PIDX[p.k]=i})})();
function pieceAt(x,y,z){return PIDX[[x,y,z].join()]}
var TIDX=new Int8Array(54).fill(-1);   /* sticker position -> compact index within its type (0..23 for edge/corner stickers) */
(function(){var ec=0,cc=0;PIECES.forEach(function(p){p.refs.forEach(function(s){TIDX[s]=p.t==='e'?ec++:p.t==='c'?cc++:-1})})})();
/* compact index: edge stickers number 0..23 and corner stickers 0..23 separately */
(function(){var ec=0,cc=0,mc=0;for(var i=0;i<54;i++){var p=PIECES[PIDX[SP[i].join()]];TIDX[i]=p.t==='e'?ec++:p.t==='c'?cc++:mc++}})();
var CUBIE_SOLVE_REF=function(x,y,z){return PIECES[pieceAt(x,y,z)].refs[0]};
/* ---- pattern databases and IDA* ---- */
var PDBCACHE={};
function buildPDB(refs,moves){moves=moves||null;   /* refs: reference sticker ids (home positions) of the pieces tracked together */
  var key=refs.join(',')+'|'+(moves?moves.join(''):'');if(PDBCACHE[key])return PDBCACHE[key];
  var k=refs.length,size=Math.pow(24,k),tab=new Uint8Array(size).fill(255),i,j;
  var mv=moves||NAMES.filter(function(n){return 'UDRLFB'.indexOf(n[0])>=0});
  var tr=mv.map(function(n){return MP[n]});
  function enc(a){var v=0;for(var q=k-1;q>=0;q--)v=v*24+TIDX[a[q]];return v}
  var dec=function(v,out){for(var q=0;q<k;q++){out[q]=v%24;v=(v-out[q])/24}};
  /* we need sticker position from compact index per type */
  var posE=[],posC=[],posM=[];for(i=0;i<54;i++){var tt=PIECES[PIDX[SP[i].join()]].t;if(tt==='e')posE[TIDX[i]]=i;else if(tt==='c')posC[TIDX[i]]=i;else posM[TIDX[i]]=i}
  var types=refs.map(function(r){return PIECES[PIDX[SP[r].join()]].t});
  var start=enc(refs);tab[start]=0;var q=new Int32Array(Math.min(size,1<<22)),qh=0,qt=0;
  var dynQ=null;
  /* BFS with a growable queue to keep memory low */
  var cur=[start],nxt,d=0,tmp=new Int32Array(k),np=new Int32Array(k);
  while(cur.length){nxt=[];
    for(i=0;i<cur.length;i++){var v=cur[i];dec(v,tmp);
      for(j=0;j<tr.length;j++){var nv=0,m=tr[j];
        for(var a=k-1;a>=0;a--){var p=types[a]==='e'?posE[tmp[a]]:types[a]==='c'?posC[tmp[a]]:posM[tmp[a]];nv=nv*24+TIDX[m[p]]}
        if(tab[nv]===255){tab[nv]=d+1;nxt.push(nv)}}}
    cur=nxt;d++}
  PDBCACHE[key]=tab;return tab}
/* a search problem */
function Searcher(opts){   /* opts: pieces:[refs] to put home, groups:[[indexes into pieces]], moves:[names], deadline ms */
  this.refs=opts.pieces;this.moves=opts.moves.map(function(n){return MOVEIDX[n]});this.names=opts.moves;
  this.groups=opts.groups.map(function(g){return{idx:g,tab:buildPDB(g.map(function(i){return opts.pieces[i]}),opts.pdbMoves||null)}});
  this.k=opts.pieces.length;this.nodeLimit=opts.nodeLimit||6e6;
}
var TR=NAMES.map(function(n){return MP[n]});
Searcher.prototype.run=function(pos,maxD){   /* pos: current positions of the tracked refs. returns array of names or null */
  var self=this,k=this.k,groups=this.groups,G=groups.length,mv=this.moves,M=mv.length,nodes=0,path=[],limitHit=false;
  var stack=[];for(var d=0;d<=maxD+1;d++)stack.push(new Int8Array(k));
  var gidx=groups.map(function(g){return g.idx}),gtab=groups.map(function(g){return g.tab});
  function hOf(s){var h=0;for(var g=0;g<G;g++){var ix=gidx[g],v=0;for(var q=ix.length-1;q>=0;q--)v=v*24+TIDX[s[ix[q]]];var t=gtab[g][v];if(t>h)h=t}return h}
  function dfs(depth,limit,last){
    var s=stack[depth],h=hOf(s);if(h>limit-depth)return false;if(h===0)return true;if(depth===limit)return false;
    if(++nodes>self.nodeLimit){limitHit=true;return false}
    var ns=stack[depth+1],lax=last>=0?AXIS_OF[last]:-1,lf=last>=0?FIDX[last]:-1;
    for(var j=0;j<M;j++){var m=mv[j];if(last>=0&&AXIS_OF[m]===lax&&FIDX[m]<=lf)continue;
      var t=TR[m];for(var q=0;q<k;q++)ns[q]=t[s[q]];
      path[depth]=m;if(dfs(depth+1,limit,m))return true;if(limitHit)return false}
    return false}
  for(var lim=0;lim<=maxD;lim++){stack[0].set(pos);nodes=0;if(dfs(0,lim,-1))return path.slice(0,lim).map(function(i){return NAMES[i]});if(limitHit)return null}
  return null};
var FIRST=function(nm){return NAMES.indexOf(nm)};
/* ---- algorithm tables (derotated at load) ---- */
var ALG={};
function prepAlgs(){
  var T=root.TCA_ALGS||{};ALG={};
  function prep(arr){return(arr||[]).map(function(a){try{return{name:a[1],seq:parseAlg(a[2])}}catch(e){return null}}).filter(Boolean)}
  ALG.oll=prep((T.cfop||{}).oll);ALG.pll=prep((T.cfop||{}).pll);ALG.cmll=prep((T.roux||{}).cmll);ALG.zbls=prep((T.zb||{}).zbls);ALG.zbll=prep((T.zb||{}).zbll);
  ['pll','cmll','zbll'].forEach(function(k){ALG[k].push({name:'AUF',seq:[]})})}
/* ---- helpers on states ---- */
function pieceSolved(c,p){var pos=c.posOf();return pos[PIECES[p].refs[0]]===PIECES[p].refs[0]}
function refsOf(list){return list.map(function(c){return PIECES[pieceAt(c[0],c[1],c[2])].refs[0]})}
function allSolved(c,refs){var pos=c.posOf();for(var i=0;i<refs.length;i++)if(pos[refs[i]]!==refs[i])return false;return true}
/* coordinates: x right(+) y up(+) z front(+). D layer y=-1. */
var CROSS=refsOf([[0,-1,1],[1,-1,0],[0,-1,-1],[-1,-1,0]]);   /* DF DR DB DL */
var SLOTS=[ /* corner, edge  (FR, BR, BL, FL) */
 refsOf([[1,-1,1],[1,0,1]]), refsOf([[1,-1,-1],[1,0,-1]]), refsOf([[-1,-1,-1],[-1,0,-1]]), refsOf([[-1,-1,1],[-1,0,1]]) ];
var SLOTNAME=['FR','BR','BL','FL'];
var FACEMOVES=NAMES.filter(function(n){return 'UDRLFB'.indexOf(n[0])>=0});
var F2LMOVES=NAMES.filter(function(n){return 'URLFB'.indexOf(n[0])>=0});
function search(c,pieces,groups,moves,maxD,nodeLimit){var s=new Searcher({pieces:pieces,groups:groups,moves:moves,nodeLimit:nodeLimit});var pos=c.posOf();return s.run(pieces.map(function(r){return pos[r]}),maxD)}
function appendMoves(c,seq,out,phase){seq.forEach(function(m){c.move(m);out.push({m:m,ph:phase})})}
/* ----- CFOP ----- */
function solveCFOP(c0){
  var c=c0.clone(),out=[];
  var r=search(c,CROSS,[[0,1,2,3]],FACEMOVES,10,3e6);if(!r)return null;appendMoves(c,r,out,'CROSS');
  var done=[],all=CROSS.slice();
  for(var step=0;step<4;step++){
    var best=null,bs=-1;
    for(var d=1;d<=11&&!best;d++){
      for(var s=0;s<4&&!best;s++){if(done.indexOf(s)>=0)continue;
        var pieces=CROSS.concat([].concat.apply([],done.map(function(i){return SLOTS[i]}))).concat(SLOTS[s]);
        var groups=[[0,1,2,3]];for(var q=4;q<pieces.length;q+=2)groups.push([q,q+1]);
        var pos=c.posOf(),sr=new Searcher({pieces:pieces,groups:groups,moves:F2LMOVES,nodeLimit:4e5});
        var res=sr.run(pieces.map(function(rf){return pos[rf]}),d);
        if(res){best=res;bs=s}}}
    if(!best)return null;appendMoves(c,best,out,'F2L '+(step+1));done.push(bs)}
  /* OLL */
  var ok=false,cand=null;
  function llOriented(cc){for(var i=0;i<9;i++){if(cc.cur[i]!==undefined&&Math.floor(cc.cur[i]/9)!==0)return false}return true}
  function f2lIntact(cc){return allSolved(cc,CROSS.concat([].concat.apply([],SLOTS)))}
  if(!llOriented(c)){
    ALG.oll.forEach(function(a){for(var k=0;k<4;k++){var t=c.clone();for(var u=0;u<k;u++)t.move('U');t.apply(a.seq);if(llOriented(t)&&f2lIntact(t)){var len=a.seq.length+(k?1:0);if(!cand||len<cand.len)cand={len:len,k:k,a:a}}}});
    if(!cand)return null;
    var pre=cand.k===1?['U']:cand.k===2?['U2']:cand.k===3?["U'"]:[];appendMoves(c,pre.concat(cand.a.seq),out,'OLL')}
  /* PLL */
  if(!c.solved()){cand=null;
    ALG.pll.forEach(function(a){for(var k=0;k<4;k++)for(var j=0;j<4;j++){var t=c.clone();for(var u=0;u<k;u++)t.move('U');t.apply(a.seq);for(u=0;u<j;u++)t.move('U');
      if(t.solved()){var len=a.seq.length+(k?1:0)+(j?1:0);if(!cand||len<cand.len)cand={len:len,k:k,j:j,a:a}}}});
    if(!cand)return null;
    var P=cand.k===1?['U']:cand.k===2?['U2']:cand.k===3?["U'"]:[],Z=cand.j===1?['U']:cand.j===2?['U2']:cand.j===3?["U'"]:[];
    appendMoves(c,P.concat(cand.a.seq,Z),out,'PLL')}
  return c.solved()?out:null}

/* ----- generic step: search for a set of pieces with a move set ----- */
var PDB_M=FACEMOVES.concat(['M','M2',"M'"]);
function stepSearch(c,pieces,groups,moves,maxD,nodeLimit,pdbMoves){
  var sr=new Searcher({pieces:pieces,groups:groups,moves:moves,nodeLimit:nodeLimit,pdbMoves:pdbMoves||null});var pos=c.posOf();
  return sr.run(pieces.map(function(r){return pos[r]}),maxD)}
var UMOVES=['U','U2',"U'"];
function aufSeq(k){return k===1?['U']:k===2?['U2']:k===3?["U'"]:[]}
var FB=refsOf([[-1,-1,0],[-1,0,1],[-1,0,-1],[-1,-1,1],[-1,-1,-1]]);   /* DL FL BL DFL DBL */
var SBp=refsOf([[1,-1,0],[1,0,1],[1,0,-1],[1,-1,1],[1,-1,-1]]);      /* DR FR BR DFR DBR */
var ALLC=refsOf([[1,1,1],[1,1,-1],[-1,1,-1],[-1,1,1],[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]]);
function f2lDone(cc){return allSolved(cc,CROSS.concat([].concat.apply([],SLOTS)))}
function firstBlock(c,out,label){
  var r=stepSearch(c,FB,[[0,1,2],[3,4],[0,3],[1,3],[2,4],[0,4]],FACEMOVES,11,3e6,PDB_M);
  if(!r)return false;appendMoves(c,r,out,label);return true}
/* ----- ROUX ----- */
var LSE=null;
function buildLSE(){
  if(LSE)return;
  var refs=refsOf([[0,1,1],[0,1,-1],[-1,1,0],[1,1,0],[0,-1,1],[0,-1,-1],[0,1,0],[0,0,1],[0,-1,0],[0,0,-1]]);
  var EM=new Int8Array(54).fill(-1),CM=new Int8Array(54).fill(-1),n=0,i;
  /* sticker positions that the 6 LSE edges and 4 centres can reach */
  var ePos=[[0,1,1],[0,1,-1],[-1,1,0],[1,1,0],[0,-1,1],[0,-1,-1]].map(function(p){return PIECES[pieceAt(p[0],p[1],p[2])].refs});
  ePos.forEach(function(rs){rs.forEach(function(r){EM[r]=n++})});
  n=0;[[0,1,0],[0,0,1],[0,-1,0],[0,0,-1]].forEach(function(p){CM[PIECES[pieceAt(p[0],p[1],p[2])].refs[0]]=n++});
  var mv=['U','U2',"U'",'M','M2',"M'"].map(function(m){return MP[m]});
  function key(s){var v=0;for(var q=0;q<6;q++)v=v*12+EM[s[q]];for(q=6;q<10;q++)v=v*4+CM[s[q]];return v}
  var start=new Int8Array(refs),tab=new Map();tab.set(key(start),0);var cur=[start],d=0;
  while(cur.length){var nx=[];d++;
    for(i=0;i<cur.length;i++){var s=cur[i];for(var j=0;j<6;j++){var t=new Int8Array(10),m=mv[j];for(var q=0;q<10;q++)t[q]=m[s[q]];var k=key(t);if(!tab.has(k)){tab.set(k,d);nx.push(t)}}}
    cur=nx}
  LSE={refs:refs,tab:tab,key:key,corner:refsOf([[1,1,1]])[0]}}
function lseSolve(c){
  buildLSE();var pos=c.posOf(),s=new Int8Array(10),i;for(i=0;i<10;i++)s[i]=pos[LSE.refs[i]];
  var cp=pos[LSE.corner],mvN=['U','U2',"U'",'M','M2',"M'"],mv=mvN.map(function(m){return MP[m]}),goalCorner=LSE.corner;
  var AX=mvN.map(function(m){return AXIS_OF[MOVEIDX[m]]}),FX=mvN.map(function(m){return FIDX[MOVEIDX[m]]});
  var path=[],tab=LSE.tab,key=LSE.key,nodes=0,stack=[],lim;
  for(i=0;i<30;i++)stack.push(new Int8Array(10));
  function dfs(d,last,corner){
    var st=stack[d],h=tab.get(key(st));if(h===undefined)return false;
    if(h===0&&corner===goalCorner)return true;
    if(d+h>lim||d>=lim||++nodes>3e6)return false;
    var ns=stack[d+1];
    for(var j=0;j<6;j++){if(last>=0&&AX[j]===AX[last]&&FX[j]<=FX[last])continue;
      var m=mv[j];for(var q=0;q<10;q++)ns[q]=m[st[q]];path[d]=mvN[j];
      if(dfs(d+1,j,m[corner]))return true}
    return false}
  for(lim=0;lim<=24;lim++){stack[0].set(s);nodes=0;if(dfs(0,-1,cp))return path.slice(0,lim)}
  return null}
function solveRoux(c0){
  var c=c0.clone(),out=[];
  if(!firstBlock(c,out,'FIRST BLOCK'))return null;
  var sm=['U','U2',"U'",'R','R2',"R'",'M','M2',"M'"];
  /* second block in two steps: corner+edge square, then the front pair */
  var r=stepSearch(c,[SBp[0],SBp[2],SBp[4]],[[0,1],[1,2],[0,2],[0,1,2]],sm,12,2.5e6,PDB_M);
  if(!r)return null;appendMoves(c,r,out,'SECOND BLOCK');
  r=stepSearch(c,SBp,[[0,1,2],[3,4],[0,3],[1,3],[2,4],[0,4]],sm,12,2.5e6,PDB_M);
  if(!r)return null;appendMoves(c,r,out,'SECOND BLOCK');
  /* CMLL */
  if(!allSolved(c,ALLC)){var cand=null;
    ALG.cmll.forEach(function(a){for(var k=0;k<4;k++)for(var j=0;j<4;j++){var t=c.clone();t.apply(aufSeq(k)).apply(a.seq).apply(aufSeq(j));
      if(allSolved(t,ALLC)&&allSolved(t,FB.concat(SBp))){var len=a.seq.length+(k?1:0)+(j?1:0);if(!cand||len<cand.len)cand={len:len,k:k,j:j,a:a}}}});
    if(!cand)return null;appendMoves(c,aufSeq(cand.k).concat(cand.a.seq,aufSeq(cand.j)),out,'CMLL')}
  /* LSE */
  var seq=lseSolve(c);if(!seq)return null;seq.forEach(function(m){c.move(m);out.push({m:m,ph:'LSE'})});
  return c.solved()?out:null}
/* ----- ZB ----- */
function eoLL(cc){return [1,3,5,7].every(function(i){return cc.cur[i]<9})}
function solveZB(c0){
  var c=c0.clone(),out=[];
  if(!firstBlock(c,out,'FIRST BLOCK'))return null;
  var sm=['U','U2',"U'",'R','R2',"R'",'M','M2',"M'"];
  var CEN=refsOf([[0,1,0],[0,0,1],[0,-1,0],[0,0,-1]]);
  var r=stepSearch(c,[SBp[0],CROSS[0],CROSS[2]].concat(CEN),[[0,1,2],[0,1],[0,2],[1,2],[3,4,5,6]],sm,13,3e6,PDB_M);   /* DR DF DB (+ centres back home) */
  if(!r)return null;appendMoves(c,r,out,'CROSS');
  var um=['U','U2',"U'",'R','R2',"R'"],pp=[SLOTS[1][0],SLOTS[1][1]].concat(CROSS);
  r=stepSearch(c,pp,[[0,1],[2,3,4,5]],um,11,3e6,PDB_M);
  if(!r){r=stepSearch(c,pp.concat(FB),[[0,1],[2,3,4,5],[6,7,8],[9,10],[6,9],[7,9],[8,10]],FACEMOVES,11,4e6,PDB_M)}
  if(!r)return null;appendMoves(c,r,out,'F2L-1');
  var ok=false;
  if(!f2lDone(c)){var cand=null;
    ALG.zbls.forEach(function(a){for(var k=0;k<4;k++){var t=c.clone();t.apply(aufSeq(k)).apply(a.seq);
      if(f2lDone(t)&&eoLL(t)){var len=a.seq.length+(k?1:0);if(!cand||len<cand.len)cand={len:len,k:k,a:a}}}});
    if(cand){appendMoves(c,aufSeq(cand.k).concat(cand.a.seq),out,'ZBLS');ok=true}
    else{ /* no table case: finish the last pair by search and orient by OLL */
      var pr=stepSearch(c,SLOTS[0].concat(CROSS,SLOTS[1],SLOTS[2],SLOTS[3]),[[0,1],[2,3,4,5],[6,7],[8,9],[10,11]],FACEMOVES,12,4e6,null);
      if(!pr)return null;appendMoves(c,pr,out,'F2L-1');
      return finishCFOP(c,out)}}
  if(!c.solved()){var cd=null;
    ALG.zbll.forEach(function(a){for(var k=0;k<4;k++)for(var j=0;j<4;j++){var t=c.clone();t.apply(aufSeq(k)).apply(a.seq).apply(aufSeq(j));
      if(t.solved()){var len=a.seq.length+(k?1:0)+(j?1:0);if(!cd||len<cd.len)cd={len:len,k:k,j:j,a:a}}}});
    if(!cd)return finishCFOP(c,out);
    appendMoves(c,aufSeq(cd.k).concat(cd.a.seq,aufSeq(cd.j)),out,'ZBLL')}
  return c.solved()?out:null}
function finishCFOP(c,out){
  function llOriented(cc){for(var i=0;i<9;i++)if(Math.floor(cc.cur[i]/9)!==0)return false;return true}
  var cand=null;
  if(!llOriented(c)){ALG.oll.forEach(function(a){for(var k=0;k<4;k++){var t=c.clone();t.apply(aufSeq(k)).apply(a.seq);if(llOriented(t)&&f2lDone(t)){var len=a.seq.length+(k?1:0);if(!cand||len<cand.len)cand={len:len,k:k,a:a}}}});
    if(!cand)return null;appendMoves(c,aufSeq(cand.k).concat(cand.a.seq),out,'OLL')}
  if(!c.solved()){cand=null;ALG.pll.forEach(function(a){for(var k=0;k<4;k++)for(var j=0;j<4;j++){var t=c.clone();t.apply(aufSeq(k)).apply(a.seq).apply(aufSeq(j));if(t.solved()){var len=a.seq.length+(k?1:0)+(j?1:0);if(!cand||len<cand.len)cand={len:len,k:k,j:j,a:a}}}});
    if(!cand)return null;appendMoves(c,aufSeq(cand.k).concat(cand.a.seq,aufSeq(cand.j)),out,'PLL')}
  return c.solved()?out:null}
var API={solveRoux:solveRoux,solveZB:solveZB,NAMES:NAMES,MP:MP,DESC:DESC,Cube:Cube,parseAlg:parseAlg,inv:inv,invSeq:invSeq,SP:SP,SN:SN,prepAlgs:prepAlgs,ALG:function(){return ALG},
  solveCFOP:solveCFOP,search:search,CROSS:CROSS,SLOTS:SLOTS,refsOf:refsOf,allSolved:allSolved,appendMoves:appendMoves,FACEMOVES:FACEMOVES,F2LMOVES:F2LMOVES,Searcher:Searcher,buildPDB:buildPDB,PIECES:PIECES,pieceAt:pieceAt,TIDX:TIDX};
return API}

/* ====================================================================== UI + 3D cube (uses E = the engine above) */
window.TCA_ENGINE_FN=ENGINE;   /* v2.18: CUBE SOLVER (solver.js) reuses this offline engine */
var E=ENGINE(window);E.prepAlgs();
var KEYS='tca_battle_v1';
var SUBS=[3,4,5,6,7,8,10,12,15,20,25,30,35,40,45,50,60,75,90,120];
var METHODS=[['cfop','CFOP','Cross \u00B7 F2L \u00B7 OLL \u00B7 PLL'],['roux','ROUX','First block \u00B7 Second block \u00B7 CMLL \u00B7 LSE'],['zb','ZB','First block \u00B7 F2L-1 \u00B7 ZBLS \u00B7 ZBLL']];
var CCOL=['#f6f6f1','#d8222d','#12b455','#ffd10a','#ff7a10','#1660ea'];
function hexRGB(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
var CRGB=CCOL.map(hexRGB);
var SV=(function(){var d={method:'cfop',sub:5,mode:'race',insp:false,look:'stack',w:0,l:0,d:0,streak:0,best:0,snd:true,vol:.8,base:null};
  try{var j=JSON.parse(localStorage.getItem(KEYS)||'null');if(j)for(var k in d)if(j[k]!==undefined)d[k]=j[k]}catch(e){}return d})();
if(!(SV.sub>=1.5&&SV.sub<=300))SV.sub=5;   /* a bad saved value (NaN) would stop the AI from ever solving */
function save(){try{localStorage.setItem(KEYS,JSON.stringify(SV))}catch(e){}}
function $(id){return document.getElementById(id)}
function rnd(a,b){return a+Math.random()*(b-a)}
function f2(t){t=Math.max(0,t);if(t>=60){var m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)}return t.toFixed(2)}
function holdMs(){try{return(window.TCA&&TCA.ST&&TCA.ST.hold)||300}catch(e){return 300}}
function vib(n){try{if(window.TCA&&TCA.ST&&TCA.ST.vib===false)return;if(navigator.vibrate)navigator.vibrate(n)}catch(e){}}
function beepx(f,d){try{if(typeof beep==='function')beep(f,d)}catch(e){}}


/* ---------------------------------------------------------------- REALISTIC CUBE CLICK (synthesised, no files)
   A real turn is three things at once: a bright plastic tick (high band-passed noise, ~20 ms), a sharp edge clack (very short high noise) and a
   small hollow thump of the cube body (a falling 130-230 Hz tone). Every click randomises pitch, level and tone so a long scramble never sounds like a machine gun.
   Half turns (R2) click twice. Left cube is panned a little left, the AI cube a little right. */
var SND={ctx:null,nb:null,out:null,last:0,n:0};
function sndCtx(){
  if(SND.ctx)return SND.ctx;
  try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;var c=new AC();SND.ctx=c;
    var cm=c.createDynamicsCompressor();cm.threshold.value=-14;cm.knee.value=10;cm.ratio.value=6;cm.attack.value=.002;cm.release.value=.08;
    var mg=c.createGain();mg.gain.value=.9;cm.connect(mg);mg.connect(c.destination);SND.out=cm;
    var len=Math.floor(c.sampleRate*.15),b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<len;i++)d[i]=Math.random()*2-1;SND.nb=b;return c}catch(e){return null}}
function sndWake(){try{var c=sndCtx();if(c&&c.state==='suspended')c.resume()}catch(e){}}
function sndOn(){return SV.snd!==false}
function clickNow(pan,vel,tone){
  var c=sndCtx();if(!c||!SND.out)return;if(c.state==='suspended'){c.resume();return}
  var t=c.currentTime+.002,v=Math.max(.05,Math.min(1.2,(vel||1)*(SV.vol==null?.8:SV.vol))),tn=tone||1,out=SND.out,nodes=[];
  var bus=c.createGain();bus.gain.value=v;
  var pn=null;try{if(c.createStereoPanner){pn=c.createStereoPanner();pn.pan.value=Math.max(-1,Math.min(1,pan||0));bus.connect(pn);pn.connect(out)}else bus.connect(out)}catch(e){bus.connect(out)}
  function noise(f,q,type,g,dur,off){
    var s=c.createBufferSource();s.buffer=SND.nb;s.playbackRate.value=.9+Math.random()*.25;var bq=c.createBiquadFilter();bq.type=type;bq.frequency.value=f;bq.Q.value=q;
    var ge=c.createGain();ge.gain.setValueAtTime(0,t);ge.gain.linearRampToValueAtTime(g,t+.0012);ge.gain.exponentialRampToValueAtTime(.0008,t+dur);
    s.connect(bq);bq.connect(ge);ge.connect(bus);s.start(t,off||Math.random()*.05);s.stop(t+dur+.02);nodes.push(s)}
  noise(3300*tn*(.88+Math.random()*.25),1.1,'bandpass',.95,.024);          /* plastic tick */
  noise(7200*(.9+Math.random()*.2),.7,'highpass',.42,.008);                /* edge clack */
  noise(1500*tn*(.9+Math.random()*.2),5,'bandpass',.32,.04);               /* hollow plastic ring */
  var o=c.createOscillator(),og=c.createGain(),f0=(190+Math.random()*60)*tn;o.type='sine';
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.55,t+.05);
  og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.55,t+.002);og.gain.exponentialRampToValueAtTime(.001,t+.055);
  o.connect(og);og.connect(bus);o.start(t);o.stop(t+.07);
  o.onended=function(){try{bus.disconnect();if(pn)pn.disconnect()}catch(e){}}}
function cubeClick(pan,vel,tone){
  if(!sndOn())return;var now=performance.now();
  if(now-SND.last<11)return;SND.last=now;           /* never stack clicks closer than 11 ms */
  clickNow(pan,vel,tone)}
function tone(f,at,dur,type,g){var c=SND.ctx;if(!c||!SND.out)return;var o=c.createOscillator(),ge=c.createGain(),t=c.currentTime+at;o.type=type||'triangle';o.frequency.setValueAtTime(f,t);
  ge.gain.setValueAtTime(0,t);ge.gain.linearRampToValueAtTime(g||.2,t+.012);ge.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(ge);ge.connect(SND.out);o.start(t);o.stop(t+dur+.03)}
function fanfare(res){if(!sndOn())return;var c=sndCtx();if(!c)return;if(c.state==='suspended')c.resume();var v=(SV.vol==null?.8:SV.vol);
  if(res==='win'){[523.25,659.25,783.99,1046.5].forEach(function(f,i){tone(f,i*.11,.32,'triangle',.22*v);tone(f*2,i*.11,.2,'sine',.07*v)});tone(1046.5,.5,.7,'triangle',.24*v);tone(1318.5,.5,.7,'sine',.12*v);tone(783.99,.5,.7,'triangle',.14*v)}
  else if(res==='lose'){tone(392,0,.28,'triangle',.18*v);tone(329.63,.2,.5,'triangle',.18*v)}
  else{tone(523.25,0,.25,'triangle',.15*v);tone(523.25,.18,.35,'triangle',.15*v)}}
function turnSound(c,name,n){
  if(!sndOn())return;var d=E.DESC[name],half=d&&d.turns===2,pan=c.pan||0,k;
  for(k=0;k<n;k++)(function(kk){setTimeout(function(){
    cubeClick(pan,(.75+Math.random()*.4)*(c.vol||1),.9+Math.random()*.22);
    if(half)setTimeout(function(){cubeClick(pan,.6+Math.random()*.3,1.05+Math.random()*.2)},38)},kk*26)})(k)}

/* ---------------------------------------------------------------- 3D cube (canvas, own renderer) */
var LN=[[0,1,0,0],[1,0,0,1],[0,0,1,2],[0,-1,0,3],[-1,0,0,4],[0,0,-1,5]];
function rotCW(v,ax){var cx=ax[1]*v[2]-ax[2]*v[1],cy=ax[2]*v[0]-ax[0]*v[2],cz=ax[0]*v[1]-ax[1]*v[0],d=ax[0]*v[0]+ax[1]*v[1]+ax[2]*v[2];
  return[-cx+ax[0]*d,-cy+ax[1]*d,-cz+ax[2]*d]}
function rod(v,k,ph){var c=Math.cos(ph),s=Math.sin(ph),cx=k[1]*v[2]-k[2]*v[1],cy=k[2]*v[0]-k[0]*v[2],cz=k[0]*v[1]-k[1]*v[0],d=(k[0]*v[0]+k[1]*v[1]+k[2]*v[2])*(1-c);
  return[v[0]*c+cx*s+k[0]*d,v[1]*c+cy*s+k[1]*d,v[2]*c+cz*s+k[2]*d]}
function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function Cube3D(canvas){
  var me=this;me.cv=canvas;me.ctx=canvas.getContext('2d');me.yaw=-.62;me.pitch=.5;me.zoom=1;me.auto=false;me.vx=0;me.vy=0;me.dirty=true;me.clock=null;me.W=0;me.H=0;me.dpr=1;
  me.cub=[];me.base=null;me.tl={moves:[],st:[],du:[]};me.k=0;me.anim=null;me.drag=false;me.ptr={};me.pd=0;
  me.init();me.snapshot();
  var cv=canvas;
  cv.addEventListener('pointerdown',function(e){try{cv.setPointerCapture(e.pointerId)}catch(x){}me.ptr[e.pointerId]={x:e.clientX,y:e.clientY};me.drag=true;me.vx=me.vy=0;
    var ks=Object.keys(me.ptr);if(ks.length===2){var a=me.ptr[ks[0]],b=me.ptr[ks[1]];me.pd=Math.hypot(a.x-b.x,a.y-b.y)}e.stopPropagation()});
  cv.addEventListener('pointermove',function(e){var p=me.ptr[e.pointerId];if(!p)return;var ks=Object.keys(me.ptr);
    if(ks.length>=2){me.ptr[e.pointerId]={x:e.clientX,y:e.clientY};var a=me.ptr[ks[0]],b=me.ptr[ks[1]],d=Math.hypot(a.x-b.x,a.y-b.y);if(me.pd>0)me.setZoom(me.zoom*d/me.pd);me.pd=d;return}
    var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;me.yaw+=dx*.011;me.pitch=Math.max(-1.45,Math.min(1.45,me.pitch+dy*.011));me.vx=dx*.011;me.vy=dy*.011;me.dirty=true});
  function up(e){delete me.ptr[e.pointerId];me.pd=0;if(!Object.keys(me.ptr).length)me.drag=false}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',function(e){e.preventDefault();me.setZoom(me.zoom*(e.deltaY<0?1.1:.91))},{passive:false});
  cv.addEventListener('dblclick',function(){me.yaw=-.62;me.pitch=.5;me.zoom=1;me.vx=me.vy=0;me.dirty=true});
}
Cube3D.prototype.init=function(){var c=[];for(var x=-1;x<=1;x++)for(var y=-1;y<=1;y++)for(var z=-1;z<=1;z++){var p=[x,y,z],st=[];
    for(var i=0;i<6;i++){var n=LN[i];st.push(p[0]*n[0]+p[1]*n[1]+p[2]*n[2]===1)}
    c.push({p:p,r:[[1,0,0],[0,1,0],[0,0,1]],st:st})}this.cub=c};
Cube3D.prototype.snapshot=function(){this.base=this.cub.map(function(c){return{p:c.p.slice(),r:c.r.map(function(v){return v.slice()}),st:c.st}})};
Cube3D.prototype.restore=function(){this.cub=this.base.map(function(c){return{p:c.p.slice(),r:c.r.map(function(v){return v.slice()}),st:c.st}})};
Cube3D.prototype.mv=function(nm){var d=E.DESC[nm],ax=d.ax;this.cub.forEach(function(c){if(c.p[0]*ax[0]+c.p[1]*ax[1]+c.p[2]*ax[2]!==d.layer)return;
    for(var t=0;t<d.turns;t++){c.p=rotCW(c.p,ax);c.r=[rotCW(c.r[0],ax),rotCW(c.r[1],ax),rotCW(c.r[2],ax)]}})};
Cube3D.prototype.setTimeline=function(baseMoves,tl){this.init();for(var i=0;i<baseMoves.length;i++)this.mv(baseMoves[i]);this.snapshot();this.tl=tl||{moves:[],st:[],du:[]};this.k=0;this.anim=null;this.dirty=true};
Cube3D.prototype.setTime=function(t){var tl=this.tl,n=tl.moves.length,kk=0,was=this.k;
  while(kk<n&&tl.st[kk]+tl.du[kk]<=t)kk++;
  if(kk<this.k){this.restore();for(var i=0;i<kk;i++)this.mv(tl.moves[i])}else for(var j=this.k;j<kk;j++)this.mv(tl.moves[j]);
  this.k=kk;
  if(this.snd&&kk!==was){var df=kk-was;   /* a move just snapped into place: click */
    if(df>0)turnSound(this,tl.moves[kk-1],df>3?1:df);else if(df>-3)turnSound(this,tl.moves[kk],1)}var a=null;if(kk<n&&t>=tl.st[kk]){a={m:tl.moves[kk],p:(t-tl.st[kk])/tl.du[kk]}}
  if(a||this.anim||kk!==this._kk)this.dirty=true;this._kk=kk;this.anim=a};
Cube3D.prototype.setZoom=function(z){this.zoom=Math.max(.55,Math.min(2.4,z));this.dirty=true};
Cube3D.prototype.resize=function(){var cv=this.cv,w=cv.clientWidth,h=cv.clientHeight,d=Math.min(window.devicePixelRatio||1,2);if(!w||!h)return;
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}this.W=w;this.H=h;this.dpr=d;this.dirty=true};
Cube3D.prototype.frame=function(dt){
  if(this.clock)this.setTime(this.clock());
  if(this.auto&&!this.drag){this.yaw+=dt*.6;this.dirty=true}
  if(!this.drag&&(Math.abs(this.vx)>.0008||Math.abs(this.vy)>.0008)){this.yaw+=this.vx;this.pitch=Math.max(-1.45,Math.min(1.45,this.pitch+this.vy));this.vx*=.93;this.vy*=.93;this.dirty=true}
  if(this.dirty){this.dirty=false;this.draw()}};
/* rounded quad path from 4 projected points (k = corner radius as a share of the edge) */
function rq(ctx,p,k){ctx.beginPath();for(var i=0;i<4;i++){var P=p[i],A=p[(i+3)&3],B=p[(i+1)&3],sx=P[0]+(A[0]-P[0])*k,sy=P[1]+(A[1]-P[1])*k;
    if(i===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);ctx.quadraticCurveTo(P[0],P[1],P[0]+(B[0]-P[0])*k,P[1]+(B[1]-P[1])*k)}ctx.closePath()}
function shade(rg,f){f=Math.max(0,f);return'rgb('+Math.min(255,Math.round(rg[0]*f))+','+Math.min(255,Math.round(rg[1]*f))+','+Math.min(255,Math.round(rg[2]*f))+')'}
Cube3D.prototype.draw=function(){
  var ctx=this.ctx,W=this.W,H=this.H;if(!W){this.resize();W=this.W;H=this.H;if(!W)return}
  ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.clearRect(0,0,W,H);
  var cx=W/2,cy=H/2+H*.015,K=Math.min(W,H)*.15*this.zoom,D=7.2,cy_=Math.cos(this.yaw),sy=Math.sin(this.yaw),cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
  function view(v){var x=v[0]*cy_+v[2]*sy,z=-v[0]*sy+v[2]*cy_,y=v[1]*cp-z*sp,z2=v[1]*sp+z*cp;return[x,y,z2]}
  function prj(v){var s=D/(D-v[2]);return[cx+K*v[0]*s,cy-K*v[1]*s]}
  var fy=cy+K*2.3;
  /* soft studio floor: wide glow, then a tight contact shadow */
  var g=ctx.createRadialGradient(cx,fy,2,cx,fy,K*3.1);g.addColorStop(0,'rgba(120,160,255,.14)');g.addColorStop(1,'rgba(120,160,255,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,fy,K*3.1,K*.8,0,0,6.2832);ctx.fill();
  g=ctx.createRadialGradient(cx,fy,2,cx,fy,K*2.2);g.addColorStop(0,'rgba(0,0,0,.78)');g.addColorStop(.55,'rgba(0,0,0,.38)');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,fy,K*2.2,K*.5,0,0,6.2832);ctx.fill();
  var an=this.anim,ax=null,phi=0,mvLayer=0,faces=[],i,j;
  if(an){var d=E.DESC[an.m];ax=d.ax;mvLayer=d.layer;phi=-d.turns*Math.PI/2*ease(Math.max(0,Math.min(1,an.p)))}
  var L=[-.38,.62,.69],LL=Math.sqrt(L[0]*L[0]+L[1]*L[1]+L[2]*L[2]);L=[L[0]/LL,L[1]/LL,L[2]/LL];
  var Hh=[L[0],L[1],L[2]+1],HL=Math.sqrt(Hh[0]*Hh[0]+Hh[1]*Hh[1]+Hh[2]*Hh[2]);Hh=[Hh[0]/HL,Hh[1]/HL,Hh[2]/HL];   /* Blinn half-vector for a viewer on +z */
  /* dark inner core, so the gaps between the cubies are black plastic and not see-through */
  for(i=0;i<6;i++){var cn=LN[i],a0=cn[0]!==0?0:cn[1]!==0?1:2,b0=(a0+1)%3,c0=(a0+2)%3,sg0=cn[a0],nn=[cn[0],cn[1],cn[2]],fc0=[nn[0]*1.47,nn[1]*1.47,nn[2]*1.47],fv0=view(fc0),nv0=view(nn);
    if(nv0[0]*(0-fv0[0])+nv0[1]*(0-fv0[1])+nv0[2]*(D-fv0[2])<=0)continue;
    var u0=[0,0,0],w0=[0,0,0];u0[b0]=1;w0[c0]=1;var cq=[];[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(function(q){cq.push(prj(view([fc0[0]+(u0[0]*q[0]+w0[0]*q[1])*1.47,fc0[1]+(u0[1]*q[0]+w0[1]*q[1])*1.47,fc0[2]+(u0[2]*q[0]+w0[2]*q[1])*1.47])))});
    ctx.beginPath();ctx.moveTo(cq[0][0],cq[0][1]);for(j=1;j<4;j++)ctx.lineTo(cq[j][0],cq[j][1]);ctx.closePath();ctx.fillStyle='#04050a';ctx.fill()}
  for(i=0;i<this.cub.length;i++){var c=this.cub[i],moving=ax&&(c.p[0]*ax[0]+c.p[1]*ax[1]+c.p[2]*ax[2]===mvLayer);
    for(j=0;j<6;j++){var ln=LN[j],a=ln[0]!==0?0:ln[1]!==0?1:2,b=(a+1)%3,cc=(a+2)%3,sg=ln[a];
      var n=[c.r[a][0]*sg,c.r[a][1]*sg,c.r[a][2]*sg],u=c.r[b],w=c.r[cc],ce=c.p;
      if(moving){n=rod(n,ax,phi);u=rod(u,ax,phi);w=rod(w,ax,phi);ce=rod(ce,ax,phi)}
      var fc=[ce[0]+n[0]*.5,ce[1]+n[1]*.5,ce[2]+n[2]*.5],fv=view(fc),nv=view(n);
      if(nv[0]*(0-fv[0])+nv[1]*(0-fv[1])+nv[2]*(D-fv[2])<=0)continue;
      var dx=fv[0],dy=fv[1],dz=D-fv[2];
      faces.push({fc:fc,u:u,w:w,n:n,nv:nv,d:dx*dx+dy*dy+dz*dz,st:c.st[j]?ln[3]:-1})}}
  faces.sort(function(p,q){return q.d-p.d});
  ctx.lineJoin='round';var lw=K*.06;
  for(i=0;i<faces.length;i++){var f=faces[i];
    function quad(s){var out=[];[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(function(q){var v=[f.fc[0]+(f.u[0]*q[0]+f.w[0]*q[1])*s,f.fc[1]+(f.u[1]*q[0]+f.w[1]*q[1])*s,f.fc[2]+(f.u[2]*q[0]+f.w[2]*q[1])*s];out.push(prj(view(v)))});return out}
    var nl=Math.max(0,f.nv[0]*L[0]+f.nv[1]*L[1]+f.nv[2]*L[2]),sh=Math.max(0,f.nv[0]*Hh[0]+f.nv[1]*Hh[1]+f.nv[2]*Hh[2]),spec=Math.pow(sh,26),lf=.6+.46*nl;
    var q1=quad(.488);
    if(f.st<0){   /* inside face of a cubie (only seen while a layer turns): plain dark plastic */
      var bv=Math.round(8+22*nl);rq(ctx,q1,.15);ctx.fillStyle='rgb('+bv+','+(bv+1)+','+(bv+6)+')';ctx.fill();
      ctx.lineWidth=Math.max(.6,lw*.5);ctx.strokeStyle='rgba(190,210,255,'+(.05+.1*nl).toFixed(3)+')';ctx.stroke();continue}
    /* STICKERLESS tile: the whole face is coloured plastic, with a rounded bevel, a raised flat and a soft dome shine */
    var rg=CRGB[f.st],bi=0,bd=-1e9,q2=quad(.41),q3=quad(.455),mx=0,my=0;
    for(j=0;j<4;j++){var sc=-q1[j][0]*.55-q1[j][1]*.85;if(sc>bd){bd=sc;bi=j}mx+=q1[j][0]/4;my+=q1[j][1]/4}
    var pA=q1[bi],pB=q1[(bi+2)&3],e1=q1[(bi+1)&3],e3=q1[(bi+3)&3];
    /* 1. outer body of the tile: the bevel, a little darker than the face so it reads as thickness */
    var gb=ctx.createLinearGradient(pA[0],pA[1],pB[0],pB[1]);gb.addColorStop(0,shade(rg,lf*.9));gb.addColorStop(1,shade(rg,lf*.5));
    rq(ctx,q1,.2);ctx.fillStyle=gb;ctx.fill();
    /* 2. bevel light: bright on the two edges that face the lamp, dark on the two that face away */
    ctx.lineCap='round';var bw=Math.max(.8,K*.075);
    ctx.lineWidth=bw;ctx.strokeStyle='rgba(255,255,255,'+(.16+.34*nl).toFixed(3)+')';
    ctx.beginPath();ctx.moveTo(e3[0],e3[1]);ctx.lineTo(pA[0],pA[1]);ctx.lineTo(e1[0],e1[1]);ctx.stroke();
    ctx.strokeStyle='rgba(0,0,0,'+(.3+.2*(1-nl)).toFixed(3)+')';
    ctx.beginPath();ctx.moveTo(e1[0],e1[1]);ctx.lineTo(pB[0],pB[1]);ctx.lineTo(e3[0],e3[1]);ctx.stroke();
    /* 3. raised flat of the tile: full face colour with a soft light-to-shadow gradient */
    var pA2=q2[bi],pB2=q2[(bi+2)&3];
    var gr=ctx.createLinearGradient(pA2[0],pA2[1],pB2[0],pB2[1]);gr.addColorStop(0,shade(rg,lf*1.14));gr.addColorStop(.55,shade(rg,lf*.98));gr.addColorStop(1,shade(rg,lf*.8));
    rq(ctx,q2,.24);ctx.fillStyle=gr;ctx.fill();
    /* 4. dome shine: a soft round highlight that sits towards the lit corner, plus a tight specular spot */
    var hx=mx*.62+pA2[0]*.38,hy=my*.62+pA2[1]*.38,hr=Math.hypot(pA2[0]-mx,pA2[1]-my)*1.25+1;
    var dm=ctx.createRadialGradient(hx,hy,0,hx,hy,hr);dm.addColorStop(0,'rgba(255,255,255,'+(.2+.38*spec+.08*nl).toFixed(2)+')');dm.addColorStop(.4,'rgba(255,255,255,'+(.04+.08*spec).toFixed(2)+')');dm.addColorStop(.7,'rgba(0,0,0,0)');dm.addColorStop(1,'rgba(0,0,0,'+(.24+.12*(1-nl)).toFixed(2)+')');
    rq(ctx,q2,.24);ctx.fillStyle=dm;ctx.fill();
    /* 5. fine dark seam where the tile meets the next one */
    rq(ctx,q1,.2);ctx.lineWidth=Math.max(.5,lw*.35);ctx.strokeStyle='rgba(0,0,0,.55)';ctx.stroke()}
};
var CUBES=[],RAF=0,LAST=0,TICKS=[];
function loop(ts){RAF=requestAnimationFrame(loop);var dt=Math.min(.05,(ts-LAST)/1000||0);LAST=ts;for(var i=0;i<CUBES.length;i++)CUBES[i].frame(dt);for(i=0;i<TICKS.length;i++)TICKS[i](ts)}
function startLoop(){if(!RAF){LAST=performance.now();RAF=requestAnimationFrame(loop)}}
function stopLoop(){if(RAF){cancelAnimationFrame(RAF);RAF=0}}

/* ---------------------------------------------------------------- the AI solver runs in a worker (falls back to the main thread) */
var WK=null,WKOK=false,WID=0,WCB={};
function initWorker(){
  try{
    var body='var ENGINE='+ENGINE.toString()+';var E=null;self.onmessage=function(ev){var d=ev.data;if(d.algs){self.TCA_ALGS=d.algs;E=ENGINE(self);E.prepAlgs();return}'+
      'var cu=new E.Cube();cu.apply(d.scr);var fn={cfop:E.solveCFOP,roux:E.solveRoux,zb:E.solveZB}[d.method],r=null;try{r=fn(cu)}catch(x){r=null}self.postMessage({id:d.id,sol:r})};';
    var url=URL.createObjectURL(new Blob([body],{type:'application/javascript'}));WK=new Worker(url);
    WK.onmessage=function(ev){var d=ev.data,cb=WCB[d.id];if(cb){delete WCB[d.id];cb(d.sol)}};
    WK.onerror=function(){WKOK=false;try{WK.terminate()}catch(e){}WK=null;var ks=Object.keys(WCB);ks.forEach(function(k){var cb=WCB[k];delete WCB[k];solveSync(cb.args,cb)})};
    WK.postMessage({algs:window.TCA_ALGS});WKOK=true}catch(e){WK=null;WKOK=false}}
function solveSync(a,cb){setTimeout(function(){var r=null;try{var cu=new E.Cube();cu.apply(a.scr);r={cfop:E.solveCFOP,roux:E.solveRoux,zb:E.solveZB}[a.method](cu)}catch(x){r=null}cb(r)},30)}
function solveAsync(scr,method,cb){
  var id=++WID,done=false;function fin(r){if(done)return;done=true;delete WCB[id];cb(r)}
  if(WK&&WKOK){var f=function(r){fin(r)};f.args={scr:scr,method:method};WCB[id]=f;WK.postMessage({id:id,scr:scr,method:method});
    setTimeout(function(){if(!done){solveSync({scr:scr,method:method},fin)}},9000)}
  else solveSync({scr:scr,method:method},fin)}

/* ---------------------------------------------------------------- helpers */
function makeScramble(){var f='URFDLB',o=[],l=-1,ll=-1;while(o.length<22){var x=Math.floor(Math.random()*6);if(x===l)continue;
    if(ll>=0&&x%3===l%3&&x%3===ll%3)continue;o.push(f[x]+['','2',"'"][Math.floor(Math.random()*3)]);ll=l;l=x}
  /* avoid the rare case where a face and its opposite repeat so much that the scramble is weak: fine for practice */
  return o}
function buildTL(sol,T){
  var n=sol.length,w=[],gap=[],prev=null,sum=0,i;
  for(i=0;i<n;i++){var m=sol[i].m,ph=sol[i].ph,b=m[1]==='2'?1.45:1;if('MES'.indexOf(m[0])>=0)b*=1.15;b*=rnd(.85,1.15);
    var g=0;if(i>0&&ph!==prev)g=rnd(.9,1.8);else if(i>0&&Math.random()<.07)g=rnd(.1,.5);gap.push(g);w.push(b);sum+=g+b;prev=ph}
  var sc=T/sum,st=[],du=[],t=0;
  for(i=0;i<n;i++){t+=gap[i]*sc;st.push(t);var mt=w[i]*sc;du.push(Math.min(mt*.96,.3));t+=mt}
  if(n){du[n-1]=Math.min(du[n-1],T-st[n-1]);if(du[n-1]<.03)du[n-1]=.03;st[n-1]=Math.max(st[n-1-1]!==undefined?st[n-2]+du[n-2]:0,T-du[n-1])}
  return{moves:sol.map(function(s){return s.m}),st:st,du:du,ph:sol.map(function(s){return s.ph})}}
function phaseList(sol){var o=[],last=null;sol.forEach(function(s,i){if(!last||last.name!==s.ph){last={name:s.ph,from:i,n:0};o.push(last)}last.n++});return o}

/* ---------------------------------------------------------------- DOM */
var ROOT=null,ME=null,AI=null,G=null,built=false;
var CSS='\
#bt{position:fixed;inset:0;z-index:25;display:none;flex-direction:column;color:#eef4ff;font-family:system-ui,Roboto,"Segoe UI",sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;\
background:radial-gradient(120% 70% at 50% -10%,#14215a 0%,#070d26 45%,#02040c 100%);padding:env(safe-area-inset-top,0) env(safe-area-inset-right,0) 0 env(safe-area-inset-left,0);touch-action:manipulation}\
#bt.on{display:flex}\
#bt:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;background-image:linear-gradient(rgba(80,130,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(80,130,255,.07) 1px,transparent 1px);background-size:34px 34px;-webkit-mask-image:radial-gradient(90% 60% at 50% 30%,#000,transparent);mask-image:radial-gradient(90% 60% at 50% 30%,#000,transparent)}\
#bt *{box-sizing:border-box}\
:where(#bt) :where(button){font-family:inherit;font-size:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}\
.bt-hd{position:relative;display:flex;align-items:center;gap:.6rem;padding:.55rem .7rem .5rem}\
.bt-x{width:2.3rem;height:2.3rem;border-radius:.8rem;border:1px solid rgba(120,160,255,.35)!important;display:flex;align-items:center;justify-content:center;background:rgba(10,20,60,.6)!important}\
.bt-x svg{width:1.1rem;height:1.1rem}\
.bt-ttl{flex:1;min-width:0;line-height:1.1}.bt-ttl b{display:block;font-size:1.15rem;font-weight:900;letter-spacing:.18em;background:linear-gradient(90deg,#ffe08a,#ffb41f 45%,#ff4d6d);-webkit-background-clip:text;background-clip:text;color:transparent}\
.bt-ttl small{font-size:.55rem;letter-spacing:.16em;color:#7f90c4;font-weight:700}\
.bt-score{display:flex;align-items:center;gap:.4rem;padding:.3rem .65rem;border-radius:.8rem;background:rgba(10,20,60,.7);border:1px solid rgba(120,160,255,.28);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:800;font-size:.9rem}\
.bt-score i{font-style:normal;color:#19d3a2}.bt-score u{text-decoration:none;color:#ff4d6d}.bt-score s{text-decoration:none;color:#667}\
.bt-body{position:relative;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:0 .7rem .6rem;-webkit-overflow-scrolling:touch}\
.bt-set{display:flex;flex-direction:column;gap:.5rem;padding:.55rem;border-radius:1rem;background:rgba(8,16,48,.72);border:1px solid rgba(120,160,255,.2);box-shadow:0 0 1.4rem rgba(61,139,255,.12)}\
.bt-row{display:flex;align-items:center;gap:.5rem;min-width:0}\
.bt-lab{font-size:.58rem;font-weight:800;letter-spacing:.14em;color:#7f90c4;width:3.3rem;flex:none}\
.bt-seg{display:flex;flex:1;min-width:0;border-radius:.7rem;overflow:hidden;border:1px solid rgba(120,160,255,.3);background:rgba(4,10,30,.7)}\
.bt-seg button{flex:1;padding:.5rem .2rem;font-size:.72rem;font-weight:800;letter-spacing:.08em;color:#8d9cc6;transition:background .15s}\
.bt-seg button.on{background:linear-gradient(180deg,#ffd75e,#e6a216);color:#07102a}\
.bt-seg button:disabled,.bt-subs button:disabled{opacity:.45}\
.bt-desc{font-size:.62rem;color:#7f90c4;letter-spacing:.04em;margin:-.15rem 0 0 3.8rem}\
.bt-subs{display:flex;gap:.35rem;overflow-x:auto;flex:1;min-width:0;padding:.1rem 0;scrollbar-width:none}.bt-subs::-webkit-scrollbar{display:none}\
.bt-subs button{flex:none;padding:.42rem .65rem;border-radius:.65rem;border:1px solid rgba(120,160,255,.3)!important;font-size:.72rem;font-weight:800;color:#a9b8e6;background:rgba(4,10,30,.6)!important;font-family:ui-monospace,Menlo,Consolas,monospace}\
.bt-subs button.on{background:linear-gradient(180deg,#ff6b88,#e0334f)!important;border-color:#ff8fa5!important;color:#fff;box-shadow:0 0 .8rem rgba(255,77,109,.55)}\
.bt-subs input{flex:none;width:4.2rem;padding:.4rem .5rem;border-radius:.65rem;border:1px solid #ff8fa5;background:rgba(4,10,30,.8);color:#fff;font:700 .8rem ui-monospace,Menlo,monospace;text-align:center;-webkit-user-select:text;user-select:text}\
.bt-tg{flex:none;padding:.42rem .6rem;border-radius:.65rem;border:1px solid rgba(120,160,255,.3)!important;font-size:.64rem;font-weight:800;letter-spacing:.06em;color:#8d9cc6;background:rgba(4,10,30,.6)!important}\
.bt-tg.on{color:#07102a;background:linear-gradient(180deg,#7ff0d0,#19d3a2)!important;border-color:#7ff0d0!important}\
.bt-scr{display:flex;align-items:center;gap:.5rem;margin:.55rem 0 .5rem;padding:.45rem .55rem;border-radius:.85rem;background:rgba(4,10,30,.7);border:1px solid rgba(120,160,255,.2)}\
.bt-scr code{flex:1;min-width:0;font:700 .82rem/1.35 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#d9e4ff;letter-spacing:.03em;-webkit-user-select:text;user-select:text;word-spacing:.15em}\
.bt-scr button{flex:none;padding:.4rem .6rem;border-radius:.6rem;border:1px solid rgba(255,194,51,.55)!important;color:#ffc233;font-size:.62rem;font-weight:800;letter-spacing:.08em}\
.bt-hint{font-size:.58rem;letter-spacing:.08em;color:#6b7bb0;text-align:center;margin:-.2rem 0 .45rem}\
.bt-arena{display:grid;grid-template-columns:1fr 1fr;gap:.55rem}\
.bt-card{position:relative;min-width:0;border-radius:1.1rem;padding:.4rem .4rem .45rem;background:linear-gradient(180deg,rgba(10,18,52,.92),rgba(4,8,26,.92));border:1px solid rgba(120,160,255,.25);overflow:hidden}\
.bt-card.me{box-shadow:0 0 1.3rem rgba(25,211,162,.16);border-color:rgba(25,211,162,.45)}\
.bt-card.ai{box-shadow:0 0 1.5rem rgba(255,77,109,.2);border-color:rgba(255,77,109,.5)}\
.bt-card.ai:after{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,#ff4d6d,transparent);animation:btscan 2.6s linear infinite;opacity:.0;pointer-events:none}\
.bt-card.ai.think:after{opacity:1}\
@keyframes btscan{0%{top:0}100%{top:100%}}\
.bt-nm{display:flex;align-items:center;justify-content:space-between;gap:.3rem;padding:.1rem .2rem;font-size:.62rem;font-weight:900;letter-spacing:.14em}\
.bt-card.me .bt-nm b{color:#19d3a2}.bt-card.ai .bt-nm b{color:#ff4d6d}\
.bt-nm small{font-size:.54rem;letter-spacing:.08em;color:#8d9cc6;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.bt-cv{display:block;width:100%;aspect-ratio:1/1;touch-action:none;cursor:grab;border-radius:.8rem;background:radial-gradient(circle at 50% 45%,rgba(61,139,255,.2),rgba(2,5,18,0) 68%)}\
.bt-card.ai .bt-cv{background:radial-gradient(circle at 50% 45%,rgba(255,77,109,.22),rgba(2,5,18,0) 68%)}\
.bt-tm{text-align:center;font:800 1.9rem/1.1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.02em;padding:.15rem 0;transition:color .1s}\
.bt-tm.hold{color:#ff3b5c}.bt-tm.armed{color:#00ff66;text-shadow:0 0 .6em rgba(0,255,102,.6)}.bt-tm.insp{color:#ffd36b}.bt-tm.dim{color:#5b6a9a}.bt-tm.fin{color:#ff8fa5;text-shadow:0 0 .6em rgba(255,77,109,.55)}.bt-tm.pfin{color:#7ff0d0}\
.bt-st{text-align:center;font-size:.58rem;letter-spacing:.1em;color:#8d9cc6;min-height:.9rem;font-weight:800}\
.bt-ct{display:flex;justify-content:center;gap:.3rem;margin-top:.3rem}\
.bt-ct button{width:2rem;height:2rem;border-radius:.65rem;border:1px solid rgba(120,160,255,.3)!important;background:rgba(4,10,30,.7)!important;display:flex;align-items:center;justify-content:center;color:#a9b8e6}\
.bt-ct button.on{color:#07102a;background:linear-gradient(180deg,#ffd75e,#e6a216)!important;border-color:#ffd75e!important}\
.bt-ct svg{width:1rem;height:1rem}\
.bt-ph{margin:.3rem .1rem 0}.bt-bar{display:flex;gap:2px;height:.42rem;border-radius:.3rem;overflow:hidden;background:rgba(255,255,255,.06)}\
.bt-bar i{display:block;position:relative;background:rgba(255,77,109,.16)}.bt-bar i b{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#ff4d6d,#ffb41f)}\
.bt-fin{position:absolute;left:.4rem;right:.4rem;top:2.1rem;display:none;justify-content:center;pointer-events:none}\
.bt-fin span{padding:.3rem .8rem;border-radius:2rem;font-size:.6rem;font-weight:900;letter-spacing:.16em;background:rgba(2,8,26,.85);border:1px solid;animation:btpulse 1s ease-in-out infinite alternate}\
.bt-card.me .bt-fin span{color:#7ff0d0;border-color:#19d3a2}.bt-card.ai .bt-fin span{color:#ff8fa5;border-color:#ff4d6d}\
.bt-card.showfin .bt-fin{display:flex}\
@keyframes btpulse{from{opacity:.65}to{opacity:1}}\
.bt-watch{display:none;margin-top:.55rem;padding:.55rem;border-radius:1rem;background:rgba(8,16,48,.72);border:1px solid rgba(255,194,51,.3)}\
.bt-watch .bt-row{justify-content:center;margin-top:.45rem}.bt-watch .bt-row:first-child{margin-top:0}\
.bt-wb{width:2.7rem;height:2.7rem;border-radius:.85rem;border:1px solid rgba(255,194,51,.5)!important;display:flex;align-items:center;justify-content:center;color:#ffc233;background:rgba(4,10,30,.7)!important}\
.bt-wb.big{width:3.4rem;background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a}.bt-wb svg{width:1.2rem;height:1.2rem}\
.bt-sp{display:flex;gap:.3rem}.bt-sp button{padding:.35rem .5rem;border-radius:.55rem;border:1px solid rgba(120,160,255,.3)!important;font:800 .66rem ui-monospace,Menlo,monospace;color:#a9b8e6;background:rgba(4,10,30,.6)!important}\
.bt-sp button.on{color:#07102a;background:linear-gradient(180deg,#ffd75e,#e6a216)!important;border-color:#ffd75e!important}\
.bt-rng{width:100%;accent-color:#ffc233;height:1.6rem}\
.bt-sol{display:none;margin-top:.55rem;padding:.5rem .6rem;border-radius:1rem;background:rgba(4,10,30,.7);border:1px solid rgba(120,160,255,.2);max-height:9.5rem;overflow-y:auto;font:700 .78rem/1.8 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#5d6c9c}\
.bt-sol em{display:block;font-style:normal;font:900 .56rem system-ui,sans-serif;letter-spacing:.16em;color:#ff8fa5;margin-top:.25rem}\
.bt-sol span{margin-right:.45rem}.bt-sol span.d{color:#ffc233}.bt-sol span.c{color:#fff;text-shadow:0 0 .6em #fff}\
#bt.watch .bt-watch,#bt.watch .bt-sol{display:block}#bt.watch .bt-card.me,#bt.watch .bt-pad,#bt.watch .bt-hint{display:none}#bt.watch .bt-arena{grid-template-columns:1fr}#bt.watch .bt-card.ai .bt-cv{max-width:22rem;margin:0 auto}#bt.watch #btInspTg{display:none}#bt.watch .bt-tm{font-size:2.4rem}\
.bt-pad{position:relative;flex:none;margin:0 .7rem calc(.6rem + env(safe-area-inset-bottom,0px));height:6.4rem;border-radius:1.3rem;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.25rem;text-align:center;\
background:linear-gradient(180deg,rgba(18,30,80,.9),rgba(6,12,38,.95));border:1px solid rgba(120,160,255,.4);box-shadow:0 0 1.6rem rgba(61,139,255,.2),inset 0 0 2rem rgba(61,139,255,.08);touch-action:none;transition:background .12s,border-color .12s}\
.bt-pad b{font-size:1rem;font-weight:900;letter-spacing:.16em}.bt-pad small{font-size:.62rem;letter-spacing:.1em;color:#8d9cc6;font-weight:700}\
.bt-pad.hold{background:linear-gradient(180deg,rgba(90,10,30,.9),rgba(40,4,14,.95));border-color:#ff3b5c}\
.bt-pad.armed{background:linear-gradient(180deg,rgba(0,90,40,.9),rgba(0,40,18,.95));border-color:#00ff66;box-shadow:0 0 2rem rgba(0,255,102,.35)}\
.bt-pad.run{border-color:#ffc233;box-shadow:0 0 2rem rgba(255,194,51,.3)}.bt-pad.busy{opacity:.7}\
.bt-res{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;padding:1rem;background:rgba(0,0,0,.6);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}\
.bt-res.on{display:flex}\
.bt-rc{position:relative;width:100%;max-width:26rem;border-radius:1.9rem;padding:1.6rem 1.15rem 1.2rem;background:#10121a;border:1px solid #262a36;box-shadow:0 1.5rem 4rem rgba(0,0,0,.7);animation:btpop .28s cubic-bezier(.2,1.2,.4,1)}\
@keyframes btpop{from{transform:scale(.88);opacity:0}to{transform:scale(1);opacity:1}}\
.bt-rc .rx{position:absolute;right:1.1rem;top:1.1rem;width:2rem;height:2rem;color:#8d93a6;display:flex;align-items:center;justify-content:center}.bt-rc .rx svg{width:1.3rem;height:1.3rem}\
.bt-tr{display:flex;justify-content:center}.bt-tr svg{width:3.4rem;height:3.4rem;animation:bttr 1.2s ease-in-out infinite alternate}\
@keyframes bttr{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-.25rem) rotate(3deg)}}\
.bt-rc h2{margin:.55rem 0 .15rem;text-align:center;font-size:2.1rem;font-weight:800;letter-spacing:-.01em;color:#fff}\
.bt-df{text-align:center;font-size:.92rem;letter-spacing:.16em;color:#6c7184;font-weight:600;margin-bottom:1.1rem}\
.bt-g2{display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-bottom:.7rem}\
.bt-bx{border-radius:1.15rem;padding:.7rem .95rem;background:#161923;border:1.5px solid #292d3a;min-width:0}\
.bt-bx small{display:block;font-size:.8rem;letter-spacing:.12em;color:#7a8093;font-weight:600;text-transform:uppercase;line-height:1.5}\
.bt-bx span{display:block;font:500 1.45rem ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#e4e7f0;margin-top:.15rem}\
.bt-bx.big{text-align:center;padding:.95rem .5rem}.bt-bx.big small{font-size:.85rem}.bt-bx.big span{font-size:2.7rem;font-weight:600;color:#fff;letter-spacing:.06em;margin-top:.35rem}\
.bt-bx.win-me{background:linear-gradient(180deg,#0c3a35,#0b2a2a);border-color:#10b981}\
.bt-bx.win-ai{background:linear-gradient(180deg,#3b1722,#2a1219);border-color:#a23a4c}\
.bt-nx{display:block;width:100%;margin-top:.9rem;padding:1.05rem;border-radius:1.2rem;background:#04c48a!important;color:#04150f!important;font-size:1.15rem;font-weight:700;text-align:center}\
.bt-nx:active{transform:scale(.98);filter:brightness(.92)}\
#btConf{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}\
.bt-brief{font-size:.62rem;letter-spacing:.12em;color:#8d9cc6;text-align:center;margin:.35rem 0 .1rem;font-weight:800;min-height:.9rem}\
@media (orientation:landscape) and (max-height:560px){\
.bt-hd{padding:.3rem .7rem .25rem}.bt-ttl small{display:none}\
.bt-body{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.6fr);column-gap:.7rem;align-content:start;padding-bottom:.4rem}\
.bt-set{grid-column:1;grid-row:1}.bt-scr{grid-column:1;grid-row:2;margin:.45rem 0 0}.bt-hint{display:none}\
.bt-arena{grid-column:2;grid-row:1/span 6}.bt-watch{grid-column:1;margin-top:.45rem}.bt-sol{grid-column:1;max-height:5rem}\
.bt-body{max-width:none!important;width:100%!important}.bt-pad{max-width:none!important;width:auto!important;align-self:stretch!important}.bt-cv{aspect-ratio:auto;height:calc(100vh - 17rem)}.bt-nm{padding:0 .2rem}.bt-tm{font-size:1.5rem}.bt-ct button{width:1.8rem;height:1.8rem}\
.bt-pad{height:3.4rem;flex-direction:row;gap:.8rem;margin-bottom:calc(.4rem + env(safe-area-inset-bottom,0px))}.bt-pad b{font-size:.9rem}\
#bt.watch .bt-arena{grid-column:2}#bt.watch .bt-card.ai .bt-cv{max-width:none}#bt.watch .bt-tm{font-size:1.8rem}\
.bt-res .bt-rc{padding:.9rem 1rem .8rem;max-width:30rem}.bt-rc h2{font-size:1.5rem;margin:.2rem 0 0}.bt-tr svg{width:2.2rem;height:2.2rem}.bt-df{margin-bottom:.5rem;font-size:.75rem}\
.bt-bx{padding:.35rem .7rem}.bt-bx.big{padding:.4rem}.bt-bx.big span{font-size:1.7rem;margin-top:.1rem}.bt-bx span{font-size:1.1rem}.bt-bx small{font-size:.65rem}.bt-g2{gap:.5rem;margin-bottom:.5rem}.bt-nx{padding:.65rem;margin-top:.4rem;font-size:1rem}}\
@media (max-height:620px){.bt-pad{height:4.6rem}.bt-tm{font-size:1.5rem}.bt-set{padding:.4rem}}\
@media (min-width:700px){.bt-body{max-width:46rem;width:100%;margin:0 auto}.bt-pad{width:100%;max-width:46rem;align-self:center}}\
.sm{display:none;align-items:stretch;gap:.28rem;margin:.3rem 0 .1rem;padding:.3rem .3rem .28rem;border-radius:.9rem;background:linear-gradient(180deg,#2b2f3c 0%,#14161e 38%,#07080c 100%);border:1px solid #3a4054;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -3px 6px rgba(0,0,0,.6),0 .35rem .8rem rgba(0,0,0,.55)}\
#bt.lk-sm .sm{display:flex}#bt.lk-sm .bt-tm{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;padding:0}\
.sm-mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:.18rem}\
.sm-scr{position:relative;border-radius:.5rem;padding:.14rem .1rem;background:linear-gradient(180deg,#1a0605,#060101 55%,#120403);border:1px solid #000;box-shadow:inset 0 2px 7px #000,0 0 0 .13rem #1b1e29,0 1px 0 rgba(255,255,255,.16)}\
.sm-scr:after{content:"";position:absolute;inset:0;border-radius:.5rem;pointer-events:none;background:linear-gradient(165deg,rgba(255,255,255,.13),rgba(255,255,255,0) 38%)}\
.sm-cv{display:block;width:100%;height:2.6rem;filter:drop-shadow(0 0 5px rgba(255,50,30,.55))}\
.sm[data-s=armed] .sm-cv{filter:drop-shadow(0 0 6px rgba(45,255,126,.6))}.sm[data-s=insp] .sm-cv{filter:drop-shadow(0 0 5px rgba(255,181,46,.55))}\
.sm-brand{display:flex;align-items:baseline;justify-content:center;gap:.35rem;line-height:1}.sm-brand b{font-size:.62rem;font-weight:900;letter-spacing:.2em;color:#cfd6ea;text-shadow:0 1px 0 #000}.sm-brand span{font-size:.4rem;letter-spacing:.14em;color:#6f7893;font-weight:800}\
.sm-pad{flex:none;width:17%;border-radius:.6rem;background:repeating-linear-gradient(0deg,#242732 0 2px,#1a1c25 2px 4px);border:1px solid #3a4054;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 -2px 5px #000;transition:box-shadow .12s,border-color .12s}\
.sm[data-s=hold] .sm-pad{border-color:#ff3b30;box-shadow:inset 0 0 .9rem rgba(255,40,30,.75),0 0 .6rem rgba(255,40,30,.45)}\
.sm[data-s=armed] .sm-pad{border-color:#2dff7e;box-shadow:inset 0 0 .9rem rgba(45,255,126,.7),0 0 .6rem rgba(45,255,126,.45)}\
@media (max-width:420px){.sm{gap:.2rem;padding:.24rem}.sm-cv{height:2.1rem}.sm-brand span{display:none}.sm-pad{width:13%}}\
@media (orientation:landscape) and (max-height:560px){\
.bt-card{padding:.3rem .35rem .35rem}.bt-cv{height:max(7.5rem,calc(100vh - 14.2rem));height:max(7.5rem,calc(100dvh - 14.2rem))}\
.sm{margin:.2rem 0 0;padding:.2rem .25rem}.sm-cv{height:1.7rem}.sm-brand{display:none}.sm-pad{width:11%}\
.bt-ct{position:absolute;right:.4rem;top:1.9rem;flex-direction:column;gap:.22rem;margin:0}.bt-ct button{width:1.6rem;height:1.6rem;border-radius:.5rem}.bt-ct svg{width:.85rem;height:.85rem}.bt-st{min-height:.8rem}}\
.bt-hb{flex:none;width:2.3rem;height:2.3rem;border-radius:.8rem;border:1px solid rgba(120,160,255,.35)!important;display:flex;align-items:center;justify-content:center;background:rgba(10,20,60,.6)!important;color:#ffc233}.bt-hb svg{width:1.15rem;height:1.15rem}.bt-hb.off{color:#667}\
.bt-pn{display:flex;gap:.4rem;margin:.2rem 0 .1rem}.bt-pn button{flex:1;padding:.55rem .2rem;border-radius:.7rem;border:1px solid #2d3346!important;background:#171a26!important;color:#a9b8e6;font-size:.78rem;font-weight:800;letter-spacing:.05em}.bt-pn button.on{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a;border-color:#ffd75e!important}.bt-pn button.rd{color:#ff6b88;border-color:rgba(255,77,109,.5)!important}.bt-pn span{flex:1;text-align:center;color:#7f90c4;font-size:.78rem;font-weight:800;padding:.5rem}\
#btHist{position:absolute;inset:0;z-index:7;display:none;flex-direction:column;background:radial-gradient(120% 70% at 50% -10%,#14215a 0%,#070d26 45%,#02040c 100%);padding:env(safe-area-inset-top,0) 0 0 0}#btHist.on{display:flex}\
.bh-hd{display:flex;align-items:center;gap:.5rem;padding:.55rem .7rem}.bh-ttl{flex:1;min-width:0;line-height:1.1}.bh-ttl b{display:block;font-size:1.1rem;font-weight:900;letter-spacing:.18em;color:#ffc233}.bh-ttl small{font-size:.52rem;letter-spacing:.14em;color:#7f90c4;font-weight:700}\
.bh-cp{flex:none;padding:.5rem .7rem;border-radius:.7rem;border:1px solid rgba(255,194,51,.55)!important;color:#ffc233;font-size:.66rem;font-weight:800;letter-spacing:.08em}.bh-cp.rd{color:#ff6b88;border-color:rgba(255,77,109,.55)!important}\
.bh-body{flex:1;min-height:0;overflow-y:auto;padding:0 .7rem .8rem;-webkit-overflow-scrolling:touch}\
.bh-st{display:grid;grid-template-columns:repeat(3,1fr);gap:.4rem}.bh-bx{padding:.4rem .3rem;border-radius:.7rem;background:rgba(8,16,48,.8);border:1px solid rgba(120,160,255,.2);text-align:center;min-width:0}.bh-bx small{display:block;font-size:.5rem;letter-spacing:.1em;color:#7f90c4;font-weight:800}.bh-bx b{display:block;font:800 .95rem ui-monospace,Menlo,Consolas,monospace;margin-top:.1rem;color:#eef4ff}.bh-bx.ao b{color:#7fb6ff}.bh-bx.g b{color:#19d3a2}.bh-bx.r b{color:#ff4d6d}\
.bh-spw{margin:.5rem 0;padding:.4rem;border-radius:.8rem;background:rgba(4,10,30,.7);border:1px solid rgba(120,160,255,.2)}.bh-sp{display:block;width:100%;height:4rem}.bh-lg{display:flex;gap:.5rem;align-items:center;justify-content:center;font-size:.5rem;letter-spacing:.1em;color:#7f90c4;font-weight:800}.bh-lg i{display:inline-block;width:.6rem;height:.18rem;border-radius:2px}\
.bh-em{text-align:center;color:#7f90c4;font-size:.8rem;line-height:1.5;padding:2rem 1rem}\
.bh-ls{display:flex;flex-direction:column;gap:.35rem;margin-top:.5rem}.bh-r{border-radius:.8rem;background:rgba(8,16,48,.8);border:1px solid rgba(120,160,255,.2);overflow:hidden}.bh-r.open{border-color:rgba(255,194,51,.5)}\
.bh-m{display:flex;align-items:center;gap:.5rem;padding:.5rem .6rem;cursor:pointer}.bh-n{flex:none;width:2rem;color:#667;font:700 .7rem ui-monospace,Menlo,monospace}.bh-t{flex:none;min-width:4.2rem;font:900 1.15rem ui-monospace,Menlo,Consolas,monospace;color:#fff}.bh-t.dnf{color:#ff6b88}\
.bh-vs{flex:1;min-width:0;font:700 .7rem ui-monospace,Menlo,monospace;color:#ff8fa5}.bh-ao{flex:none;text-align:right;font:700 .6rem/1.3 ui-monospace,Menlo,monospace;color:#7fb6ff}.bh-tag{flex:none;width:3rem;text-align:center;padding:.2rem 0;border-radius:.4rem;font-size:.55rem;font-weight:900;letter-spacing:.06em}\
.bh-tag.win{background:rgba(25,211,162,.18);color:#19d3a2}.bh-tag.lose{background:rgba(255,77,109,.18);color:#ff6b88}.bh-tag.draw{background:rgba(255,194,51,.18);color:#ffc233}\
.bh-d{padding:0 .6rem .6rem}.bh-i{font-size:.55rem;letter-spacing:.06em;color:#7f90c4;font-weight:700}.bh-d code{display:block;margin:.3rem 0 .5rem;font:700 .72rem/1.4 ui-monospace,Menlo,monospace;color:#d9e4ff;word-spacing:.12em;-webkit-user-select:text;user-select:text}\
.bh-a{display:flex;gap:.4rem}.bh-a button{flex:1;padding:.6rem .2rem;border-radius:.65rem;border:1px solid #2d3346!important;background:#171a26!important;color:#a9b8e6;font-size:.75rem;font-weight:800}.bh-a button.on{background:linear-gradient(180deg,#ffd75e,#e6a216)!important;color:#07102a;border-color:#ffd75e!important}.bh-a button.rd{color:#ff6b88;border-color:rgba(255,77,109,.5)!important}\
@media (min-width:560px){.bh-st{grid-template-columns:repeat(6,1fr)}.bh-body{max-width:46rem;width:100%;margin:0 auto}}\
@media (orientation:landscape) and (max-height:560px){.bh-st{grid-template-columns:repeat(9,1fr)}.bh-body{max-width:none}.bh-bx b{font-size:.8rem}.bh-sp{height:3rem}#btHist{padding-left:env(safe-area-inset-left,0);padding-right:env(safe-area-inset-right,0)}.bt-pn button{padding:.4rem .2rem}}\
/* v2.13.2 BIGGER TIMERS (the cubes keep their size), AO5 strip, VICTORY PLATE */\
.sm-cv{height:4.3rem}.bt-tm{font-size:2.9rem}.sm{padding:.4rem .4rem .36rem}.sm-brand b{font-size:.74rem}\
@media (max-width:420px){.sm-cv{height:3.5rem}.sm{padding:.3rem}}\
/* v2.13.3 BIG HOLD PAD: the pad you hold is much bigger and shows the inspection countdown and your running time in big digits */\
.bt-pad{height:10rem!important;gap:.15rem}.bt-pad b{font-size:1.55rem;letter-spacing:.14em}.bt-pad small{font-size:.78rem}\
.bt-pad i{display:none;font:900 4rem/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-style:normal;letter-spacing:.02em;color:#eef4ff}\
.bt-pad.hasbig i{display:block}.bt-pad.hasbig b{font-size:.85rem;opacity:.85}.bt-pad.hasbig small{display:none}\
.bt-pad i.insp{color:#ffd36b;text-shadow:0 0 .5em rgba(255,211,107,.5)}.bt-pad i.warn{color:#ff6b88;text-shadow:0 0 .5em rgba(255,77,109,.6)}.bt-pad i.go{color:#7ff0d0;text-shadow:0 0 .5em rgba(25,211,162,.5)}.bt-pad i.run{color:#ffc233;text-shadow:0 0 .5em rgba(255,194,51,.45)}\
@media (orientation:landscape) and (max-height:560px){.sm-cv{height:1.7rem}.bt-tm{font-size:1.5rem}.bt-pad{height:4.9rem!important;flex-direction:row!important;gap:1rem!important;margin-bottom:calc(.3rem + env(safe-area-inset-bottom,0px))!important}.bt-pad b{font-size:1.2rem}.bt-pad i{font-size:2.7rem}.bt-pad.hasbig b{font-size:.8rem}.bt-body{padding-bottom:.2rem!important}}\
.bt-ao{grid-column:1;display:grid;grid-template-columns:repeat(4,1fr);gap:.35rem;margin:0 0 .5rem;cursor:pointer}\
.bt-ao div{padding:.35rem .2rem;border-radius:.7rem;background:rgba(8,16,48,.8);border:1px solid rgba(120,160,255,.22);text-align:center;min-width:0}\
.bt-ao small{display:block;font-size:.5rem;letter-spacing:.12em;color:#7f90c4;font-weight:800}.bt-ao b{display:block;font:800 .95rem ui-monospace,Menlo,Consolas,monospace;color:#eef4ff;margin-top:.05rem}.bt-ao .a5 b{color:#ffc233}.bt-ao .a5{border-color:rgba(255,194,51,.5)}\
.bt-rc>*:not(.rx){position:relative}\
.bt-rc.win{background:radial-gradient(120% 70% at 50% 0%,#4a3507 0%,#17110a 55%,#0b0b10 100%);border:1.5px solid #ffc233;overflow:hidden;box-shadow:0 0 0 .3rem rgba(255,194,51,.1),0 0 3.2rem rgba(255,194,51,.4),0 1.5rem 4rem rgba(0,0,0,.7)}\
.bt-rc.win:before{content:"";position:absolute;left:50%;top:-8rem;width:26rem;height:26rem;margin-left:-13rem;border-radius:50%;pointer-events:none;background:repeating-conic-gradient(from 0deg,rgba(255,205,80,.2) 0 9deg,transparent 9deg 18deg);-webkit-mask-image:radial-gradient(circle,#000 18%,transparent 66%);mask-image:radial-gradient(circle,#000 18%,transparent 66%);animation:btrot 16s linear infinite}\
@keyframes btrot{to{transform:rotate(360deg)}}\
.bt-rc.lose{background:radial-gradient(120% 70% at 50% 0%,#3a0f1a 0%,#150a10 55%,#0a0a10 100%);border:1.5px solid #ff4d6d;box-shadow:0 0 2.6rem rgba(255,77,109,.3),0 1.5rem 4rem rgba(0,0,0,.7)}\
.bt-rc.draw{background:radial-gradient(120% 70% at 50% 0%,#112a5a 0%,#0a1020 55%,#0a0a10 100%);border:1.5px solid #3d8bff;box-shadow:0 0 2.6rem rgba(61,139,255,.3),0 1.5rem 4rem rgba(0,0,0,.7)}\
.bt-vb{display:block;width:max-content;margin:0 auto .4rem;padding:.25rem .9rem;border-radius:2rem;font-size:.66rem;font-weight:900;letter-spacing:.34em;text-indent:.34em}\
.win .bt-vb{background:linear-gradient(180deg,#ffe08a,#e6a216);color:#2a1c00}.lose .bt-vb{background:#ff4d6d;color:#fff}.draw .bt-vb{background:#3d8bff;color:#fff}\
.win .bt-tr svg{width:4.6rem;height:4.6rem;filter:drop-shadow(0 0 .9rem rgba(255,194,51,.85))}.lose .bt-tr svg{filter:grayscale(1) brightness(.7)}\
.bt-stars{display:flex;justify-content:center;gap:.35rem;font-size:1.5rem;line-height:1;margin:.1rem 0 .1rem}.bt-stars i{font-style:normal;color:#3a3320}.bt-stars i.on{color:#ffc233;text-shadow:0 0 .7rem rgba(255,194,51,.9);animation:btstar .5s cubic-bezier(.2,1.6,.4,1) both}.bt-stars i:nth-child(2).on{animation-delay:.15s}.bt-stars i:nth-child(3).on{animation-delay:.3s}\
@keyframes btstar{from{transform:scale(0) rotate(-90deg)}to{transform:scale(1) rotate(0)}}\
.win h2{font-size:2.7rem;letter-spacing:.04em;text-transform:uppercase;background:linear-gradient(100deg,#ffd75e 0%,#fff6c9 30%,#ffb41f 55%,#fff0a8 80%,#ffd75e 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 .6rem rgba(255,194,51,.55));animation:btshim 3s linear infinite}\
@keyframes btshim{to{background-position:-220% 0}}\
.lose h2{color:#ff8fa5;letter-spacing:.04em;text-transform:uppercase}.draw h2{color:#8fc0ff;text-transform:uppercase}\
.win .bt-df{color:#e6c46a}.bt-pb{display:block;width:max-content;margin:.1rem auto .6rem;padding:.2rem .7rem;border-radius:.5rem;font-size:.66rem;font-weight:900;letter-spacing:.22em;color:#07102a;background:linear-gradient(180deg,#7ff0d0,#19d3a2);animation:btpulse .8s ease-in-out infinite alternate}\
.bt-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;margin-bottom:.7rem}.bt-g3 div{padding:.45rem .2rem;border-radius:.9rem;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);text-align:center}.bt-g3 small{display:block;font-size:.62rem;letter-spacing:.14em;color:#9aa0b4;font-weight:700}.bt-g3 b{display:block;font:800 1.05rem ui-monospace,Menlo,monospace;color:#fff;margin-top:.1rem}.bt-g3 .a5 b{color:#ffc233}\
.win .bt-bx.win-me{background:linear-gradient(180deg,#1d6b4f,#0b3a2c);border-color:#4be3a8;box-shadow:0 0 1.6rem rgba(75,227,168,.35)}\
@media (orientation:landscape) and (max-height:560px){.win h2{font-size:1.8rem}.win .bt-tr svg{width:2.8rem;height:2.8rem}.bt-vb{font-size:.55rem;margin-bottom:.15rem}.bt-stars{font-size:1rem}.bt-g3{margin-bottom:.4rem;gap:.35rem}.bt-g3 div{padding:.25rem .1rem}.bt-g3 b{font-size:.85rem}.bt-ao{margin-bottom:.35rem}.bt-ao b{font-size:.8rem}}\
@media (prefers-reduced-motion:reduce){.bt-card.ai:after,.bt-tr svg,.bt-fin span,.win h2,.bt-rc.win:before,.bt-stars i,.bt-pb{animation:none}}';
var ICON={
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  rot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  rep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v5h5"/><path d="M12 8v4l3 2"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/></svg>',
  rew:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4.5h2.5v15H5zM20 4.5v15L8.5 12z"/></svg>',
  prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 4.5v15L6 12z"/></svg>',
  next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15L18 12z"/></svg>',
  snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  sndoff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4.5v4.5h4.5"/><path d="M12 8v4.2l2.8 1.8"/></svg>',
  trophy:'<svg viewBox="0 0 64 64" fill="none" stroke="#fbbf24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 8h24v14a12 12 0 0 1-24 0z"/><path d="M20 12h-8c0 9 4 14 10 15M44 12h8c0 9-4 14-10 15"/><path d="M32 34v10M22 56h20M26 44h12l2 12H24z"/></svg>'};
function ctl(id,icon,label){return'<button id="'+id+'" aria-label="'+label+'">'+ICON[icon]+'</button>'}
function build(){
  if(built)return;built=true;
  var st=document.createElement('style');st.id='tcaBattleCss';st.textContent=CSS+'\
.bt-last{grid-column:1;margin:0 0 .55rem;padding:.5rem .6rem .55rem;border-radius:.9rem;background:linear-gradient(180deg,rgba(14,26,70,.9),rgba(8,16,48,.9));border:1px solid rgba(120,160,255,.28)}\
.bl-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:.35rem}.bl-h span{font-size:.55rem;letter-spacing:.16em;color:#8d9cc6;font-weight:800}\
.bl-h em{font-style:normal;font-size:.58rem;letter-spacing:.12em;font-weight:900;padding:.12rem .5rem;border-radius:99px;background:rgba(255,255,255,.08);color:#eef4ff}.bl-h em.win{background:rgba(25,211,162,.18);color:#19d3a2}.bl-h em.lose{background:rgba(255,77,109,.18);color:#ff6b86}\
.bl-e{font-size:.7rem;color:#7f90c4;text-align:center;padding:.2rem 0}\
.bl-m{display:flex;align-items:stretch;gap:.5rem}.bl-m i{align-self:center;font-style:normal;font-size:.62rem;font-weight:900;letter-spacing:.12em;color:#6b7bb0}\
.bl-b{flex:1;text-align:center;padding:.4rem .2rem;border-radius:.7rem;background:rgba(255,255,255,.04);border:1px solid rgba(120,160,255,.2)}.bl-b small{display:block;font-size:.55rem;letter-spacing:.14em;color:#8d9cc6;font-weight:800}\
.bl-b b{display:block;font:800 1.7rem ui-monospace,Menlo,Consolas,monospace;color:#eef4ff;margin-top:.05rem}.bl-b.w{border-color:rgba(25,211,162,.7);background:rgba(25,211,162,.1)}.bl-b.w b{color:#19d3a2}.bl-b.w.ai{border-color:rgba(255,77,109,.7);background:rgba(255,77,109,.1)}.bl-b.w.ai b{color:#ff6b86}\
.bl-d{text-align:center;font-size:.62rem;letter-spacing:.06em;color:#9fb0e0;margin-top:.3rem;min-height:.8rem}\
.bl-r{display:flex;flex-wrap:wrap;gap:.25rem;margin-top:.4rem;justify-content:center}.bl-r span{font:700 .62rem ui-monospace,Menlo,Consolas,monospace;padding:.15rem .4rem;border-radius:99px;background:rgba(255,255,255,.05);color:#9fb0e0}.bl-r span s{text-decoration:none;color:#eef4ff}.bl-r .win{box-shadow:inset 0 0 0 1px rgba(25,211,162,.5)}.bl-r .lose{box-shadow:inset 0 0 0 1px rgba(255,77,109,.45)}\
@media (orientation:landscape) and (max-height:560px){.bt-last{margin-bottom:.35rem;padding:.35rem .5rem}.bl-b b{font-size:1.2rem}.bl-r{display:none}}\
';document.head.appendChild(st);var st2=document.createElement('style');st2.textContent='.bt-inspRow .bt-tg{flex:1;padding:.6rem .6rem;font-size:.78rem;letter-spacing:.12em}.bt-inspRow .bt-lab{width:4.6rem}#bt.watch .bt-inspRow{display:none}#bt:not(.watch) .bt-st,#bt:not(.watch) .bt-ph{display:none!important}#bt.racing .bt-hd,#bt.racing .bt-set,#bt.racing .bt-scr,#bt.racing .bt-ao,#bt.racing .bt-hint,#bt.racing .bt-ct,#bt.racing .bt-nm small,#bt.racing .bt-watch,#bt.racing .bt-sol,#bt.racing .bt-last{display:none!important}#bt.racing .bt-body{display:flex!important;flex-direction:column;overflow:hidden!important;padding:calc(.5rem + env(safe-area-inset-top,0px)) .5rem calc(.5rem + env(safe-area-inset-bottom,0px))!important;max-width:none!important;width:100%!important;margin:0!important}#bt.racing .bt-arena{flex:1;min-height:0;display:grid!important;grid-template-columns:1fr!important;grid-template-rows:1fr 1fr;gap:.4rem;grid-column:auto!important;grid-row:auto!important}#bt.racing .bt-card{display:flex;flex-direction:column;min-height:0;padding:.3rem!important}#bt.racing .bt-cv{flex:1 1 0;min-height:0;height:auto!important;aspect-ratio:auto!important;width:100%}#bt.racing .sm-cv{height:clamp(3.6rem,11vh,6.5rem)!important}#bt.racing .bt-tm{font-size:clamp(2.8rem,9vh,4.5rem)!important}#bt.racing .bt-pad{position:fixed!important;inset:0!important;margin:0!important;height:auto!important;max-width:none!important;width:auto!important;opacity:0;z-index:30;border:0!important}@media (orientation:landscape){#bt.racing .bt-arena{grid-template-columns:1fr 1fr!important;grid-template-rows:1fr}#bt.racing .sm-cv{height:clamp(2.6rem,16vh,5rem)!important}}';document.head.appendChild(st2);
var st3=document.createElement('style');st3.id='tcaBattleCss2';st3.textContent='\
.bt-set{padding:0;gap:0;overflow:hidden;border-radius:.9rem}\
.bt-sum{display:flex;align-items:center;gap:.5rem;width:100%;padding:.45rem .6rem;text-align:left}\
.bt-sum span{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:.25rem}\
.bt-sum i{font-style:normal;padding:.2rem .5rem;border-radius:99px;font-size:.62rem;font-weight:800;letter-spacing:.06em;background:rgba(120,160,255,.13);color:#cfdcff;white-space:nowrap}\
.bt-sum i.g{background:rgba(255,194,51,.18);color:#ffc233}.bt-sum i.r{background:rgba(255,77,109,.16);color:#ff8fa5}\
.bt-sum b{flex:none;font-size:.58rem;letter-spacing:.12em;color:#ffc233;font-weight:900;white-space:nowrap}\
.bt-setb{display:none;flex-direction:column;gap:.4rem;padding:.1rem .55rem .55rem;border-top:1px solid rgba(120,160,255,.15)}\
.bt-set.open .bt-setb{display:flex;padding-top:.5rem}\
.bt-scr{margin:.45rem 0 .4rem}\
.bt-ao{grid-template-columns:repeat(5,1fr);gap:.28rem;margin-bottom:.4rem}.bt-ao b{font-size:.82rem}.bt-ao .b5 b{color:#ffd36b}.bt-ao .b5{border-color:rgba(255,194,51,.3)}\
.bt-recw{grid-column:1;margin:0 0 .45rem}\
.bt-rech{display:flex;align-items:center;justify-content:space-between;margin:0 .1rem .25rem}.bt-rech span{font-size:.52rem;letter-spacing:.16em;color:#7f90c4;font-weight:800}.bt-rech em{font-style:normal;font-size:.48rem;letter-spacing:.1em;color:#566593;font-weight:800}\
.bt-rec{display:flex;gap:.3rem;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:.1rem}.bt-rec::-webkit-scrollbar{display:none}\
.bt-rx{flex:none;min-width:3.9rem;padding:.28rem .5rem .3rem;border-radius:.7rem;text-align:center;background:rgba(8,16,48,.8)!important;border:1px solid rgba(120,160,255,.22)!important}\
.bt-rx b{display:block;font:800 .95rem ui-monospace,Menlo,Consolas,monospace;color:#eef4ff}.bt-rx small{display:block;font:700 .5rem ui-monospace,Menlo,monospace;letter-spacing:.04em;color:#7f90c4;margin-top:.05rem;white-space:nowrap}\
.bt-rx.win{border-color:rgba(25,211,162,.6)!important}.bt-rx.win b{color:#19d3a2}\
.bt-rx.lose{border-color:rgba(255,77,109,.55)!important}.bt-rx.lose b{color:#ff6b88}\
.bt-rx.draw{border-color:rgba(255,194,51,.55)!important}.bt-rx.draw b{color:#ffc233}\
.bt-rx.first{box-shadow:0 0 .7rem rgba(120,160,255,.22)}\
.bt-rx.more{display:flex;align-items:center;justify-content:center;min-width:2.6rem;color:#ffc233;font-size:.7rem;font-weight:900;letter-spacing:.06em}\
.bt-rx.none{flex:1;min-width:0;font-size:.66rem;color:#7f90c4;font-weight:700;padding:.5rem}\
#bt.watch .bt-recw,#bt.racing .bt-recw{display:none!important}\
@media (orientation:landscape) and (max-height:560px){.bt-recw{margin-bottom:.3rem}.bt-rech em{display:none}.bt-rx{padding:.2rem .4rem}.bt-ao{margin-bottom:.3rem}}\
';document.head.appendChild(st3);
  ROOT=document.createElement('div');ROOT.id='bt';
  ROOT.innerHTML=
  '<div class="bt-hd"><button class="bt-x" id="btX" aria-label="Close">'+ICON.x+'</button><div class="bt-ttl"><b>AI BATTLE</b><small>OFFLINE \u00B7 PRACTICE \u00B7 NOT RANKED</small></div><div class="bt-score" id="btScore"></div><button class="bt-hb" id="btSnd" aria-label="Cube sound">'+ICON.snd+'</button><button class="bt-hb" id="btHistB" aria-label="History">'+ICON.hist+'</button></div>'+
  '<div class="bt-body" id="btBody">'+
   '<div class="bt-set" id="btSet">'+
    '<button class="bt-sum" id="btSum" aria-label="Show or hide the setup"><span id="btSumTx"></span><b id="btSumB">SETUP \u25BE</b></button>'+
    '<div class="bt-setb">'+
    '<div class="bt-row"><span class="bt-lab">MODE</span><div class="bt-seg" id="btMode"><button data-v="race">RACE</button><button data-v="watch">WATCH AI</button></div></div>'+
    '<div class="bt-row bt-inspRow"><span class="bt-lab">INSPECTION</span><button class="bt-tg" id="btInspTg">OFF</button></div>'+
    '<div class="bt-row"><span class="bt-lab">METHOD</span><div class="bt-seg" id="btMeth"></div></div>'+
    '<div class="bt-desc" id="btDesc"></div>'+
    '<div class="bt-row"><span class="bt-lab">AI SUB</span><div class="bt-subs" id="btSubs"></div></div>'+
    '<div class="bt-row"><span class="bt-lab">TIMER</span><div class="bt-seg" id="btLook"><button data-v="stack">STACKMAT</button><button data-v="digital">DIGITAL</button></div></div>'+
    '</div>'+
   '</div>'+
   '<div class="bt-scr"><code id="btScrTx"></code><button id="btNew">NEW</button></div>'+
   '<div class="bt-ao" id="btAo" title="Open history"></div>'+
   '<div class="bt-recw" id="btRecW"><div class="bt-rech"><span>RECENT RESULTS</span><em>TAP ONE TO OPEN</em></div><div class="bt-rec" id="btRec"></div></div>'+
   '<div class="bt-hint">HOLD THE CUBE WITH WHITE ON TOP AND GREEN IN FRONT</div>'+
   '<div class="bt-arena">'+
    '<div class="bt-card me" id="btMe"><div class="bt-nm"><b>YOU</b><small id="btMeSt">3D SCRAMBLE</small></div><canvas class="bt-cv" id="btCvMe" aria-label="Your scrambled cube in 3D, drag to turn"></canvas>'+
      '<div class="bt-fin"><span>FINISHED</span></div>'+'<div class="sm" id="btSmWMe"><i class="sm-pad l"></i><div class="sm-mid"><div class="sm-scr"><canvas class="sm-cv" id="btSmMe"></canvas></div><div class="sm-brand"><b>TCA</b><span>STACKMAT TIMER</span></div></div><i class="sm-pad r"></i></div><div class="bt-tm dim" id="btTmMe">0.00</div><div class="bt-st" id="btStMe"></div>'+
      '<div class="bt-ct">'+ctl('btMeAuto','rot','Auto rotate')+ctl('btMeZo','minus','Zoom out')+ctl('btMeZi','plus','Zoom in')+ctl('btMeRep','rep','Replay scramble')+'</div></div>'+
    '<div class="bt-card ai think" id="btAi"><div class="bt-nm"><b>AI</b><small id="btAiSt">\u2014</small></div><canvas class="bt-cv" id="btCvAi" aria-label="AI cube in 3D, drag to turn"></canvas>'+
      '<div class="bt-fin"><span>AI FINISHED</span></div>'+'<div class="sm" id="btSmWAi"><i class="sm-pad l"></i><div class="sm-mid"><div class="sm-scr"><canvas class="sm-cv" id="btSmAi"></canvas></div><div class="sm-brand"><b>TCA</b><span>STACKMAT TIMER</span></div></div><i class="sm-pad r"></i></div><div class="bt-tm dim" id="btTmAi">0.00</div><div class="bt-st" id="btStAi"></div>'+
      '<div class="bt-ph"><div class="bt-bar" id="btBar"></div></div>'+
      '<div class="bt-ct">'+ctl('btAiAuto','rot','Auto rotate')+ctl('btAiZo','minus','Zoom out')+ctl('btAiZi','plus','Zoom in')+ctl('btAiRep','rep','Replay scramble')+'</div></div>'+
   '</div>'+
   '<div class="bt-watch" id="btWatch">'+
    '<div class="bt-row"><button class="bt-wb" id="btWRew" aria-label="Rewind">'+ICON.rew+'</button><button class="bt-wb" id="btWPrev" aria-label="Step back">'+ICON.prev+'</button><button class="bt-wb big" id="btWPlay" aria-label="Play">'+ICON.play+'</button><button class="bt-wb" id="btWNext" aria-label="Step forward">'+ICON.next+'</button></div>'+
    '<div class="bt-row"><input class="bt-rng" id="btWRng" type="range" min="0" max="1000" value="0" aria-label="Seek"></div>'+
    '<div class="bt-row"><span class="bt-lab" style="width:auto">SPEED</span><div class="bt-sp" id="btWSp"></div></div>'+
    '<div class="bt-row"><button class="bt-tg" id="btWLast">REPLAY LAST RACE</button></div>'+
   '</div>'+
   '<div class="bt-sol" id="btSol"></div>'+
  '</div>'+
  '<div class="bt-pad busy" id="btPad"><b id="btPadTx">\u2026</b><i id="btPadBig"></i><small id="btPadSub"></small></div>'+
  '<canvas id="btConf"></canvas>'+
  '<div class="bt-res" id="btRes"></div>';
  document.body.appendChild(ROOT);
  ['pointerdown','touchstart','mousedown','click','touchend','mouseup'].forEach(function(t){ROOT.addEventListener(t,function(e){e.stopPropagation()},false)});
  ME=new Cube3D($('btCvMe'));AI=new Cube3D($('btCvAi'));CUBES=[ME,AI];AI.auto=true;ME.snd=AI.snd=true;ME.pan=-.35;AI.pan=.35;AI.vol=.9;ME.vol=.9;
  wire()}

/* ---------------------------------------------------------------- game state */
G={ph:'busy',scr:[],scrTxt:'',sol:null,tl:null,T:0,pT:0,pT0:0,aiT0:0,aiDone:false,pDone:false,holding:false,armed:false,holdT0:0,inspOn:false,inspT0:0,reqId:0,animEnd:0,solReady:false,animDone:false,
  W:{t:0,playing:false,speed:1,last:0},lastRace:null,res:null};
function subBand(){var s=SV.sub,hi=Math.max(.6,s-.01),lo=s<=3?Math.max(.5,s-1):s*.78;return[lo,hi]}   /* SUB 10 -> 7.80 to 9.99, SUB 20 -> 15.60 to 19.99 */
function bandTx(){var b=subBand();return f2(b[0])+' \u2013 '+f2(b[1])}
function sol2T(n){var b=subBand(),T=b[0]+Math.pow(Math.random(),.9)*(b[1]-b[0]);return Math.max(T,n/28)}   /* a new random time every solve, never at or above the sub */
function setPh(p){G.ph=p;refresh()}
function padBig(t,c){var p=$('btPad'),i=$('btPadBig');if(!p||!i)return;if(t==null){if(p.classList.contains('hasbig')){p.classList.remove('hasbig');i.textContent=''}return}p.classList.add('hasbig');if(i.textContent!==t)i.textContent=t;if(i.className!==c)i.className=c||''}
function pad(tx,sub,cls){$('btPadTx').textContent=tx;$('btPadSub').textContent=sub||'';var p=$('btPad');p.className='bt-pad'+(cls?' '+cls:'')}
function scoreUI(){$('btScore').innerHTML='<i>'+SV.w+'</i><s>\u2013</s><u>'+SV.l+'</u>'}
function refresh(){
  var ph=G.ph,watch=SV.mode==='watch';ROOT.classList.toggle('watch',watch);
  /* v2.15.2: while a race runs only the two cubes and their timers stay on the screen, as big as possible */
  var racing=!watch&&(ph==='run'||ph==='wait'||ph==='done');
  if(ROOT.classList.contains('racing')!==racing){ROOT.classList.toggle('racing',racing);if(racing){var bb=$('btBody');if(bb)bb.scrollTop=0;[ME,AI].forEach(function(c){c._z0=c.zoom;c.setZoom(c.zoom*1.2)})}else[ME,AI].forEach(function(c){if(c._z0){c.setZoom(c._z0);c._z0=0}});setTimeout(function(){if(ME){ME.resize();AI.resize();ME.dirty=AI.dirty=true;redrawTm()}},30)}
  var lock=(ph==='run'||ph==='wait'||ph==='hold'||ph==='insp'),busy=(ph==='busy');
  ['btMeth','btSubs'].forEach(function(id){Array.prototype.forEach.call($(id).querySelectorAll('button,input'),function(b){b.disabled=lock})});
  $('btMode').querySelectorAll('button').forEach(function(b){b.disabled=lock});
  $('btNew').disabled=lock||busy;$('btInspTg').disabled=lock;
  var cls='';
  if(busy){pad(G.animDone?'AI IS THINKING\u2026':'SCRAMBLING\u2026','','busy')}
  else if(ph==='ready')pad(SV.insp?'TAP FOR INSPECTION':devOn()?'HANDS ON THE PADS':'HOLD \u00B7 THEN RELEASE',(devOn()?devName()+(DEVLINK?' CONNECTED':' \u00B7 WAITING FOR SIGNAL'):''),'');
  else if(ph==='insp')pad('INSPECTION',devOn()?'HANDS ON THE PADS, RELEASE TO START':'HOLD TO GET READY, RELEASE TO START','');
  else if(ph==='hold')pad(G.armed?'RELEASE!':'KEEP HOLDING\u2026','',G.armed?'armed':'hold');
  else if(ph==='run')pad('TAP TO STOP','',' run');
  else if(ph==='wait')pad('WAITING FOR THE AI\u2026','You finished. The AI is still solving.','run');
  else if(ph==='done')pad('RESULT','','busy');
}
function setStatus(){
  var m=METHODS.filter(function(x){return x[0]===SV.method})[0];
  $('btAiSt').textContent=(m?m[1]:'')+' \u00B7 SUB-'+SV.sub;
  $('btDesc').textContent=(m?m[2]:'')+' \u00B7 RANDOM '+bandTx();
  if(G.sol)$('btStAi').textContent=G.sol.length+' MOVES \u00B7 '+(G.sol.length/G.T).toFixed(1)+' TPS';
  else $('btStAi').textContent='ANALYZING SCRAMBLE\u2026'}
function applyLook(){if(ROOT)ROOT.classList.toggle('lk-sm',SV.look==='stack');var lb=$('btLook');if(lb)Array.prototype.forEach.call(lb.querySelectorAll('button'),function(b){b.className=b.dataset.v===SV.look?'on':''});setTimeout(redrawTm,20)}
function fillSetup(){applyLook();
  var mb=$('btMeth');mb.innerHTML='';METHODS.forEach(function(m){var b=document.createElement('button');b.textContent=m[1];b.dataset.v=m[0];b.className=SV.method===m[0]?'on':'';mb.appendChild(b)});
  var sb=$('btSubs');sb.innerHTML='';SUBS.forEach(function(s){var b=document.createElement('button');b.textContent='SUB '+s;b.dataset.v=s;b.className=SV.sub===s?'on':'';sb.appendChild(b)});
  var cb=document.createElement('button');cb.textContent=SUBS.indexOf(SV.sub)<0?'SUB '+SV.sub:'CUSTOM';cb.dataset.v='custom';cb.className=SUBS.indexOf(SV.sub)<0?'on':'';sb.appendChild(cb);
  $('btMode').querySelectorAll('button').forEach(function(b){b.className=b.dataset.v===SV.mode?'on':''});
  $('btInspTg').classList.toggle('on',!!SV.insp);$('btInspTg').textContent=SV.insp?'ON \u00B7 15 s':'OFF';
  var sp=$('btWSp');sp.innerHTML='';[.25,.5,1,2,4].forEach(function(v){var b=document.createElement('button');b.textContent=v+'x';b.dataset.v=v;b.className=G.W.speed===v?'on':'';sp.appendChild(b)});
  sumUI();setStatus();scoreUI()}
function sumUI(){var s=$('btSet');if(!s)return;var open=!!SV.setOpen,m=METHODS.filter(function(x){return x[0]===SV.method})[0],watch=SV.mode==='watch',h='';
  h+='<i class="g">'+(watch?'WATCH AI':'RACE')+'</i>';if(!watch)h+='<i>'+(SV.insp?'INSP 15s':'NO INSP')+'</i>';
  h+='<i>'+(m?m[1]:'')+'</i><i class="r">SUB '+SV.sub+'</i><i>'+(SV.look==='stack'?'STACKMAT':'DIGITAL')+'</i>';
  $('btSumTx').innerHTML=h;s.classList.toggle('open',open);$('btSumB').textContent=open?'HIDE \u25B4':'SETUP \u25BE'}
function buildBar(){
  var bar=$('btBar');bar.innerHTML='';if(!G.sol)return;var pl=phaseList(G.sol);
  pl.forEach(function(p){var i=document.createElement('i');i.style.flex=p.n+' 1 0';i.title=p.name;i.innerHTML='<b></b>';bar.appendChild(i)});G.pl=pl}
function buildSolList(){
  var el=$('btSol');if(!G.sol){el.innerHTML='';return}var h='',last=null;
  G.sol.forEach(function(s,i){if(s.ph!==last){h+='<em>'+s.ph+'</em>';last=s.ph}h+='<span id="btM'+i+'">'+s.m+'</span>'});el.innerHTML=h}
function aiSetTL(){   /* AI cube shows the scrambled state, ready for its solution */
  var tl=G.tl||{moves:[],st:[],du:[]};AI.clock=null;AI.setTimeline(G.scr,tl);AI.setTime(0)}

/* new scramble: both cubes scramble themselves (animated), the AI starts thinking */
function newScramble(keep){
  var rid=++G.reqId;G.fromDev=false;G.solReady=false;G.animDone=false;G.sol=null;G.tl=null;G.aiDone=false;G.pDone=false;G.holding=false;G.armed=false;G.inspOn=false;G.W.t=0;G.W.playing=false;
  if(!keep||!G.scr.length)G.scr=makeScramble();
  G.scrTxt=G.scr.join(' ');$('btScrTx').textContent=G.scrTxt;
  $('btMe').classList.remove('showfin');$('btAi').classList.remove('showfin');
  setTm('btTmMe','0.00','dim');setTm('btTmAi','0.00','dim');$('btStMe').textContent='';$('btAi').classList.add('think');
  buildBar();buildSolList();setStatus();setPh('busy');
  var n=G.scr.length,dt=Math.max(.05,Math.min(.1,1.7/n)),tl={moves:G.scr,st:G.scr.map(function(_,i){return i*dt}),du:G.scr.map(function(){return dt*.9})},t0=performance.now(),end=n*dt+.15;
  [ME,AI].forEach(function(c){c.setTimeline([],tl);c.clock=function(){return(performance.now()-t0)/1000}});
  if(SV.mode==='watch'){ME.clock=null}
  var chk=setInterval(function(){if(rid!==G.reqId){clearInterval(chk);return}if((performance.now()-t0)/1000>=end){clearInterval(chk);[ME,AI].forEach(function(c){c.clock=null;c.setTime(99)});G.animDone=true;maybeReady(rid)}},40);
  solveAsync(G.scr,SV.method,function(r){if(rid!==G.reqId)return;
    if(!r||!r.length){r=E.invSeq(G.scr).map(function(m){return{m:m,ph:'SOLVE'}})}
    G.sol=r;G.T=sol2T(r.length);G.tl=buildTL(r,G.T);G.solReady=true;buildBar();buildSolList();setStatus();maybeReady(rid)})}
function maybeReady(rid){
  if(rid!==G.reqId||!G.animDone)return;
  if(!G.solReady){refresh();return}
  aiSetTL();$('btAi').classList.remove('think');setStatus();setPh('ready');
  if(SV.mode==='watch')watchUpdate()}
function replayScramble(which){
  if(G.ph!=='ready'){toast('Wait for the cube to be ready');return}
  var n=G.scr.length,dt=Math.max(.06,Math.min(.12,2/n)),tl={moves:G.scr,st:G.scr.map(function(_,i){return i*dt}),du:G.scr.map(function(){return dt*.9})},t0=performance.now(),end=n*dt+.15,rid=++G.reqId,list=[];
  if(which!=='ai')list.push(ME);if(which!=='me')list.push(AI);
  if(SV.mode==='watch')list=[AI];
  G.W.t=0;G.W.playing=false;setPh('busy');G.animDone=false;
  list.forEach(function(c){c.setTimeline([],tl);c.clock=function(){return(performance.now()-t0)/1000}});
  var chk=setInterval(function(){if(rid!==G.reqId){clearInterval(chk);return}if((performance.now()-t0)/1000>=end){clearInterval(chk);list.forEach(function(c){c.clock=null;c.setTime(99)});G.animDone=true;G.solReady=!!G.sol;
    if(G.sol){aiSetTL();ME.setTimeline(G.scr,{moves:[],st:[],du:[]});setPh('ready');if(SV.mode==='watch')watchUpdate()}else maybeReady(rid)}},40)}
function sndBtn(){var b=$('btSnd');if(b){b.innerHTML=sndOn()?ICON.snd:ICON.sndoff;b.classList.toggle('off',!sndOn())}}
function toast(m){try{if(window.TCA&&TCA.toast)TCA.toast(m)}catch(e){}}
var SEGM={'0':'abcdef','1':'bc','2':'abdeg','3':'abcdg','4':'bcfg','5':'acdfg','6':'acdefg','7':'abc','8':'abcdefg','9':'abcdfg','D':'bcdeg','N':'ceg','F':'aefg','-':'g'};
function segPoly(ctx,k,x,y,w,h,t){var m=y+h/2,gp=t*.12,o;
  function hs(x0,x1,yy){ctx.moveTo(x0,yy);ctx.lineTo(x0+t*.55,yy-t/2);ctx.lineTo(x1-t*.55,yy-t/2);ctx.lineTo(x1,yy);ctx.lineTo(x1-t*.55,yy+t/2);ctx.lineTo(x0+t*.55,yy+t/2);ctx.closePath()}
  function vs(xx,y0,y1){ctx.moveTo(xx,y0);ctx.lineTo(xx+t/2,y0+t*.55);ctx.lineTo(xx+t/2,y1-t*.55);ctx.lineTo(xx,y1);ctx.lineTo(xx-t/2,y1-t*.55);ctx.lineTo(xx-t/2,y0+t*.55);ctx.closePath()}
  var l=x+t/2,r=x+w-t/2;
  if(k==='a')hs(x+gp,x+w-gp,y+t/2);else if(k==='g')hs(x+gp+t*.3,x+w-gp-t*.3,m);else if(k==='d')hs(x+gp,x+w-gp,y+h-t/2);
  else if(k==='f')vs(l,y+t*.5+gp,m-gp);else if(k==='b')vs(r,y+t*.5+gp,m-gp);else if(k==='e')vs(l,m+gp,y+h-t*.5-gp);else if(k==='c')vs(r,m+gp,y+h-t*.5-gp)}
var SMCOL={'':'#ff3a26',pfin:'#ff4a2e',fin:'#ff4a2e',hold:'#ff3a26',armed:'#2dff7e',insp:'#ffb52e',dim:'#c0301f'};
function smDraw(id,txt,cls){
  var cv=$(id==='btTmMe'?'btSmMe':'btSmAi');if(!cv)return;var w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  var d=Math.min(window.devicePixelRatio||1,2);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  var ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  var sl=[null,null,null,null,null,null,null],m=/^(?:(\d+):)?(\d+)\.(\d\d)$/.exec(txt);
  if(m){sl[6]=m[3][1];sl[5]=m[3][0];sl[4]='.';sl[3]=m[2][m[2].length-1];sl[2]=m[2].length>1?m[2][0]:(m[1]?'0':null);if(m[1]){sl[1]=':';sl[0]=m[1][m[1].length-1]}}
  else if(/^\d+$/.test(txt)){sl[3]=txt[txt.length-1];sl[2]=txt.length>1?txt[0]:null}
  else{sl[2]=txt[0]||null;sl[3]=txt[1]||null;sl[5]=txt[2]||null}
  var kinds=['d','c','d','d','p','d','d'],wd=[1,.42,1,1,.38,1,1],gap=.2,tot=0,i,k;
  if(m&&m[1]&&m[1].length>1){sl=[m[1][m[1].length-2],m[1][m[1].length-1],':',m[2][0],m[2][1],'.',m[3][0],m[3][1]];kinds=['d','d','c','d','d','p','d','d'];wd=[1,1,.42,1,1,.38,1,1]}   /* 10 minutes and more: one more digit */
  var NS=kinds.length;for(i=0;i<NS;i++)tot+=wd[i];tot+=gap*(NS-1);
  var cw=Math.min(w*.96/tot,h*.62),ch=Math.min(h*.84,cw*1.95),th=cw*.2,x0=(w-cw*tot)/2,y0=(h-ch)/2,col=SMCOL[cls||'']||SMCOL[''],x=x0;
  ctx.save();ctx.transform(1,0,-.1,1,ch*.05,0);
  for(i=0;i<NS;i++){var wi=wd[i]*cw;
    for(var pass=0;pass<2;pass++){
      ctx.beginPath();
      if(kinds[i]==='d'){var on=pass?(sl[i]&&SEGM[sl[i]]||''):'abcdefg';for(k=0;k<on.length;k++)segPoly(ctx,on[k],x,y0,wi,ch,th)}
      else if(kinds[i]==='c'){if(pass&&!sl[i])continue;var cs=th*.95;ctx.rect(x+wi/2-cs/2,y0+ch*.3-cs/2,cs,cs);ctx.rect(x+wi/2-cs/2,y0+ch*.7-cs/2,cs,cs)}
      else{if(pass&&!sl[i])continue;var ps=th*1.05;ctx.rect(x+wi/2-ps/2,y0+ch-ps*1.2,ps,ps)}
      ctx.fillStyle=pass?col:'rgba(255,60,30,.075)';ctx.fill()}
    x+=wi+gap*cw}
  ctx.restore()}
var TMLAST={};
function redrawTm(){if(SV.look!=='stack')return;for(var id in TMLAST)smDraw(id,TMLAST[id][0],TMLAST[id][1])}
function setTm(id,txt,cls){var e=$(id),c='bt-tm'+(cls?' '+cls:'');if(e.className!==c)e.className=c;
  if(e.textContent===txt&&TMLAST[id]&&TMLAST[id][1]===(cls||''))return;e.textContent=txt;TMLAST[id]=[txt,cls||''];
  var wr=$(id==='btTmMe'?'btSmWMe':'btSmWAi');if(wr)wr.dataset.s=cls||'';
  if(SV.look==='stack')smDraw(id,txt,cls||'')}

/* ---------------------------------------------------------------- race flow */
function padDown(){
  var ph=G.ph;G.fromDev=false;
  if(ph==='run'){stopPlayer();return}
  if(ph==='ready'){
    if(SV.insp&&!G.inspOn){G.inspOn=true;G.inspT0=performance.now();setPh('insp');return}
    G.holding=true;G.armed=false;G.holdT0=performance.now();setPh('hold');setTm('btTmMe','0.00','hold');return}
  if(ph==='insp'){G.holding=true;G.armed=false;G.holdT0=performance.now();G.prevInsp=true;setPh('hold');setTm('btTmMe','0.00','hold')}}
function padUp(){
  if(G.ph!=='hold'||!G.holding)return;
  if(G.armed){startRace();return}
  G.holding=false;G.armed=false;G.fromDev=false;setPh(G.inspOn?'insp':'ready');setTm('btTmMe','0.00',G.inspOn?'insp':'dim')}
function startRace(ms){
  G.holding=false;G.armed=false;G.inspOn=false;G.pDone=false;G.aiDone=false;G.fromDev=false;
  var now=performance.now();G.pT0=now-(typeof ms==='number'&&ms>0?ms:0);G.aiT0=now;
  AI.setTimeline(G.scr,G.tl);AI.clock=function(){return(performance.now()-G.aiT0)/1000};
  $('btStAi').textContent=G.sol.length+' MOVES \u00B7 '+(G.sol.length/G.T).toFixed(1)+' TPS';
  vib(20);beepx(880,.06);setPh('run');setTm('btTmMe','0.00','');setTm('btTmAi','0.00','')}
function stopPlayer(ms){
  G.pT=(typeof ms==='number'&&ms>0)?ms/1000:(performance.now()-G.pT0)/1000;G.pDone=true;vib(30);beepx(520,.08);setTm('btTmMe',f2(G.pT),'pfin');$('btMe').classList.add('showfin');
  if(G.aiDone)finishRace();else setPh('wait')}
function abortRace(){
  G.reqId++;G.fromDev=false;G.holding=false;G.armed=false;G.inspOn=false;AI.clock=null;newScramble(true)}
function finishRace(){
  if(G.ph==='done')return;setPh('done');
  var p=G.pT,a=G.T,diff=Math.abs(p-a),res=Math.abs(p-a)<.005?'draw':p<a?'win':'lose';
  var he={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),ts:Date.now(),p:p,a:a,pen:0,m:SV.method,sub:SV.sub,mv:G.sol.length,scr:G.scrTxt};
  H.push(he);saveH();recalc();
  G.lastRace={scr:G.scr.slice(),sol:G.sol,tl:G.tl,T:G.T,method:SV.method};
  G.res={res:res,p:p,a:a,diff:diff,moves:G.sol.length,id:he.id};
  /* v2.15.2: no result card. The two times stay for a moment, then the next scramble starts by itself. The race is in HISTORY. */
  vib(res==='win'?[40,40,80]:60);fanfare(res);
  setTimeout(function(){if(G.ph==='done')newScramble()},1600)}
function showResult(quiet){
  var r=G.res,el=$('btRes'),e=entryById(r.id),pv=e?hval(e):r.p,res=e?hres(e):r.res,me=res==='win',draw=res==='draw',mv=r.moves,dnf=pv===Infinity;
  var title=draw?'Draw':me?'You Win!':'AI Wins',diffN=dnf?null:Math.abs(pv-r.a),diff=dnf?'DNF':diffN.toFixed(2)+'s '+(me?'FASTER':draw?'':'SLOWER'),o=hStats();
  var pb=!!e&&!dnf&&H.length>1&&pv<=o.best+1e-9&&H.every(function(x){return x===e||hval(x)>pv}),st=me?(diffN>1.5?3:diffN>.4?2:1):0;
  el.innerHTML='<div class="bt-rc '+res+'"><button class="rx" aria-label="Close" id="btRx">'+ICON.x+'</button><span class="bt-vb">'+(me?'VICTORY':draw?'DRAW':'DEFEAT')+'</span><div class="bt-tr">'+ICON.trophy+'</div>'+
   (me?'<div class="bt-stars"><i class="on">★</i><i class="'+(st>1?'on':'')+'">★</i><i class="'+(st>2?'on':'')+'">★</i></div>':'')+
   '<h2>'+title+'</h2><div class="bt-df">'+diff+'</div>'+(pb?'<span class="bt-pb">NEW PERSONAL BEST</span>':'')+
   '<div class="bt-g2"><div class="bt-bx big'+(me?' win-me':'')+'"><small>You'+(e&&e.pen===1?' (+2)':'')+'</small><span>'+(dnf?'DNF':pv.toFixed(2))+'</span></div><div class="bt-bx big'+(!me&&!draw?' win-ai':'')+'"><small>AI</small><span>'+r.a.toFixed(2)+'</span></div></div>'+
   '<div class="bt-g3"><div class="a5"><small>AO5</small><b>'+vfmt(o.a5)+'</b></div><div><small>AO12</small><b>'+vfmt(o.a12)+'</b></div><div><small>BEST</small><b>'+vfmt(o.best)+'</b></div></div>'+
   '<div class="bt-g2"><div class="bt-bx"><small>Your TPS</small><span>'+(mv/Math.max(r.p,.01)).toFixed(2)+'</span></div><div class="bt-bx"><small>AI TPS</small><span>'+(mv/Math.max(r.a,.01)).toFixed(2)+'</span></div></div>'+
   (e?'<div class="bt-pn"><button data-a="0"'+(e.pen===0?' class="on"':'')+'>OK</button><button data-a="1"'+(e.pen===1?' class="on"':'')+'>+2</button><button data-a="2"'+(e.pen===2?' class="on"':'')+'>DNF</button><button data-a="del" class="rd">DELETE</button></div>':'<div class="bt-pn"><span>Time deleted</span></div>')+
   '<button class="bt-nx" id="btNx">Next Solve</button></div>';
  el.classList.add('on');$('btNx').onclick=nextSolve;$('btRx').onclick=nextSolve;
  Array.prototype.forEach.call(el.querySelectorAll('.bt-pn button'),function(b){b.onclick=function(){histSet(r.id,b.dataset.a==='del'?'del':+b.dataset.a)}});
  if(!quiet){if(me)confetti();vib(me?[40,40,80]:60);fanfare(res)}else if(!me)stopConfetti()}
function nextSolve(){$('btRes').classList.remove('on');$('btRes').innerHTML='';stopConfetti();if(G.ph==='done')newScramble()}
var CONF=null;
function confetti(){var cv=$('btConf'),w=cv.width=ROOT.clientWidth,h=cv.height=ROOT.clientHeight,x=cv.getContext('2d'),P=[],cols=['#fbbf24','#19d3a2','#3d8bff','#ff4d6d','#fff'];
  for(var i=0;i<90;i++)P.push({x:w/2+rnd(-30,30),y:h*.32,vx:rnd(-6,6),vy:rnd(-12,-3),s:rnd(4,9),c:cols[i%5],r:rnd(0,6),vr:rnd(-.3,.3)});
  var t0=performance.now();stopConfetti();cv.style.display='block';
  function fr(){var t=performance.now()-t0;x.clearRect(0,0,w,h);P.forEach(function(p){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.globalAlpha=Math.max(0,1-t/2600);x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);x.restore()});
    if(t<2600)CONF=requestAnimationFrame(fr);else stopConfetti()}CONF=requestAnimationFrame(fr)}
function stopConfetti(){if(CONF)cancelAnimationFrame(CONF);CONF=null;var cv=$('btConf');if(cv){cv.getContext('2d').clearRect(0,0,cv.width,cv.height);cv.style.display='none'}}

/* per-frame: timers, phase bar */
function tick(){
  if(!ROOT||!ROOT.classList.contains('on'))return;
  var now=performance.now(),ph=G.ph;
  if(ph==='hold'&&G.holding&&!G.armed&&!G.fromDev&&now-G.holdT0>=holdMs()){G.armed=true;vib(15);setTm('btTmMe','0.00','armed');refresh()}
  if(ph==='insp'||(ph==='hold'&&G.inspOn)){var pl=15-(now-G.inspT0)/1000;padBig(pl>0?String(Math.ceil(pl)):pl>-2?'+2':'DNF',pl<=0?'warn':pl<=3?'warn':'insp')}
  else if(ph==='hold')padBig(G.armed?'GO':'0.00',G.armed?'go':'warn');
  else if(ph==='run')padBig(f2((now-G.pT0)/1000),'run');
  else if(ph==='wait')padBig(f2(G.pT),'go');
  else padBig(null);
  if(ph==='insp'){var left=15-(now-G.inspT0)/1000;
    if(left<=0){setTm('btTmMe','DNF','hold');}else setTm('btTmMe',String(Math.ceil(left)),left<=3?'hold':left<=8?'insp':'insp')}
  if(ph==='hold'&&G.inspOn){/* keep counting while holding */var l2=15-(now-G.inspT0)/1000;if(!G.armed)setTm('btTmMe','0.00','hold')}
  if(ph==='run'||ph==='wait'){
    if(ph==='run')setTm('btTmMe',f2((now-G.pT0)/1000),'');
    var at=(now-G.aiT0)/1000;
    if(!G.aiDone){if(at>=G.T){G.aiDone=true;AI.clock=null;AI.setTime(G.T+1);setTm('btTmAi',f2(G.T),'fin');$('btAi').classList.add('showfin');vib(25);setProgress(1);if(G.pDone)finishRace()}
      else{setTm('btTmAi',f2(at),'');setProgress(at/G.T)}}}
  if(SV.mode==='watch')watchTick(now)}
function setProgress(f){var bar=$('btBar'),pl=G.pl;if(!pl||!G.sol)return;var done=Math.min(G.sol.length,Math.floor(AI.k)),i=0,acc=0;
  var kids=bar.children;for(i=0;i<kids.length;i++){var p=pl[i],fr=Math.max(0,Math.min(1,(AI.k-p.from)/p.n));kids[i].firstChild.style.width=(fr*100)+'%'}}
TICKS.push(tick);

/* ---------------------------------------------------------------- watch mode (speed, rewind, step, seek) */
function watchUpdate(){
  var W=G.W;if(!G.tl)return;AI.clock=function(){return W.t};AI.setTimeline(G.scr,G.tl);AI.setTime(W.t);
  $('btWPlay').innerHTML=W.playing?ICON.pause:ICON.play;$('btWRng').value=Math.round(W.t/G.T*1000);setTm('btTmAi',f2(W.t),W.t>=G.T?'fin':'');setProgress(W.t/G.T);hiSol()}
function hiSol(){var k=AI.k;for(var i=0;i<G.sol.length;i++){var e=$('btM'+i);if(!e)continue;var c=i<k?'d':i===k?'c':'';if(e.className!==c)e.className=c;if(i===k&&k>0&&G.ph==='ready'&&!e._sc){}}
  var cur=$('btM'+Math.min(k,G.sol.length-1));if(cur&&cur.offsetParent){var s=$('btSol'),top=cur.offsetTop-s.offsetTop;if(top<s.scrollTop||top>s.scrollTop+s.clientHeight-30)s.scrollTop=Math.max(0,top-30)}}
var wLast=0;
function watchTick(now){
  if(G.ph!=='ready'||!G.tl)return;var W=G.W,dt=Math.min(.1,(now-(wLast||now))/1000);wLast=now;
  if(W.playing){W.t+=dt*W.speed;if(W.t>=G.T){W.t=G.T;W.playing=false;$('btWPlay').innerHTML=ICON.play}}
  else return;
  $('btWRng').value=Math.round(W.t/G.T*1000);setTm('btTmAi',f2(W.t),W.t>=G.T?'fin':'');setProgress(W.t/G.T);hiSol()}
function wSeek(t){var W=G.W;W.t=Math.max(0,Math.min(G.T,t));W.playing=false;watchUpdate()}
function wStep(d){if(!G.tl)return;var tl=G.tl,k=AI.k+d;k=Math.max(0,Math.min(tl.moves.length,k));
  G.W.playing=false;wSeek(k===0?0:tl.st[k-1]+tl.du[k-1]+.001)}

/* ---------------------------------------------------------------- wiring */

/* ---------------------------------------------------------------- HISTORY (every race is kept: time, +2, DNF, delete, ao5 / ao12 / ao50 and more) */
var HK='tca_battle_hist_v1',H=[];
try{var hj=JSON.parse(localStorage.getItem(HK)||'[]');if(Array.isArray(hj))H=hj.filter(function(e){return e&&typeof e.p==='number'&&typeof e.a==='number'})}catch(e){}
if(!SV.base){SV.base={w:SV.w||0,l:SV.l||0,d:SV.d||0};save()}
function saveH(){try{localStorage.setItem(HK,JSON.stringify(H.slice(-1000)))}catch(e){}}
function hval(e){return e.pen===2?Infinity:e.p+(e.pen===1?2:0)}
function hres(e){var v=hval(e);return v===Infinity?'lose':Math.abs(v-e.a)<.005?'draw':v<e.a?'win':'lose'}
function hfmt(e){return e.pen===2?'DNF':f2(e.p+(e.pen===1?2:0))+(e.pen===1?'+':'')}
function vfmt(v){return v==null?'–':v===Infinity?'DNF':f2(v)}
function lastUI(){var b=$('btLast');if(!b)return;
  if(!H.length){b.innerHTML='<div class="bl-h"><span>LAST SOLVE</span></div><div class="bl-e">No solves yet. After each race your time and the AI time stay here.</div>';return}
  var e=H[H.length-1],pv=hval(e),res=hres(e),tag=res==='win'?'YOU WIN':res==='draw'?'DRAW':'AI WINS',
   d=pv===Infinity?'DNF':Math.abs(pv-e.a).toFixed(2)+'s '+(res==='win'?'faster than the AI':res==='draw'?'':'slower than the AI');
  var h='<div class="bl-h"><span>LAST SOLVE</span><em class="'+res+'">'+tag+'</em></div>'+
   '<div class="bl-m"><div class="bl-b'+(res==='win'?' w':'')+'"><small>YOU'+(e.pen===1?' (+2)':'')+'</small><b>'+(pv===Infinity?'DNF':f2(pv))+'</b></div><i>VS</i>'+
   '<div class="bl-b'+(res==='lose'?' w ai':'')+'"><small>AI</small><b>'+f2(e.a)+'</b></div></div><div class="bl-d">'+d+'</div>';
  var rec=H.slice(-6,-1).reverse();
  if(rec.length)h+='<div class="bl-r">'+rec.map(function(x){var v=hval(x);return'<span class="'+hres(x)+'"><s>'+(v===Infinity?'DNF':f2(v))+'</s> / '+f2(x.a)+'</span>'}).join('')+'</div>';
  b.innerHTML=h}
function recUI(){var r=$('btRec');if(!r)return;
  if(!H.length){r.innerHTML='<div class="bt-rx none">No races yet. Your last results will stay here.</div>';return}
  var h='',lo=Math.max(0,H.length-12),i;
  for(i=H.length-1;i>=lo;i--){var e=H[i],res=hres(e),v=hval(e);
    h+='<button class="bt-rx '+res+(i===H.length-1?' first':'')+'" data-id="'+e.id+'"><b>'+(v===Infinity?'DNF':f2(v)+(e.pen===1?'+':''))+'</b><small>#'+(i+1)+' \u00B7 AI '+f2(e.a)+'</small></button>'}
  if(H.length>12)h+='<button class="bt-rx more" data-id="">ALL \u203A</button>';
  r.innerHTML=h}
function aoUI(){lastUI();recUI();var b=$('btAo');if(!b)return;var o=hStats();
  b.innerHTML='<div class="a5"><small>AO5</small><b>'+vfmt(o.a5)+'</b></div><div class="b5"><small>BEST AO5</small><b>'+vfmt(o.b5)+'</b></div><div><small>AO12</small><b>'+vfmt(o.a12)+'</b></div><div><small>BEST</small><b>'+vfmt(o.best)+'</b></div><div><small>MEAN \u00B7 '+o.n+'</small><b>'+vfmt(o.mean)+'</b></div>'}
function recalc(){var b=SV.base||{w:0,l:0,d:0},w=b.w,l=b.l,d=b.d,st=0,bs=SV.best||0;
  H.forEach(function(e){var r=hres(e);if(r==='win'){w++;st++;if(st>bs)bs=st}else{st=0;if(r==='lose')l++;else d++}});
  SV.w=w;SV.l=l;SV.d=d;SV.streak=st;SV.best=bs;save();scoreUI();aoUI()}
/* average of the n values ending at index end (inclusive); the fastest and slowest 5% (at least 1) are dropped; two or more DNF = DNF */
function aoAt(vals,end,n){if(end+1<n)return null;var a=vals.slice(end+1-n,end+1),tr=Math.max(1,Math.ceil(n*.05)),dn=0;a.forEach(function(v){if(v===Infinity)dn++});
  if(dn>tr)return Infinity;a.sort(function(x,y){return x-y});a=a.slice(tr,a.length-tr);var t=0;a.forEach(function(v){t+=v});return t/a.length}
function hStats(){var v=H.map(hval),n=v.length,ok=v.filter(function(x){return x!==Infinity}),o={n:n,w:0,l:0,d:0};
  H.forEach(function(e){o[{win:'w',lose:'l',draw:'d'}[hres(e)]]++});
  if(ok.length){var s=ok.slice().sort(function(x,y){return x-y}),t=0;ok.forEach(function(x){t+=x});o.best=s[0];o.worst=s[s.length-1];o.mean=t/ok.length;o.med=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2}
  [5,12,50,100].forEach(function(k){o['a'+k]=aoAt(v,n-1,k);var b=null;for(var i=k-1;i<n;i++){var x=aoAt(v,i,k);if(x!==null&&x!==Infinity&&(b===null||x<b))b=x}o['b'+k]=b});
  o.pct=n?Math.round(100*o.w/n):0;return o}
function hSpark(){var n=H.length;if(n<2)return'';var v=H.slice(-60).map(hval),ok=v.filter(function(x){return x!==Infinity});if(ok.length<2)return'';
  var mn=Math.min.apply(null,ok),mx=Math.max.apply(null,ok),W=300,Hh=64,pd=6,rg=Math.max(.01,mx-mn),pts=[],i;
  v.forEach(function(x,i){if(x===Infinity)return;pts.push([pd+i*(W-2*pd)/Math.max(1,v.length-1),Hh-pd-(x-mn)/rg*(Hh-2*pd)])});
  var ai=H.slice(-60).map(function(e){return e.a}),ap=ai.map(function(x,i){return[pd+i*(W-2*pd)/Math.max(1,v.length-1),Math.max(pd,Math.min(Hh-pd,Hh-pd-(x-mn)/rg*(Hh-2*pd)))]});
  function pl(p,c,w){return'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" points="'+p.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ')+'"/>'}
  var bi=-1;v.forEach(function(x,i){if(x===mn&&bi<0)bi=i});
  return'<svg viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" class="bh-sp">'+pl(ap,'#ff4d6d',1.6)+pl(pts,'#19d3a2',2.4)+(bi>=0?'<circle cx="'+(pd+bi*(W-2*pd)/Math.max(1,v.length-1)).toFixed(1)+'" cy="'+(Hh-pd).toFixed(1)+'" r="3.4" fill="#ffc233"/>':'')+'</svg>'}
var HOPEN=null,HASK=0;
function histRender(){
  var P=$('btHist');if(!P)return;var o=hStats(),v=H.map(hval),h='';
  function bx(l,x,c){return'<div class="bh-bx'+(c?' '+c:'')+'"><small>'+l+'</small><b>'+x+'</b></div>'}
  h+='<div class="bh-st">'+bx('SOLVES',o.n)+bx('BEST',vfmt(o.best))+bx('WORST',vfmt(o.worst))+bx('MEAN',vfmt(o.mean))+bx('MEDIAN',vfmt(o.med))+
     bx('AO5',vfmt(o.a5),'ao')+bx('BEST AO5',vfmt(o.b5),'ao')+bx('AO12',vfmt(o.a12),'ao')+bx('BEST AO12',vfmt(o.b12),'ao')+bx('AO50',vfmt(o.a50),'ao')+bx('BEST AO50',vfmt(o.b50),'ao')+bx('AO100',vfmt(o.a100),'ao')+
     bx('WIN',o.w,'g')+bx('LOSS',o.l,'r')+bx('DRAW',o.d)+bx('WIN %',o.pct+'%','g')+bx('STREAK',SV.streak||0)+bx('BEST STREAK',SV.best||0)+'</div>';
  h+=hSpark()?'<div class="bh-spw">'+hSpark()+'<div class="bh-lg"><i style="background:#19d3a2"></i>YOU <i style="background:#ff4d6d"></i>AI <i style="background:#ffc233"></i>BEST</div></div>':'';
  if(!n_()){h+='<div class="bh-em">No races yet.<br>Finish a race against the AI and it is saved here.</div>'}
  else{h+='<div class="bh-ls">';
    for(var i=H.length-1;i>=0;i--){var e=H[i],r=hres(e),a5=aoAt(v,i,5),a12=aoAt(v,i,12),op=HOPEN===e.id;
      h+='<div class="bh-r'+(op?' open':'')+'" data-id="'+e.id+'"><div class="bh-m"><span class="bh-n">'+(i+1)+'</span><b class="bh-t'+(e.pen===2?' dnf':'')+'">'+hfmt(e)+'</b><span class="bh-vs">AI '+f2(e.a)+'</span><span class="bh-ao">'+(a5===null?'':'ao5 '+vfmt(a5))+(a12===null?'':'<br>ao12 '+vfmt(a12))+'</span><span class="bh-tag '+r+'">'+(r==='win'?'WIN':r==='lose'?'LOSS':'DRAW')+'</span></div>';
      if(op)h+='<div class="bh-d"><div class="bh-i">'+new Date(e.ts).toLocaleString()+' · '+String(e.m||'cfop').toUpperCase()+' · SUB '+e.sub+' · '+e.mv+' MOVES · '+(e.mv/Math.max(.01,Math.max(.01,e.p))).toFixed(1)+' TPS</div><code>'+(e.scr||'')+'</code>'+
        '<div class="bh-a"><button data-a="0"'+(e.pen===0?' class="on"':'')+'>OK</button><button data-a="1"'+(e.pen===1?' class="on"':'')+'>+2</button><button data-a="2"'+(e.pen===2?' class="on"':'')+'>DNF</button><button data-a="del" class="rd">DELETE</button></div></div>';
      h+='</div>'}
    h+='</div>'}
  P.querySelector('.bh-body').innerHTML=h;
  P.querySelector('#btHClr').style.display=n_()?'':'none'}
function n_(){return H.length}
function histSet(id,pen){for(var i=0;i<H.length;i++)if(H[i].id===id){
    if(pen==='del'){H.splice(i,1);HOPEN=null;toast('Deleted')}else{H[i].pen=H[i].pen===pen?0:pen}
    saveH();recalc();histRender();resSync(id);return}}
function histOpen(){var P=$('btHist');if(!P)return;P.classList.add('on');histRender()}
function histClose(){var P=$('btHist');if(P)P.classList.remove('on');HASK=0}
function histBuild(){
  var P=document.createElement('div');P.id='btHist';
  P.innerHTML='<div class="bh-hd"><button class="bt-x" id="btHX" aria-label="Close">'+ICON.x+'</button><div class="bh-ttl"><b>HISTORY</b><small>AI BATTLE · SAVED ON THIS DEVICE</small></div><button class="bh-cp" id="btHCp">COPY</button><button class="bh-cp rd" id="btHClr">CLEAR</button></div><div class="bh-body"></div>';
  ROOT.appendChild(P);
  P.addEventListener('click',function(ev){var t=ev.target,b=t.closest('.bh-a button');
    if(b){var r=b.closest('.bh-r');histSet(r.dataset.id,b.dataset.a==='del'?'del':+b.dataset.a);return}
    var r2=t.closest('.bh-m');if(r2){var id=r2.parentNode.dataset.id;HOPEN=HOPEN===id?null:id;histRender()}});
  $('btHX').onclick=histClose;
  $('btHCp').onclick=function(){var o=hStats(),tx='TCA AI BATTLE\n'+o.n+' races  best '+vfmt(o.best)+'  mean '+vfmt(o.mean)+'  ao5 '+vfmt(o.a5)+'  ao12 '+vfmt(o.a12)+'\n'+
      H.map(function(e,i){return(i+1)+'. '+hfmt(e)+'  (AI '+f2(e.a)+', '+hres(e)+')  '+e.scr}).join('\n');
    try{navigator.clipboard.writeText(tx).then(function(){toast('Copied')},function(){toast('Could not copy')})}catch(e){toast('Could not copy')}};
  $('btHClr').onclick=function(){var b=this;if(!HASK){HASK=1;b.textContent='TAP AGAIN';setTimeout(function(){HASK=0;b.textContent='CLEAR'},2500);return}
    H=[];HOPEN=null;SV.base={w:0,l:0,d:0};SV.best=0;saveH();recalc();histRender();HASK=0;b.textContent='CLEAR';toast('History cleared')}}
/* the result card shows the same penalty buttons as the history */
function resSync(id){if(!G.res||G.res.id!==id||!$('btRes').classList.contains('on'))return;showResult(true)}
function entryById(id){for(var i=0;i<H.length;i++)if(H[i].id===id)return H[i];return null}
function wire(){
  fillSetup();histBuild();
  $('btHistB').onclick=histOpen;$('btAo').onclick=histOpen;aoUI();
  $('btSum').onclick=function(){SV.setOpen=!SV.setOpen;save();sumUI()};
  $('btRec').onclick=function(e){var b=e.target.closest('.bt-rx');if(!b||b.classList.contains('none'))return;HOPEN=b.dataset.id||null;histOpen();
    if(HOPEN)setTimeout(function(){var o=document.querySelector('#btHist .bh-r.open');if(o&&o.scrollIntoView)o.scrollIntoView({block:'center'})},40)};
  $('btSnd').onclick=function(){SV.snd=!sndOn();save();sndWake();sndBtn();if(SV.snd)clickNow(0,1,1)};sndBtn();
  ROOT.addEventListener('pointerdown',sndWake,true);
  $('btX').onclick=close;
  $('btMode').onclick=function(e){var b=e.target.closest('button');if(!b||b.disabled)return;var v=b.dataset.v;if(v===SV.mode)return;SV.mode=v;save();fillSetup();refresh();
    if(v==='watch'){G.W.t=0;G.W.playing=false;if(G.ph==='ready')watchUpdate();else if(G.ph==='done'||G.ph==='busy'){}}else{AI.clock=null;newScramble()}
    setTimeout(function(){ME.resize();AI.resize()},30)};
  $('btMeth').onclick=function(e){var b=e.target.closest('button');if(!b||b.disabled||b.dataset.v===SV.method)return;SV.method=b.dataset.v;save();fillSetup();newScramble(true)};
  $('btSubs').onclick=function(e){var b=e.target.closest('button');if(!b||b.disabled)return;var v=b.dataset.v;if(v===undefined)return;
    if(v==='custom'){var sb=$('btSubs');sb.innerHTML='';var inp=document.createElement('input');inp.type='number';inp.inputMode='decimal';inp.min='1';inp.max='300';inp.step='0.5';inp.value=SV.sub;inp.placeholder='sub';sb.appendChild(inp);
      var ok=document.createElement('button');ok.textContent='SET';ok.className='on';sb.appendChild(ok);inp.focus();inp.select();
      var go=function(){var n=parseFloat(String(inp.value).replace(',','.'));if(!(n>=1.5&&n<=300)){toast('Enter a sub between 1.5 and 300');return}SV.sub=Math.round(n*10)/10;save();fillSetup();G.T=G.sol?sol2T(G.sol.length):0;if(G.sol){G.tl=buildTL(G.sol,G.T);if(G.ph==='ready')aiSetTL()}setStatus();refresh()};
      ok.onclick=go;inp.onkeydown=function(ev){if(ev.key==='Enter')go();ev.stopPropagation()};return}
    SV.sub=parseFloat(v);save();fillSetup();if(G.sol){G.T=sol2T(G.sol.length);G.tl=buildTL(G.sol,G.T);if(G.ph==='ready'){aiSetTL();if(SV.mode==='watch'){G.W.t=0;watchUpdate()}}}setStatus();refresh()};
  $('btLook').onclick=function(e){var b=e.target.closest('button');if(!b||b.dataset.v===SV.look)return;SV.look=b.dataset.v;save();applyLook();sumUI()};
  $('btInspTg').onclick=function(){SV.insp=!SV.insp;save();$('btInspTg').classList.toggle('on',SV.insp);$('btInspTg').textContent=SV.insp?'ON \u00B7 15 s':'OFF';sumUI();refresh()};
  $('btNew').onclick=function(){if(G.ph==='ready'||G.ph==='done')newScramble()};
  var p=$('btPad');
  p.addEventListener('pointerdown',function(e){e.preventDefault();try{p.setPointerCapture(e.pointerId)}catch(x){}padDown()});
  p.addEventListener('pointerup',function(e){e.preventDefault();padUp()});p.addEventListener('pointercancel',function(){padUp()});
  window.addEventListener('keydown',kd,true);window.addEventListener('keyup',ku,true);
  [['btMe',ME],['btAi',AI]].forEach(function(a){var id=a[0],c=a[1];
    $(id+'Auto').onclick=function(){c.auto=!c.auto;this.classList.toggle('on',c.auto)};
    $(id+'Zo').onclick=function(){c.setZoom(c.zoom/1.18)};$(id+'Zi').onclick=function(){c.setZoom(c.zoom*1.18)};
    $(id+'Rep').onclick=function(){replayScramble(id==='btMe'?'me':'ai')}});
  $('btAiAuto').classList.add('on');
  $('btWPlay').onclick=function(){var W=G.W;if(G.ph!=='ready'||!G.tl)return;if(W.t>=G.T)W.t=0;W.playing=!W.playing;wLast=performance.now();watchUpdate()};
  $('btWRew').onclick=function(){wSeek(0)};$('btWPrev').onclick=function(){wStep(-1)};$('btWNext').onclick=function(){wStep(1)};
  $('btWRng').oninput=function(){if(G.ph!=='ready'||!G.tl)return;wSeek(this.value/1000*G.T)};
  $('btWSp').onclick=function(e){var b=e.target.closest('button');if(!b)return;G.W.speed=parseFloat(b.dataset.v);fillSetup()};
  $('btWLast').onclick=function(){var L=G.lastRace;if(!L){toast('Race the AI first, then replay it here');return}
    if(G.ph!=='ready'){return}G.scr=L.scr.slice();G.sol=L.sol;G.T=L.T;G.tl=L.tl;$('btScrTx').textContent=G.scr.join(' ');buildBar();buildSolList();setStatus();G.W.t=0;G.W.playing=false;watchUpdate();ME.setTimeline(G.scr,{moves:[],st:[],du:[]});toast('Last race loaded')};
  window.addEventListener('resize',function(){if(ME){ME.resize();AI.resize()}});
  if(window.ResizeObserver){var ro=new ResizeObserver(function(){ME.resize();AI.resize();redrawTm()});ro.observe($('btCvMe'));ro.observe($('btCvAi'))}}
function isBtn(e){if(e.code==='Space'||e.key===' ')return true;try{var ks=window.TCA&&TCA.ST&&TCA.ST.keys,k=e.code||e.key;return!!(ks&&ks.indexOf(k)>=0)}catch(x){return false}}
function typing(e){var t=e.target;return t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')}
function kd(e){if(!ROOT||!ROOT.classList.contains('on'))return;
  if(typing(e)&&e.key!=='Escape'){e.stopPropagation();return}
  e.stopPropagation();
  if(e.code==='Escape'||e.key==='Escape'){back();e.preventDefault();return}
  if(e.repeat){e.preventDefault();return}
  if(isBtn(e)){e.preventDefault();if(SV.mode==='watch')return;if($('btRes').classList.contains('on'))return;padDown();return}
  if(G.ph==='run'){e.preventDefault();stopPlayer()}}
function ku(e){if(!ROOT||!ROOT.classList.contains('on'))return;e.stopPropagation();if(isBtn(e)){e.preventDefault();padUp()}}

/* ---------------------------------------------------------------- open / close / back */
function open(){
  build();if(!WK&&!WKOK&&!open.w){open.w=1;initWorker()}
  ROOT.classList.add('on');startLoop();
  /* the timer screen's animated background is hidden behind AI Battle: stop it so the cubes get all the power (this was the lag when a race started) */
  try{if(window.cubeSetPaused)window.cubeSetPaused(true);if(window.xbgPause)window.xbgPause(true)}catch(e){}
  setTimeout(function(){ME.resize();AI.resize();ME.dirty=AI.dirty=true;redrawTm()},20);
  if(!G.scr.length||G.ph==='busy'&&!G.animDone)newScramble();
  else{refresh()}
  try{document.documentElement.classList.add('btopen')}catch(e){}}
function close(){
  if(!ROOT)return;
  G.reqId++;G.fromDev=false;G.holding=false;G.armed=false;G.inspOn=false;G.W.playing=false;AI.clock=null;ME.clock=null;
  $('btRes').classList.remove('on');$('btRes').innerHTML='';stopConfetti();histClose();
  ROOT.classList.remove('on');stopLoop();G.ph='busy';G.scr=[];
  try{if(!document.documentElement.classList.contains('cam')&&window.cubeSetPaused)window.cubeSetPaused(false);if(window.xbgPause)window.xbgPause(document.hidden)}catch(e){}
  try{document.documentElement.classList.remove('btopen')}catch(e){}}
function back(){
  if(!ROOT||!ROOT.classList.contains('on'))return false;
  if($('btHist')&&$('btHist').classList.contains('on')){histClose();return true}
  if($('btRes').classList.contains('on')){nextSolve();return true}
  if(G.ph==='run'||G.ph==='wait'||G.ph==='hold'||G.ph==='insp'){abortRace();toast('Race cancelled');return true}
  close();return true}

/* ---------------------------------------------------------------- external timers (Stackmat cable / GAN Bluetooth)
   The app sends window.tcaDev(event, ms): hold, ready, cancel, run, stop, reset, link, lvl, err.
   While AI BATTLE is open those events drive the battle race instead of the normal timer. */
var DEVLINK=0;
function devOn(){try{var d=window.TCA&&TCA.ST&&TCA.ST.dev;return d==='stack'||d==='gan'}catch(e){return false}}
function devName(){try{return TCA.ST.dev==='gan'?'GAN TIMER':'STACKMAT'}catch(e){return'TIMER'}}
function devBattle(ev,ms){
  if(SV.mode==='watch'||$('btRes').classList.contains('on'))return;var ph=G.ph;
  if(ev==='hold'){if((ph==='ready'&&!SV.insp)||ph==='insp'){padDown();G.fromDev=true}}
  else if(ev==='ready'){if(ph==='hold'&&G.holding&&!G.armed){G.fromDev=true;G.armed=true;vib(15);setTm('btTmMe','0.00','armed');refresh()}}
  else if(ev==='cancel'||ev==='reset'){
    if(ph==='hold'){G.holding=false;G.armed=false;G.fromDev=false;setPh(G.inspOn?'insp':'ready');setTm('btTmMe','0.00',G.inspOn?'insp':'dim')}
    else if(ph==='run'&&ev==='reset'){abortRace();toast('Timer was reset: race cancelled')}}
  else if(ev==='run'){if(ph==='hold'||ph==='ready'||ph==='insp')startRace(ms)}
  else if(ev==='stop'){if(ph==='run')stopPlayer(ms)}}
var oldDev=window.tcaDev;
window.tcaDev=function(ev,ms){
  if(ev==='link'){DEVLINK=ms?1:0;if(ROOT&&ROOT.classList.contains('on')&&G.ph==='ready')refresh()}
  var open_=!!ROOT&&ROOT.classList.contains('on');
  if(!open_||ev==='lvl'||ev==='link'||ev==='err'){if(oldDev)return oldDev(ev,ms);return}
  devBattle(ev,ms)};
window.TCA_BATTLE={open:open,close:close,back:back,isOpen:function(){return!!ROOT&&ROOT.classList.contains('on')},engine:E};
var oldBack=window.tcaBack;
window.tcaBack=function(){if(window.TCA_BATTLE.isOpen()){back();return'y'}return oldBack?oldBack():'n'};

})();
