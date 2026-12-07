/* TCA TIMER - EXTRAS v2.15: construction site, anime 3D backgrounds, own video / picture / zip backgrounds, chill music + own music,
   badges + membership tiers, admin cheats + gifts, full export / import. Loaded after shop.js. */
(function(){'use strict';
var TCA=window.TCA;if(!TCA)return;
var h=TCA.h,ST=TCA.ST,PROF=TCA.PROF,DB=TCA.DB;
function el(tag,cls,html){var d=document.createElement(tag);if(cls)d.className=cls;if(html!=null)d.innerHTML=html;return d}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function mb(n){return n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function say(t){try{TCA.toast(t)}catch(e){}}
function shopS(){var S=DB.shop;if(!S||typeof S!=='object'||Array.isArray(S))S=DB.shop={};if(!S.unlocked)S.unlocked={};if(!S.eq)S.eq={};if(!S.notified)S.notified={};return S}

/* ====================================================================== CSS */
var CSS='\
#xbg{position:fixed;left:0;top:0;width:100%;height:100%;z-index:0;display:none;background:#030818;overflow:hidden}\
html.xbgOn #xbg{display:block}\
html.xbgOn #bg,html.xbgOn #bgimg{display:none!important}\
html.cam #xbg{display:none!important}\
#xbg canvas,#xbg video,#xbg .xI{position:absolute;left:0;top:0;width:100%;height:100%;display:none}\
#xbg.xsc canvas{display:block}#xbg.vid video{display:block;object-fit:cover}#xbg.img .xI{display:block;background:center/cover no-repeat}\
html.xbgOn #shade{background:rgba(3,8,24,var(--xdim,.2))}\
.xSc{display:grid;grid-template-columns:1fr 1fr;gap:.45rem;margin:.4rem 0}\
.xScC{position:relative;border:1px solid var(--ln,#24407e);border-radius:.7rem;overflow:hidden;background:#050a20;cursor:pointer;padding:0}\
.xScC.on{border-color:var(--a,#ffc233);box-shadow:0 0 .8rem rgba(255,194,51,.45)}\
.xScC canvas{display:block;width:100%;height:auto;aspect-ratio:16/9}\
.xScC b{display:block;font-size:.62rem;letter-spacing:.1em;padding:.28rem .3rem;color:#fff;text-align:center}\
.xMed{display:flex;gap:.5rem;align-items:center;margin:.3rem 0;padding:.4rem;border:1px solid var(--ln,#24407e);border-radius:.6rem;background:var(--pan,#0a1430)}\
.xMed.on{border-color:var(--a,#ffc233)}\
.xMed .xTh{width:3.6rem;height:2.2rem;flex:none;border-radius:.35rem;background:#000 center/cover no-repeat;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:1.1rem}\
.xMed .xTh video{width:100%;height:100%;object-fit:cover}\
.xMed .xTx{flex:1;min-width:0;font-size:.68rem;line-height:1.3}\
.xMed .xTx b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.74rem}\
.xMed .xTx small{color:var(--mu,#8d9cc6)}\
.xMed .chip{font-size:.62rem;padding:.25rem .5rem}\
#xmp{position:fixed;left:.5rem;bottom:4.6rem;z-index:15;display:none;align-items:center;gap:.2rem;padding:.22rem .3rem;border-radius:2rem;background:rgba(6,14,38,.82);border:1px solid rgba(255,194,51,.5);backdrop-filter:blur(6px);max-width:80vw}\
#xmp.on{display:flex}\
#xmp button{border:0;background:none;color:#fff;font-size:.95rem;width:1.8rem;height:1.8rem;border-radius:50%;padding:0;cursor:pointer}\
#xmp button.pp{background:rgba(255,194,51,.22)}\
#xmp span{font-size:.58rem;letter-spacing:.06em;color:#cfe0ff;max-width:7rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 .3rem}\
#xmp.min span,#xmp.min .nx,#xmp.min .pv{display:none}\
.xEq{display:inline-block;width:.9rem;height:.8rem;margin-right:.15rem;vertical-align:middle}\
.xEq i{display:inline-block;width:.2rem;margin-right:.08rem;background:#ffc233;border-radius:.1rem;animation:xEq .8s ease-in-out infinite alternate}\
.xEq i:nth-child(2){animation-delay:.25s}.xEq i:nth-child(3){animation-delay:.5s}\
@keyframes xEq{from{height:.15rem}to{height:.8rem}}\
html.shSaver .xEq i{animation:none;height:.5rem}\
';
var stEl=document.createElement('style');stEl.id='xCss1';stEl.textContent=CSS;document.head.appendChild(stEl);

/* ====================================================================== media store (IndexedDB): pictures, videos, music. Works offline. */
var IDBP=null;
function idb(){return IDBP||(IDBP=new Promise(function(res,rej){
  if(!window.indexedDB){rej(new Error('no indexedDB'));return}
  var r=indexedDB.open('tca_extras',1);
  r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains('media'))r.result.createObjectStore('media',{keyPath:'id'})};
  r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}}))}
function tx(mode,fn){return idb().then(function(db){return new Promise(function(res,rej){
  var t=db.transaction('media',mode),rq=fn(t.objectStore('media'));
  t.oncomplete=function(){res(rq?rq.result:undefined)};t.onerror=t.onabort=function(){rej(t.error||new Error('storage error'))}})})}
var MEDIA=[],mediaLoaded=false,URLS={};
var M={
  put:function(rec){return tx('readwrite',function(s){return s.put(rec)})},
  del:function(id){return tx('readwrite',function(s){return s.delete(id)})},
  clear:function(){return tx('readwrite',function(s){return s.clear()})},
  all:function(){return tx('readonly',function(s){return s.getAll()})}};
function loadMedia(){return M.all().then(function(a){MEDIA=(a||[]).sort(function(x,y){return x.at-y.at});mediaLoaded=true;return MEDIA}).catch(function(){mediaLoaded=true;return MEDIA})}
function mediaById(id){for(var i=0;i<MEDIA.length;i++)if(MEDIA[i].id===id)return MEDIA[i];return null}
function mediaUrl(rec){if(!rec)return '';if(!URLS[rec.id])URLS[rec.id]=URL.createObjectURL(rec.blob);return URLS[rec.id]}
function mediaFree(id){if(URLS[id]){try{URL.revokeObjectURL(URLS[id])}catch(e){}delete URLS[id]}}
var EXT={mp4:'video',webm:'video',mov:'video',m4v:'video',ogv:'video',jpg:'image',jpeg:'image',png:'image',gif:'image',webp:'image',avif:'image',bmp:'image',
  mp3:'audio',m4a:'audio',aac:'audio',ogg:'audio',oga:'audio',wav:'audio',flac:'audio',opus:'audio',weba:'audio'};
var MIME={mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',m4v:'video/mp4',ogv:'video/ogg',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',avif:'image/avif',bmp:'image/bmp',
  mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',oga:'audio/ogg',wav:'audio/wav',flac:'audio/flac',opus:'audio/ogg',weba:'audio/webm'};
function extOf(n){var m=/\.([A-Za-z0-9]+)$/.exec(String(n||''));return m?m[1].toLowerCase():''}
function kindOf(name,type){var k=EXT[extOf(name)];if(k)return k;type=String(type||'');if(/^video\//.test(type))return 'video';if(/^image\//.test(type))return 'image';if(/^audio\//.test(type))return 'audio';return ''}
function newId(){return 'm'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
var MAXTOTAL=700*1048576,MAXFILE=400*1048576;
function totalSize(){var n=0;MEDIA.forEach(function(r){n+=r.size||0});return n}

/* ---- zip reader: stored + deflate entries (uses the built in DecompressionStream) ---- */
function u16(d,o){return d[o]|d[o+1]<<8}
function u32(d,o){return(d[o]|d[o+1]<<8|d[o+2]<<16|d[o+3]<<24)>>>0}
function zipList(buf){
  var e=-1,i;for(i=buf.length-22;i>=Math.max(0,buf.length-65600);i--){if(u32(buf,i)===0x06054b50){e=i;break}}
  if(e<0)throw new Error('That is not a zip file');
  var n=u16(buf,e+10),p=u32(buf,e+16),out=[],dec=new TextDecoder('utf-8'),k;
  for(k=0;k<n;k++){
    if(u32(buf,p)!==0x02014b50)break;
    var flags=u16(buf,p+8),method=u16(buf,p+10),csz=u32(buf,p+20),usz=u32(buf,p+24),nl=u16(buf,p+28),xl=u16(buf,p+30),cl=u16(buf,p+32),lo=u32(buf,p+42),name=dec.decode(buf.subarray(p+46,p+46+nl));
    p+=46+nl+xl+cl;
    if(/\/$/.test(name)||/^__MACOSX\//.test(name)||/(^|\/)\./.test(name))continue;
    out.push({name:name,method:method,csz:csz,usz:usz,lo:lo,enc:!!(flags&1)})}
  return out}
function zipData(buf,en){
  if(en.enc)return Promise.reject(new Error('A password zip cannot be opened'));
  var lo=en.lo,start=lo+30+u16(buf,lo+26)+u16(buf,lo+28),data=buf.subarray(start,start+en.csz);
  if(en.method===0)return Promise.resolve(data);
  if(en.method!==8)return Promise.reject(new Error('This zip uses a method that is not supported'));
  if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('Zip needs a newer browser: unzip it on your phone and add the files'));
  var ds=new DecompressionStream('deflate-raw');
  return new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer().then(function(ab){return new Uint8Array(ab)})}

/* add picked files (also opens zip files and keeps the pictures, videos and music inside) */
function addFiles(files,want,progress,asAudio){   /* asAudio: v2.18, an MP4 / M4V / WEBM / MOV video is kept as a SONG (its sound plays as music) */
  var list=Array.prototype.slice.call(files||[]),added=[],skipped=0,errs=[];
  function say2(t){if(progress)progress(t)}
  function store(name,type,blob,kind){
    if(want&&want.indexOf(kind)<0){skipped++;return Promise.resolve()}
    if(blob.size>MAXFILE){errs.push(name+' is too big (max '+mb(MAXFILE)+')');return Promise.resolve()}
    if(totalSize()+blob.size>MAXTOTAL){errs.push('Storage full ('+mb(MAXTOTAL)+'). Delete something first.');return Promise.resolve()}
    var rec={id:newId(),name:String(name).replace(/^.*[\\/]/,'').slice(0,80),kind:kind,type:type||MIME[extOf(name)]||'',size:blob.size,at:Date.now()+added.length,blob:blob};
    return M.put(rec).then(function(){MEDIA.push(rec);added.push(rec)}).catch(function(e){errs.push(name+': could not save ('+(e&&e.name||'error')+')')})}
  function one(f){
    var k=kindOf(f.name,f.type);if(asAudio&&k==='video')k='audio';
    if(k)return store(f.name,f.type,f,k);
    if(extOf(f.name)==='zip'||/zip/.test(f.type||'')){
      if(f.size>MAXFILE){errs.push(f.name+' is too big');return Promise.resolve()}
      say2('Opening '+f.name+'...');
      return f.arrayBuffer().then(function(ab){var buf=new Uint8Array(ab),ens=zipList(buf).filter(function(e){return kindOf(e.name)});
        if(!ens.length){errs.push(f.name+' has no picture, video or music inside');return}
        var chain=Promise.resolve();
        ens.forEach(function(en,i){chain=chain.then(function(){say2('Unzipping '+(i+1)+' / '+ens.length+'...');return zipData(buf,en).then(function(d){var kk=kindOf(en.name);if(asAudio&&kk==='video')kk='audio';return store(en.name,MIME[extOf(en.name)],new Blob([d],{type:MIME[extOf(en.name)]||''}),kk)})})});
        return chain}).catch(function(e){errs.push(f.name+': '+(e&&e.message||'could not open'))})}
    skipped++;return Promise.resolve()}
  var chain=Promise.resolve();
  list.forEach(function(f){chain=chain.then(function(){return one(f)})});
  return chain.then(function(){return{added:added,skipped:skipped,errs:errs}})}

/* a hidden file picker (works in the browser and in the Android app) */
var picker=null;
function pickFiles(accept,multiple,cb){
  if(picker&&picker.parentNode)picker.parentNode.removeChild(picker);
  picker=document.createElement('input');picker.type='file';picker.accept=accept;picker.multiple=!!multiple;picker.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
  picker.onchange=function(){var f=picker.files;if(f&&f.length)cb(f);picker.value=''};
  document.body.appendChild(picker);picker.click()}

/* ====================================================================== anime 3D scenes (canvas, drawn on the phone, no files) */
function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function rg(c,x,y,r,rgb,a){if(!(r>0))return;var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function vg(c,w,hh,stops){var g=c.createLinearGradient(0,0,0,hh);stops.forEach(function(s){g.addColorStop(s[0],s[1])});c.fillStyle=g;c.fillRect(0,0,w,hh)}
function circ(c,x,y,r){if(!(r>0))return;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()}
function ridge(c,w,hh,base,amp,freq,ph,color,off){
  c.fillStyle=color;c.beginPath();c.moveTo(-2,hh+2);
  for(var x=-2;x<=w+8;x+=6){var u=(x+off)*freq+ph,v=Math.sin(u)*.55+Math.sin(u*2.31+ph*1.7)*.3+Math.sin(u*5.3+ph)*.15;c.lineTo(x,base-amp*(.5+.5*v))}
  c.lineTo(w+8,hh+2);c.closePath();c.fill()}
function mist(c,w,hh,t,y,rgb,a,n,sp){
  for(var i=0;i<n;i++){var x=((i*(w+300)/n+t*sp*(1+i*.15))%(w+300))-150;c.save();c.translate(x,y+Math.sin(t*.3+i)*hh*.012);c.scale(1,.22);rg(c,0,0,w*.38,rgb,a);c.restore()}}
function stars(c,t,arr,w,hh,maxY,rgb){
  for(var i=0;i<arr.length;i++){var s=arr[i],a=(.35+.65*Math.abs(Math.sin(t*1.1+s.p)))*(1-s.y/maxY*.8);c.fillStyle='rgba('+(rgb||'255,255,255')+','+clamp(a,0,1).toFixed(2)+')';c.fillRect(s.x*w,s.y*hh,s.s,s.s)}}
function mkStars(n,seed,maxY){var r=rng(seed),a=[];for(var i=0;i<n;i++)a.push({x:r(),y:r()*maxY,s:r()*1.5+.6,p:r()*6.28});return a}
function cloud(c,x,y,sz,top,bot){
  var P=[[0,0,1],[.9,.15,.8],[-.9,.18,.75],[1.7,.3,.55],[-1.7,.32,.5],[.3,-.35,.7],[-.4,-.2,.6]];
  c.fillStyle=bot;P.forEach(function(p){circ(c,x+p[0]*sz,y+p[1]*sz+sz*.08,p[2]*sz*.62)});
  c.fillStyle=top;P.forEach(function(p){circ(c,x+p[0]*sz,y+p[1]*sz-sz*.04,p[2]*sz*.58)})}
function petalDraw(c,x,y,r,size,rgb,a){c.save();c.translate(x,y);c.rotate(r);c.scale(1,.55);c.fillStyle='rgba('+rgb+','+a+')';c.beginPath();c.arc(0,0,size,0,6.2832);c.fill();c.restore()}

/* 1. SAKURA NIGHT */
function makeSakura(){var star,pet,tree;
  function np(w,hh,any){return{x:Math.random()*w*1.2-w*.1,y:any?Math.random()*hh:-10,z:.35+Math.random()*.65,r:Math.random()*6.28,vr:(Math.random()-.5)*2.4,sw:Math.random()*6.28,sp:22+Math.random()*34}}
  return{id:'sakura',name:'SAKURA NIGHT',
  init:function(w,hh){star=mkStars(90,7,.5);pet=[];var n=w*hh>350000?100:60;for(var i=0;i<n;i++)pet.push(np(w,hh,true));
    var r=rng(11);tree=[];for(i=0;i<26;i++)tree.push({u:r(),o:(r()-.5)*.05,s:.5+r()*.8,a:r()*6.28})},
  draw:function(c,t,dt,w,hh){
    var m=Math.min(w,hh),cam=Math.sin(t*.15)*w*.012;
    vg(c,w,hh,[[0,'#0a0f35'],[.42,'#3a1f66'],[.72,'#b03f7a'],[1,'#ff9f8a']]);
    stars(c,t,star,w,hh,hh*.5);
    var mx=w*.72+cam*.2,my=hh*.22,mr=m*.1;rg(c,mx,my,mr*4.5,'255,200,230',.32);c.fillStyle='#ffe9f3';circ(c,mx,my,mr);c.fillStyle='rgba(230,170,205,.35)';circ(c,mx-mr*.3,my-mr*.2,mr*.28);circ(c,mx+mr*.35,my+mr*.3,mr*.18);
    ridge(c,w,hh,hh*.6,hh*.14,.005,1.2,'#3b1f66',cam*.5);
    mist(c,w,hh,t,hh*.6,'255,170,215',.16,4,6);
    ridge(c,w,hh,hh*.7,hh*.12,.007,3.1,'#2a1253',cam*1);
    var gx=w*.24+cam,gy=hh*.7,gh=hh*.17,gw=gh*1.15,pw=gw*.1;c.fillStyle='#4a0f35';
    c.fillRect(gx-gw/2,gy-gh,pw,gh);c.fillRect(gx+gw/2-pw,gy-gh,pw,gh);c.fillRect(gx-gw*.62,gy-gh-gh*.02,gw*1.24,pw*.95);c.fillRect(gx-gw*.5,gy-gh*.78,gw,pw*.6);
    rg(c,gx-gw*.8,gy-gh*.1,m*.05,'255,160,80',.5+.2*Math.sin(t*3));rg(c,gx+gw*.8,gy-gh*.1,m*.05,'255,160,80',.5+.2*Math.sin(t*3+1.7));
    ridge(c,w,hh,hh*.84,hh*.12,.009,5.4,'#1b0b3a',cam*2);
    mist(c,w,hh,t,hh*.82,'255,190,225',.14,4,10);
    ridge(c,w,hh,hh*1.02,hh*.1,.012,8.8,'#0e0524',cam*3);
    /* cherry branch (top left) */
    c.save();c.translate(cam*4,0);c.rotate(Math.sin(t*.45)*.012);
    c.strokeStyle='#1a0a26';c.lineCap='round';c.lineWidth=m*.028;c.beginPath();c.moveTo(-10,hh*.14);c.quadraticCurveTo(w*.18,hh*.1,w*.38,hh*.2);c.stroke();
    c.lineWidth=m*.014;c.beginPath();c.moveTo(w*.16,hh*.11);c.quadraticCurveTo(w*.2,hh*.22,w*.14,hh*.32);c.stroke();
    tree.forEach(function(b){var px=-10+b.u*w*.4,py=hh*.14+Math.sin(b.u*3)*hh*.05+b.o*hh;rg(c,px,py,m*.07*b.s,'255,150,200',.5);c.fillStyle='rgba(255,196,224,.85)';circ(c,px,py,m*.016*b.s);circ(c,px+m*.02*b.s,py+m*.012*b.s,m*.012*b.s)});
    c.restore();
    for(var i=0;i<pet.length;i++){var p=pet[i];p.x+=(10+Math.sin(t*.7+p.sw)*18)*dt*p.z;p.y+=p.sp*dt*p.z;p.r+=p.vr*dt;
      if(p.y>hh+10||p.x>w*1.15){p.x=Math.random()*w*1.1-w*.2;p.y=-10}
      petalDraw(c,p.x+cam*p.z*6,p.y,p.r,m*.011*p.z+1.5,'255,'+Math.round(170+60*p.z)+',215',(.45+.5*p.z).toFixed(2))}}}}

/* 2. NEON TOKYO RAIN */
function makeNeon(){var L,rain,cars,signs,star;
  function city(r,w,hh,base,wmin,wmax,hmin,hmax,wins){var a=[],x=-20;while(x<w+40){var bw=wmin+r()*(wmax-wmin),bh=hmin+r()*(hmax-hmin),b={x:x,w:bw,h:bh,win:[],ant:r()<.25};
      if(wins){var cols=Math.max(1,Math.floor(bw/9)),rows=Math.floor(bh/12);for(var i=0;i<cols;i++)for(var j=0;j<rows;j++)if(r()<.38)b.win.push({x:x+4+i*9,y:base-bh+6+j*12,k:Math.floor(r()*3),f:Math.floor(r()*23)})}
      a.push(b);x+=bw+r()*6}return a}
  return{id:'neon',name:'NEON TOKYO',
  init:function(w,hh){var r=rng(23),m=Math.min(w,hh);star=mkStars(40,3,.35);
    L=[{k:'#1a1650',base:hh*.74,a:city(r,w,hh,hh*.74,28,60,hh*.12,hh*.3,false)},{k:'#150f3d',base:hh*.82,a:city(r,w,hh,hh*.82,34,74,hh*.16,hh*.42,true)},{k:'#0b0724',base:hh*.9,a:city(r,w,hh,hh*.9,44,92,hh*.22,hh*.58,true)}];
    rain=[];for(var i=0;i<130;i++)rain.push({x:r()*w*1.2,y:r()*hh,l:m*.025+r()*m*.04,v:hh*(.9+r()*.8)});
    cars=[];for(i=0;i<5;i++)cars.push({y:hh*(.18+r()*.4),x:r()*w,v:(r()<.5?-1:1)*w*(.08+r()*.14),z:.5+r()});
    signs=[{t:'ラーメン',x:.12,y:.42,c:'255,45,210'},{t:'TCA',x:.84,y:.36,c:'0,229,255'},{t:'サイバー',x:.46,y:.5,c:'255,210,70'},{t:'CUBE',x:.66,y:.55,c:'255,80,120'}]},
  draw:function(c,t,dt,w,hh){
    var m=Math.min(w,hh),cam=Math.sin(t*.17)*w*.012;
    vg(c,w,hh,[[0,'#07061f'],[.5,'#231059'],[.8,'#7a1f7c'],[1,'#ff4aa0']]);stars(c,t,star,w,hh,hh*.35);
    rg(c,w*.5,hh*.78,w*.6,'255,60,170',.22);
    for(var li=0;li<L.length;li++){var ly=L[li],o=cam*(li+1)*.8;c.fillStyle=ly.k;
      for(var i=0;i<ly.a.length;i++){var b=ly.a[i];c.fillRect(b.x+o,ly.base-b.h,b.w,b.h+hh);if(b.ant){c.fillRect(b.x+o+b.w*.5-1,ly.base-b.h-m*.04,2,m*.04);if(Math.floor(t*1.5+i)%2===0){c.fillStyle='#ff3355';c.fillRect(b.x+o+b.w*.5-2,ly.base-b.h-m*.045,4,4);c.fillStyle=ly.k}}}
      if(li>0){var cl=['255,214,120','120,230,255','255,120,200'];
        for(var q=0;q<3;q++){c.fillStyle='rgba('+cl[q]+',.8)';c.beginPath();for(i=0;i<ly.a.length;i++){var bb=ly.a[i];for(var j=0;j<bb.win.length;j++){var wn=bb.win[j];if(wn.k!==q)continue;if((wn.f+Math.floor(t*.6))%19===0)continue;c.rect(wn.x+o,wn.y,4,6)}}c.fill()}}}
    for(i=0;i<cars.length;i++){var cr=cars[i];cr.x+=cr.v*dt;if(cr.x<-60)cr.x=w+60;if(cr.x>w+60)cr.x=-60;var sg=cr.v>0?1:-1;
      rg(c,cr.x,cr.y,m*.03*cr.z,sg>0?'255,60,60':'255,255,255',.9);rg(c,cr.x-sg*m*.02,cr.y,m*.018*cr.z,sg>0?'255,60,60':'255,255,255',.6)}
    for(i=0;i<signs.length;i++){var sn=signs[i],fl=(Math.sin(t*(2+i)+i*3)>-.85)?1:.35,fs=Math.round(m*.05),sx=sn.x*w+cam*4,sy=sn.y*hh;
      c.save();c.font='900 '+fs+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba('+sn.c+',1)';c.shadowBlur=fs*.7;c.fillStyle='rgba('+sn.c+','+fl+')';
      for(var k=0;k<sn.t.length;k++)c.fillText(sn.t.charAt(k),sx,sy+k*fs*1.05);c.restore()}
    var gy=hh*.9;vg2(c,w,hh,gy);
    c.lineWidth=1;c.strokeStyle='rgba(180,205,255,.32)';c.beginPath();
    for(i=0;i<rain.length;i++){var d=rain[i];d.y+=d.v*dt;d.x-=d.v*.12*dt;if(d.y>hh){d.y=-d.l;d.x=Math.random()*w*1.2}c.moveTo(d.x,d.y);c.lineTo(d.x-d.l*.12,d.y+d.l)}c.stroke();
    for(i=0;i<6;i++){var px=((i*w/5+t*14*(i%2?1:-1))%w+w)%w;c.fillStyle='rgba(255,120,220,'+(.05+.04*Math.sin(t*2+i)).toFixed(3)+')';c.fillRect(px,gy+hh*.01*i,m*.15,2)}}}}
function vg2(c,w,hh,gy){var g=c.createLinearGradient(0,gy,0,hh);g.addColorStop(0,'rgba(255,70,170,.35)');g.addColorStop(1,'rgba(10,6,30,.92)');c.fillStyle=g;c.fillRect(0,gy,w,hh-gy)}

/* 3. SHINKAI COMET SKY */
function makeComet(){var star,cl,town;
  return{id:'comet',name:'COMET SKY',
  init:function(w,hh){star=mkStars(110,5,.55);var r=rng(31);cl=[];for(var i=0;i<9;i++)cl.push({x:r()*w*1.3,y:hh*(.16+r()*.5),s:Math.min(w,hh)*(.06+r()*.09),v:6+r()*14,z:r()});
    town=[];var x=0;while(x<w+20){var bw=8+r()*16;town.push({x:x,w:bw,h:hh*(.02+r()*.045),l:r()<.4?1:0,p:r()*6.28});x+=bw+2+r()*5}},
  draw:function(c,t,dt,w,hh){
    var m=Math.min(w,hh),cam=Math.sin(t*.12)*w*.01;
    vg(c,w,hh,[[0,'#081850'],[.35,'#4a3fc0'],[.62,'#d869a8'],[.82,'#ffa38a'],[1,'#ffd9a8']]);stars(c,t,star,w,hh,hh*.55);
    var u=(t*.11)%1.5,hx=w*(1.1-u*1.05),hy=-hh*.1+u*hh*.78,ang=Math.atan2(hh*.78,-w*1.05),tl=m*.7;
    if(u<1.2){c.save();c.translate(hx,hy);c.rotate(ang+3.1416);var g=c.createLinearGradient(0,0,tl,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,'rgba(150,230,255,.55)');g.addColorStop(1,'rgba(120,150,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,-m*.012);c.lineTo(tl,-m*.045);c.lineTo(tl,m*.045);c.lineTo(0,m*.012);c.closePath();c.fill();
      for(var f=0;f<3;f++){c.fillStyle='rgba(255,255,255,'+(.5-f*.12)+')';circ(c,tl*(.18+f*.12),(f-1)*m*.02,m*.004)}c.restore();
      rg(c,hx,hy,m*.16,'150,225,255',.5);c.fillStyle='#fff';circ(c,hx,hy,m*.012)}
    for(var i=0;i<cl.length;i++){var k=cl[i];k.x+=k.v*dt;if(k.x>w*1.2)k.x=-w*.2;cloud(c,k.x+cam*k.z*8,k.y,k.s*(.7+.6*k.z),'rgba(255,'+Math.round(200+40*k.z)+',230,.9)','rgba(170,110,200,.85)')}
    ridge(c,w,hh,hh*.8,hh*.1,.006,2,'#4a2a7a',cam*1.5);
    ridge(c,w,hh,hh*.92,hh*.09,.01,6,'#241046',cam*2.5);
    for(i=0;i<town.length;i++){var b=town[i];c.fillStyle='#14082c';c.fillRect(b.x+cam*3,hh*.93-b.h,b.w,b.h+hh*.08);if(b.l){c.fillStyle='rgba(255,214,130,'+(.55+.4*Math.sin(t*1.3+b.p)).toFixed(2)+')';c.fillRect(b.x+cam*3+2,hh*.93-b.h+3,3,3)}}
    mist(c,w,hh,t,hh*.9,'255,190,220',.12,3,7)}}}

/* 4. SPIRIT FOREST */
function makeForest(){var ff,lan,rays;
  function pines(c,w,hh,base,sz,seed,color,off,n){var r=rng(seed);c.fillStyle=color;for(var i=0;i<n;i++){var x=(i+r()*.7)*(w/n)+off,s=sz*(.7+r()*.6);c.beginPath();c.moveTo(x-s*.38,base);c.lineTo(x,base-s*.9);c.lineTo(x+s*.38,base);c.closePath();c.fill();c.beginPath();c.moveTo(x-s*.3,base-s*.35);c.lineTo(x,base-s*1.25);c.lineTo(x+s*.3,base-s*.35);c.closePath();c.fill();c.beginPath();c.moveTo(x-s*.22,base-s*.7);c.lineTo(x,base-s*1.55);c.lineTo(x+s*.22,base-s*.7);c.closePath();c.fill()}c.fillRect(0,base-2,w,hh)}
  return{id:'forest',name:'SPIRIT FOREST',
  init:function(w,hh){var r=rng(41);ff=[];for(var i=0;i<46;i++)ff.push({x:r()*w,y:hh*(.35+r()*.6),a:r()*6.28,v:8+r()*16,p:r()*6.28});lan=[];for(i=0;i<7;i++)lan.push({x:r()*w,y:hh*(.3+r()*.8),v:hh*(.02+r()*.025),p:r()*6.28,s:.7+r()*.6});rays=[.12,.3,.52,.7]},
  draw:function(c,t,dt,w,hh){
    var m=Math.min(w,hh),cam=Math.sin(t*.14)*w*.012;
    vg(c,w,hh,[[0,'#031018'],[.4,'#0a3340'],[.75,'#1d6b6a'],[1,'#a6e0c8']]);
    var sx=w*.5+cam*.3,sy=hh*.3,sr=m*.13;rg(c,sx,sy,sr*4.2,'170,255,230',.28+.06*Math.sin(t*.8));c.fillStyle='rgba(235,255,248,.95)';circ(c,sx,sy,sr);
    pines(c,w,hh,hh*.62,m*.22,5,'#0d4a52',cam*.6,10);mist(c,w,hh,t,hh*.6,'170,240,225',.2,4,6);
    var gx=w*.5+cam*.9,gy=hh*.7,gh=hh*.15,gw=gh*1.1,pw=gw*.09;c.fillStyle='#0a2f3a';c.fillRect(gx-gw/2,gy-gh,pw,gh);c.fillRect(gx+gw/2-pw,gy-gh,pw,gh);c.fillRect(gx-gw*.62,gy-gh-gh*.02,gw*1.24,pw*.9);c.fillRect(gx-gw*.5,gy-gh*.78,gw,pw*.6);
    pines(c,w,hh,hh*.74,m*.3,9,'#07303a',cam*1.4,9);mist(c,w,hh,t,hh*.76,'150,235,215',.17,4,9);
    pines(c,w,hh,hh*.9,m*.42,13,'#04202a',cam*2.4,7);
    pines(c,w,hh,hh*1.06,m*.6,17,'#02141c',cam*3.6,5);
    for(var i=0;i<rays.length;i++){var rx=w*rays[i]+Math.sin(t*.2+i)*w*.04,a=.05+.04*Math.sin(t*.5+i*2);var g=c.createLinearGradient(rx,0,rx+w*.12,hh*.9);g.addColorStop(0,'rgba(200,255,240,'+a.toFixed(3)+')');g.addColorStop(1,'rgba(200,255,240,0)');c.fillStyle=g;c.beginPath();c.moveTo(rx,0);c.lineTo(rx+w*.07,0);c.lineTo(rx+w*.26,hh*.9);c.lineTo(rx+w*.1,hh*.9);c.closePath();c.fill()}
    for(i=0;i<lan.length;i++){var l=lan[i];l.y-=l.v*dt;if(l.y<-30){l.y=hh+30;l.x=Math.random()*w}var lx=l.x+Math.sin(t*.6+l.p)*m*.03+cam*3,ls=m*.018*l.s;
      rg(c,lx,l.y,ls*5,'255,170,70',.4);c.fillStyle='rgba(255,196,110,.95)';c.beginPath();c.ellipse(lx,l.y,ls*.8,ls,0,0,6.2832);c.fill();c.fillStyle='rgba(120,50,10,.8)';c.fillRect(lx-ls*.5,l.y-ls*1.05,ls,ls*.2);c.fillRect(lx-ls*.5,l.y+ls*.85,ls,ls*.2)}
    for(i=0;i<ff.length;i++){var f=ff[i];f.a+=(Math.random()-.5)*2*dt;f.x+=Math.cos(f.a)*f.v*dt;f.y+=Math.sin(f.a)*f.v*dt*.6;if(f.x<0)f.x=w;if(f.x>w)f.x=0;if(f.y<hh*.3)f.y=hh*.95;if(f.y>hh)f.y=hh*.4;var al=.35+.65*Math.abs(Math.sin(t*1.6+f.p));rg(c,f.x,f.y,m*.016,'200,255,150',al.toFixed(2));c.fillStyle='rgba(255,255,220,'+al.toFixed(2)+')';c.fillRect(f.x-1,f.y-1,2,2)}}}}

/* 5. POWER-UP AURA (anime speed lines + a real 3D cube) */
var CV3=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
var CF3=[[0,1,2,3,'#ff7a1a'],[4,5,6,7,'#e8283a'],[0,1,5,4,'#f4f4f4'],[2,3,7,6,'#ffd500'],[0,3,7,4,'#1f6fff'],[1,2,6,5,'#1ed760']];
function cube3d(c,cx,cy,s,rx,ry,alpha){
  var sx=Math.sin(rx),cxr=Math.cos(rx),sy=Math.sin(ry),cy2=Math.cos(ry),P=[],i;
  for(i=0;i<8;i++){var v=CV3[i],x=v[0]*cy2+v[2]*sy,z=-v[0]*sy+v[2]*cy2,y=v[1]*cxr-z*sx,z2=v[1]*sx+z*cxr,f=3.2/(3.2+z2*.55);P.push([cx+x*s*f,cy+y*s*f,z2])}
  var F=CF3.map(function(f){return{f:f,z:(P[f[0]][2]+P[f[1]][2]+P[f[2]][2]+P[f[3]][2])/4}}).sort(function(a,b){return b.z-a.z});
  F.forEach(function(o){var f=o.f;c.globalAlpha=alpha;c.fillStyle=f[4];c.beginPath();c.moveTo(P[f[0]][0],P[f[0]][1]);c.lineTo(P[f[1]][0],P[f[1]][1]);c.lineTo(P[f[2]][0],P[f[2]][1]);c.lineTo(P[f[3]][0],P[f[3]][1]);c.closePath();c.fill();c.globalAlpha=Math.min(1,alpha+.2);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=Math.max(1,s*.05);c.stroke()});
  c.globalAlpha=1}
function makeAura(){var lines,parts;
  return{id:'aura',name:'POWER-UP AURA',
  init:function(w,hh){var r=rng(53);lines=[];for(var i=0;i<64;i++)lines.push({a:r()*6.2832,r0:.18+r()*.4,l:.25+r()*.5,p:r()*6.28,sp:.8+r()*1.6,wd:.006+r()*.018,al:.08+r()*.3});
    parts=[];for(i=0;i<60;i++)parts.push({x:r()*w,y:r()*hh,v:hh*(.08+r()*.22),s:2+r()*5,k:r()<.5?0:1,p:r()*6.28})},
  draw:function(c,t,dt,w,hh){
    var m=Math.min(w,hh),cx=w/2,cy=hh*.5,R=Math.sqrt(w*w+hh*hh)/2,hue=(t*14)%360;
    var g=c.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,'hsl('+Math.round(hue)+',85%,28%)');g.addColorStop(.55,'hsl('+Math.round((hue+50)%360)+',75%,12%)');g.addColorStop(1,'hsl('+Math.round((hue+90)%360)+',70%,4%)');c.fillStyle=g;c.fillRect(0,0,w,hh);
    c.save();c.translate(cx,cy);c.rotate(t*.04);
    for(var i=0;i<lines.length;i++){var L=lines[i],k=.5+.5*Math.sin(t*L.sp+L.p),a0=L.r0*R*(.8+.4*k),a1=a0+L.l*R*(.6+.6*k),ca=Math.cos(L.a),sa=Math.sin(L.a),wd=L.wd*R;
      c.fillStyle='rgba(255,255,255,'+(L.al*(.4+.6*k)).toFixed(3)+')';c.beginPath();c.moveTo(ca*a0,sa*a0);c.lineTo(ca*a1-sa*wd,sa*a1+ca*wd);c.lineTo(ca*a1+sa*wd,sa*a1-ca*wd);c.closePath();c.fill()}
    c.restore();
    for(i=0;i<3;i++){var q=((t*.45+i/3)%1),rr=q*R*.9;c.strokeStyle='rgba(130,230,255,'+(.5*(1-q)).toFixed(3)+')';c.lineWidth=2+m*.01*(1-q);c.beginPath();c.arc(cx,cy,rr,0,6.2832);c.stroke()}
    rg(c,cx,cy,m*.5,'255,214,90',.35+.1*Math.sin(t*3));
    for(i=0;i<parts.length;i++){var p=parts[i];p.y-=p.v*dt;if(p.y<-10){p.y=hh+10;p.x=Math.random()*w}rg(c,p.x+Math.sin(t+p.p)*8,p.y,p.s*2.4,p.k?'255,214,90':'120,230,255',.7)}
    var s=m*.15;cube3d(c,cx,cy,s,t*.7+.5,t*.9,.78);
    for(i=0;i<3;i++){var an=t*.8+i*2.0944,ox=Math.cos(an)*m*.3,oy=Math.sin(an)*m*.12;cube3d(c,cx+ox,cy+oy,m*.045,t*1.3+i,t*1.7+i*2,.85)}}}}

/* 6. SUNSET TRAIN */
function makeTrain(){var cl,bird,star;
  return{id:'train',name:'SUNSET TRAIN',
  init:function(w,hh){var r=rng(67);cl=[];for(var i=0;i<7;i++)cl.push({x:r()*w*1.3,y:hh*(.1+r()*.32),s:Math.min(w,hh)*(.05+r()*.07),v:5+r()*10,z:r()});bird=[];for(i=0;i<6;i++)bird.push({x:r()*w,y:hh*(.12+r()*.25),v:20+r()*22,p:r()*6.28})},
  draw:function(c,t,dt,w,hh){
    var m=Math.min(w,hh);
    vg(c,w,hh,[[0,'#4b3fb8'],[.3,'#c85aa0'],[.52,'#ff9a76'],[.7,'#ffd27d'],[1,'#ffe9b0']]);
    var sx=w*.66,sy=hh*.56,sr=m*.13;rg(c,sx,sy,sr*5,'255,230,170',.45);c.fillStyle='#fff6d8';circ(c,sx,sy,sr);
    for(var i=0;i<cl.length;i++){var k=cl[i];k.x+=k.v*dt;if(k.x>w*1.2)k.x=-w*.2;cloud(c,k.x,k.y,k.s*(.7+.6*k.z),'rgba(255,'+Math.round(200+40*k.z)+',200,.92)','rgba(214,110,160,.9)')}
    for(i=0;i<bird.length;i++){var b=bird[i];b.x+=b.v*dt;if(b.x>w+20)b.x=-20;var fl=Math.sin(t*6+b.p)*m*.008;c.strokeStyle='rgba(60,25,70,.8)';c.lineWidth=1.5;c.beginPath();c.moveTo(b.x-m*.012,b.y+fl);c.lineTo(b.x,b.y);c.lineTo(b.x+m*.012,b.y+fl);c.stroke()}
    ridge(c,w,hh,hh*.66,hh*.12,.006,1.1,'#7a4a9c',t*5);
    ridge(c,w,hh,hh*.74,hh*.1,.008,3.7,'#4f2f7a',t*9);
    var gy=hh*.8;ridge(c,w,hh,gy,hh*.06,.01,6.1,'#2f2060',t*16);
    /* poles + wires */
    var sp=w*.22,off=(t*w*.12)%sp,pts=[];c.fillStyle='#1a1033';
    for(i=-1;i<6;i++){var px=i*sp-off+sp,top=hh*.62;pts.push([px,top+m*.012]);c.fillRect(px-2,top,4,gy-top+hh*.02);c.fillRect(px-m*.03,top+m*.01,m*.06,3);c.fillRect(px-m*.022,top+m*.04,m*.044,3)}
    c.strokeStyle='rgba(26,16,51,.9)';c.lineWidth=1.2;for(i=0;i<pts.length-1;i++){c.beginPath();c.moveTo(pts[i][0],pts[i][1]);c.quadraticCurveTo((pts[i][0]+pts[i+1][0])/2,pts[i][1]+m*.04,pts[i+1][0],pts[i+1][1]);c.stroke()}
    /* rails + train */
    var ry=hh*.86;c.fillStyle='#1b1138';c.fillRect(0,ry,w,hh);c.fillStyle='#43306f';c.fillRect(0,ry,w,3);
    var cyc=(t%18)/18,n=5,cw=m*.4,tl=n*cw,tx=w+tl*.1-cyc*(w+tl*1.3)*1.0-0;
    if(cyc<.86){var x0=w-(cyc/.86)*(w+tl+m*.2);
      for(i=0;i<n;i++){var xx=x0+i*cw,th=m*.13;c.fillStyle=i===0?'#2a1850':'#241446';c.fillRect(xx,ry-th,cw-4,th);c.fillStyle='#17093a';c.fillRect(xx,ry-th-3,cw-4,4);
        for(var wi=0;wi<5;wi++){c.fillStyle='rgba(255,217,138,'+(.75+.2*Math.sin(t*3+i+wi)).toFixed(2)+')';c.fillRect(xx+cw*.07+wi*cw*.17,ry-th*.78,cw*.11,th*.34)}
        c.fillStyle='#0d0622';circ(c,xx+cw*.2,ry,m*.012);circ(c,xx+cw*.78,ry,m*.012)}}
    c.fillStyle='#120a2c';for(i=0;i<w;i+=9){var gh=m*(.02+.012*Math.sin(i*.37)),sw=Math.sin(t*1.5+i*.12)*m*.004;c.beginPath();c.moveTo(i,hh);c.lineTo(i+sw,hh-gh-hh*.02);c.lineTo(i+6,hh);c.closePath();c.fill()}}}}

var SCENES=[makeSakura,makeNeon,makeComet,makeForest,makeAura,makeTrain];
function sceneList(){return SCENES.map(function(f){var s=f();return{id:s.id,name:s.name,make:f}})}
var SLIST=sceneList();
function sceneBy(id){for(var i=0;i<SLIST.length;i++)if(SLIST[i].id===id)return SLIST[i];return null}

/* ---- the background layer: a scene, a video or a picture, under the whole app ---- */
var XB=document.createElement('div');XB.id='xbg';
var XC=document.createElement('canvas'),XV=document.createElement('video'),XI=document.createElement('div');XI.className='xI';
XV.muted=true;XV.loop=true;XV.setAttribute('playsinline','');XV.setAttribute('muted','');XV.preload='auto';
XB.appendChild(XC);XB.appendChild(XV);XB.appendChild(XI);
(function(){var sh=document.getElementById('shade');if(sh&&sh.parentNode)sh.parentNode.insertBefore(XB,sh);else document.body.insertBefore(XB,document.body.firstChild)})();
var RUN={sc:null,raf:0,last:0,t:0,w:0,h:0,scale:1,slow:0,fr:0,id:''};
function xb(){if(!ST.xbg||typeof ST.xbg!=='object')ST.xbg={m:'off',s:'sakura',id:'',dim:.25,vs:false};return ST.xbg}
function sizeCanvas(){
  var W=XB.clientWidth||window.innerWidth||360,H=XB.clientHeight||window.innerHeight||640,dpr=Math.min(window.devicePixelRatio||1,2),sv=ST.motion==='saver';
  var sc=RUN.scale||(sv?.45:clamp(dpr*.55,.5,.9));RUN.scale=sc;
  var w=Math.max(120,Math.round(W*sc)),hh=Math.max(120,Math.round(H*sc));
  if(w!==RUN.w||hh!==RUN.h||!RUN.sc){RUN.w=w;RUN.h=hh;XC.width=w;XC.height=hh;if(RUN.sc)RUN.sc.init(w,hh)}}
function frame(ts){
  RUN.raf=0;if(!RUN.on)return;
  RUN.raf=requestAnimationFrame(frame);
  var sv=ST.motion==='saver',gap=sv?1000/15:1000/30;
  if(ts-RUN.last<gap)return;
  var dt=Math.min(.1,(ts-RUN.last)/1000);RUN.last=ts;RUN.t+=dt;
  var c=XC.getContext('2d'),t0=performance.now();
  try{RUN.sc.draw(c,RUN.t,dt,RUN.w,RUN.h)}catch(e){RUN.err=(RUN.err||0)+1;if(RUN.err>5){stopScene();return}}
  var ms=performance.now()-t0;RUN.fr++;RUN.slow=RUN.slow*.9+ms*.1;
  if(RUN.fr>45&&RUN.slow>22&&RUN.scale>.42){RUN.scale=Math.max(.4,RUN.scale*.75);RUN.fr=0;RUN.slow=0;RUN.w=0;sizeCanvas()}}
function stopScene(){RUN.on=false;if(RUN.raf){cancelAnimationFrame(RUN.raf);RUN.raf=0}}
function startScene(id){
  var s=sceneBy(id)||SLIST[0];
  if(RUN.id!==s.id||!RUN.sc){RUN.sc=s.make();RUN.id=s.id;RUN.w=0;RUN.err=0}
  sizeCanvas();RUN.on=true;RUN.last=0;if(!RUN.raf)RUN.raf=requestAnimationFrame(frame)}
/* a small still picture of a scene for the chooser */
function previewScene(cv,id){
  try{var s=sceneBy(id).make(),w=cv.width,hh=cv.height,c=cv.getContext('2d');s.init(w,hh);s.draw(c,2.5,.03,w,hh);s.draw(c,2.55,.05,w,hh)}catch(e){}}

var curMedia=null;
function applyBg(){
  var o=xb(),root=document.documentElement;
  stopScene();try{XV.pause()}catch(e){}
  XB.classList.remove('xsc','vid','img');
  var on=false;
  if(o.m==='scene'&&sceneBy(o.s)){on=true;XB.classList.add('xsc');root.classList.add('xbgOn');if(!document.hidden)startScene(o.s)}
  else if(o.m==='media'){
    var rec=mediaById(o.id);
    if(!rec&&!mediaLoaded){loadMedia().then(function(){applyBg()});return}
    if(rec&&rec.kind==='video'){on=true;XB.classList.add('vid');var u=mediaUrl(rec);if(XV.getAttribute('data-u')!==u){XV.setAttribute('data-u',u);XV.src=u}
      XV.muted=!o.vs;var pr=XV.play();if(pr&&pr.catch)pr.catch(function(){XV.muted=true;try{XV.play()}catch(e){}})}
    else if(rec&&rec.kind==='image'){on=true;XB.classList.add('img');XI.style.backgroundImage='url("'+mediaUrl(rec)+'")'}
    else{o.m='off';TCA.persist()}}
  root.classList.toggle('xbgOn',on);
  root.style.setProperty('--xdim',String(o.m==='scene'?Math.min(.35,(o.dim==null?.25:o.dim)):(o.dim==null?.25:o.dim)))}
function xbgPause(h){
  if(h){stopScene();try{XV.pause()}catch(e){}}
  else{var o=xb();if(o.m==='scene')startScene(o.s);else if(o.m==='media'&&XB.classList.contains('vid')){var pr=XV.play();if(pr&&pr.catch)pr.catch(function(){})}}}
window.xbgPause=xbgPause;
document.addEventListener('visibilitychange',function(){xbgPause(document.hidden)});
function reflow(){if(RUN.on){clearTimeout(RUN.rt);RUN.rt=setTimeout(function(){RUN.w=0;sizeCanvas()},150)}}
window.addEventListener('resize',reflow);
try{new ResizeObserver(reflow).observe(XB)}catch(e){}
function setBg(patch){var o=xb();Object.keys(patch).forEach(function(k){o[k]=patch[k]});TCA.persist();applyBg()}

/* ====================================================================== music: built in chill styles (made live on the phone) + your own songs */
var STYLES=[['lofi','CHILL LO-FI'],['ambient','MIDNIGHT AMBIENT'],['sakura','SAKURA CALM'],['drive','NIGHT DRIVE']];
function xm(){if(!ST.xmus||typeof ST.xmus!=='object')ST.xmus={on:false,src:'lofi',vol:.5,shuf:false,duck:true,mini:true,tid:''};return ST.xmus}
var MU={ac:null,master:null,echo:null,noise:null,timer:0,next:0,step:0,style:'',audio:null,list:[],idx:0,playing:false,loops:[],duck:false,mid:''};
function mf(n){return 440*Math.pow(2,(n-69)/12)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function actx(){
  if(MU.ac)return MU.ac;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  var a=MU.ac=new C(),m=a.createGain();m.gain.value=0;
  var lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;
  var cp=a.createDynamicsCompressor();cp.threshold.value=-20;cp.ratio.value=5;var post=a.createGain();post.gain.value=3.4;m.connect(lp);lp.connect(cp);cp.connect(post);post.connect(a.destination);
  var dl=a.createDelay(1.5);dl.delayTime.value=.36;var fb=a.createGain();fb.gain.value=.36;
  var df=a.createBiquadFilter();df.type='lowpass';df.frequency.value=2200;var ew=a.createGain();ew.gain.value=.55;
  dl.connect(df);df.connect(fb);fb.connect(dl);df.connect(ew);ew.connect(m);
  MU.master=m;MU.echo=dl;
  var len=a.sampleRate*2,nb=a.createBuffer(1,len,a.sampleRate),d=nb.getChannelData(0);for(var i=0;i<len;i++)d[i]=Math.random()*2-1;MU.noise=nb;
  return a}
function envG(g,t,a,d,s,r,dur,peak){
  var sus=Math.max(.0001,peak*s);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(sus,t+a+d);
  g.gain.setValueAtTime(sus,t+Math.max(a+d,dur));g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a+d,dur)+r)}
function tone(type,freq,t,dur,peak,o){
  o=o||{};var a=MU.ac,os=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();
  os.type=type;os.frequency.setValueAtTime(freq,t);if(o.det)os.detune.value=o.det;
  f.type='lowpass';f.frequency.value=o.lp||2000;os.connect(f);f.connect(g);g.connect(MU.master);
  if(o.send){var sg=a.createGain();sg.gain.value=o.send;g.connect(sg);sg.connect(MU.echo)}
  var r=o.r||.3;envG(g,t,o.a||.01,o.d||.3,o.s==null?.3:o.s,r,dur,peak);os.start(t);os.stop(t+Math.max((o.a||.01)+(o.d||.3),dur)+r+.05)}
function nhit(t,dur,peak,ftype,freq,q){
  var a=MU.ac,s=a.createBufferSource();s.buffer=MU.noise;var f=a.createBiquadFilter();f.type=ftype;f.frequency.value=freq;if(q)f.Q.value=q;
  var g=a.createGain();s.connect(f);f.connect(g);g.connect(MU.master);g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.start(t,Math.random()*1.4);s.stop(t+dur+.03)}
function kick(t,p,lo){
  var a=MU.ac,os=a.createOscillator(),g=a.createGain();os.type='sine';os.frequency.setValueAtTime(lo?100:135,t);os.frequency.exponentialRampToValueAtTime(lo?38:44,t+.17);
  g.gain.setValueAtTime(p,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);os.connect(g);g.connect(MU.master);os.start(t);os.stop(t+.32)}
function loopNoise(ftype,freq,gain,lfoRate,lfoDepth){
  var a=MU.ac,s=a.createBufferSource();s.buffer=MU.noise;s.loop=true;var f=a.createBiquadFilter();f.type=ftype;f.frequency.value=freq;var g=a.createGain();g.gain.value=gain;
  s.connect(f);f.connect(g);g.connect(MU.master);var nodes=[s];
  if(lfoRate){var l=a.createOscillator(),lg=a.createGain();l.frequency.value=lfoRate;lg.gain.value=lfoDepth;l.connect(lg);lg.connect(g.gain);l.start();nodes.push(l)}
  s.start();MU.loops.push(nodes)}
function stopLoops(){MU.loops.forEach(function(n){n.forEach(function(x){try{x.stop()}catch(e){}})});MU.loops=[]}

var LOFI_CH=[[48,52,55,59,62],[45,48,52,55,59],[50,53,57,60,64],[43,47,53,57,64]],LOFI_BS=[48,45,50,43];
var LOFI_SC=[72,74,76,79,81,84,79,76];
var AMB_CH=[[45,52,57,60,64],[41,48,53,57,60],[43,50,55,59,62],[40,47,52,55,59]];
var SAK_SC=[62,64,66,69,71,74,76,78,81];
var DRV_CH=[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]],DRV_BS=[45,41,48,43];
var STY={
  lofi:{bpm:76,div:4,begin:function(){loopNoise('highpass',2800,.012,0,0)},
   step:function(s,t,sd){
    var bar=Math.floor(s/16)%4,i=s%16,sw=(i%4===2)?sd*.28:0,tt=t+sw,ch=LOFI_CH[bar];
    if(i===0||(i===10&&Math.random()<.55)){ch.forEach(function(n,k){tone('triangle',mf(n),tt+k*.012,i===0?2.2:.9,.05-.004*k,{a:.015,d:.6,s:.25,r:.6,lp:1900,send:.25});tone('sine',mf(n)*2,tt+k*.012,i===0?1.4:.6,.012,{a:.01,d:.4,s:.1,r:.4,lp:3000})})}
    if(i===0||i===8&&Math.random()<.6)tone('triangle',mf(LOFI_BS[bar]-12),tt,i===0?.9:.45,.17,{a:.01,d:.2,s:.5,r:.2,lp:420});
    if(i===14&&Math.random()<.35)tone('triangle',mf(LOFI_BS[bar]-5),tt,.25,.1,{a:.01,d:.15,s:.4,r:.1,lp:420});
    if(i===0||i===8||(i===6&&Math.random()<.3))kick(tt,.42);
    if(i===4||i===12){nhit(tt,.14,.16,'bandpass',1700,.7);tone('triangle',190,tt,.08,.08,{a:.002,d:.06,s:.1,r:.05,lp:1200})}
    if(i%2===0)nhit(tt,.035,i%4===0?.05:.03,'highpass',8500);
    if(i===14&&Math.random()<.2)nhit(tt,.12,.04,'highpass',7500);
    if((i===2||i===6||i===10||i===14)&&Math.random()<.5)tone('triangle',mf(pick(LOFI_SC)),tt,.55,.035,{a:.01,d:.3,s:.2,r:.4,lp:2600,send:.55});
    if(Math.random()<.05)nhit(tt+Math.random()*sd,.012,.05,'highpass',3000)}},
  ambient:{bpm:46,div:4,begin:function(){loopNoise('bandpass',500,.012,.07,.008)},
   step:function(s,t,sd){
    var bar=Math.floor(s/16)%4,i=s%16,ch=AMB_CH[bar];
    if(i===0){ch.forEach(function(n){tone('sawtooth',mf(n),t,6.5,.018,{a:2.2,d:1.5,s:.7,r:3,lp:700,det:-7});tone('sawtooth',mf(n),t,6.5,.018,{a:2.2,d:1.5,s:.7,r:3,lp:700,det:7})});tone('sine',mf(ch[0]-12),t,6.5,.09,{a:1.5,d:1,s:.8,r:3,lp:400})}
    if((i===3||i===7||i===11||i===13)&&Math.random()<.45)tone('sine',mf(pick([72,76,79,83,84,88])),t,2.4,.03,{a:.01,d:1.2,s:.1,r:1.6,lp:5000,send:.8})}},
  sakura:{bpm:64,div:2,begin:function(){loopNoise('bandpass',650,.014,.09,.01)},
   step:function(s,t,sd){
    var i=s%16;
    if(i===0){tone('sine',mf(38),t,4.5,.1,{a:.6,d:1,s:.6,r:2,lp:300});tone('sine',mf(45),t,4.5,.05,{a:.8,d:1,s:.6,r:2,lp:400})}
    if(Math.random()<.58){var n=pick(SAK_SC);tone('triangle',mf(n),t,.9,.07,{a:.004,d:.5,s:.05,r:.5,lp:3200,send:.6});if(Math.random()<.18)tone('sine',mf(n+12),t+.02,.5,.02,{a:.004,d:.3,s:.05,r:.3,lp:5000,send:.5})}
    if(i===8&&Math.random()<.35)kick(t,.2,true)}},
  drive:{bpm:92,div:4,begin:function(){},
   step:function(s,t,sd){
    var bar=Math.floor(s/16)%4,i=s%16,ch=DRV_CH[bar];
    if(i===0)ch.forEach(function(n,k){tone('triangle',mf(n-12),t,3.4,.03,{a:.4,d:.8,s:.7,r:1.2,lp:1200})});
    if(i%2===0)tone('sawtooth',mf(DRV_BS[bar]-12),t,sd*1.6,.09,{a:.005,d:.12,s:.4,r:.05,lp:520});
    tone('sawtooth',mf(ch[i%4]+12),t,sd*.9,.026,{a:.004,d:.1,s:.2,r:.05,lp:1900,send:.4});
    if(i%4===0)kick(t,.34);if(i%8===4)nhit(t,.12,.1,'bandpass',1900,.8);if(i%4===2)nhit(t,.03,.04,'highpass',9000)}}};
function synthTick(){
  var a=MU.ac,S=STY[MU.style];if(!a||!S)return;
  var sd=60/S.bpm/S.div;
  while(MU.next<a.currentTime+.25){try{S.step(MU.step,MU.next,sd)}catch(e){}MU.next+=sd;MU.step++}}
function masterVol(){var o=xm();return clamp(o.vol,0,1)*(MU.duck?.5:1)}
function synthPlay(id){
  var a=actx();if(!a)return false;if(!STY[id])id='lofi';
  if(a.state==='suspended')try{a.resume()}catch(e){}
  stopLoops();clearInterval(MU.timer);MU.style=id;MU.step=0;MU.next=a.currentTime+.12;
  try{STY[id].begin()}catch(e){}
  MU.master.gain.cancelScheduledValues(a.currentTime);MU.master.gain.setValueAtTime(MU.master.gain.value,a.currentTime);MU.master.gain.linearRampToValueAtTime(masterVol(),a.currentTime+1.2);
  MU.timer=setInterval(synthTick,50);MU.playing=true;return true}
function synthStop(){
  clearInterval(MU.timer);MU.timer=0;
  if(MU.ac&&MU.master){var a=MU.ac;try{MU.master.gain.cancelScheduledValues(a.currentTime);MU.master.gain.setValueAtTime(MU.master.gain.value,a.currentTime);MU.master.gain.linearRampToValueAtTime(0,a.currentTime+.5)}catch(e){}setTimeout(stopLoops,700)}}

/* your own songs */
function userTracks(){var o=xm(),all=MEDIA.filter(function(r){return r.kind==='audio'});return all}
function userPlay(first){
  var L=userTracks();if(!L.length)return false;
  var o=xm(),i=0;
  if(first&&o.tid){for(var k=0;k<L.length;k++)if(L[k].id===o.tid)i=k}
  else if(o.shuf)i=Math.floor(Math.random()*L.length);
  else i=first?(MU.idx||0):((MU.idx+1)%L.length);
  if(i>=L.length)i=0;MU.idx=i;playTrack(L[i]);return true}
function playTrack(rec){
  if(!MU.audio){MU.audio=new Audio();MU.audio.preload='auto';MU.audio.addEventListener('ended',function(){if(xm().on&&xm().src==='user')userNext(1)});MU.audio.addEventListener('error',function(){if(xm().on&&xm().src==='user')setTimeout(function(){userNext(1)},400)})}
  var A=MU.audio;A.src=mediaUrl(rec);A.volume=masterVol();MU.mid=rec.id;xm().tid=rec.id;
  var pr=A.play();if(pr&&pr.catch)pr.catch(function(){});MU.playing=true;miniUpdate();try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:rec.name.replace(/\.[^.]+$/,''),artist:'TCA TIMER'})}catch(e){}}
function userNext(d){
  var L=userTracks();if(!L.length)return;var o=xm();
  if(o.shuf&&L.length>1){var j;do{j=Math.floor(Math.random()*L.length)}while(j===MU.idx);MU.idx=j}
  else MU.idx=(MU.idx+d+L.length)%L.length;
  playTrack(L[MU.idx])}
function userStop(){if(MU.audio){try{MU.audio.pause()}catch(e){}}}

function musicOn(){
  var o=xm();o.on=true;TCA.persist();
  musicStopAll();
  if(o.src==='user'){if(!userPlay(true)){o.src='lofi';TCA.persist();synthPlay('lofi')}}
  else synthPlay(o.src);
  MU.playing=true;miniUpdate()}
function musicStopAll(){synthStop();userStop();MU.playing=false}
function musicOff(){var o=xm();o.on=false;TCA.persist();musicStopAll();miniUpdate()}
function musicToggle(){var o=xm();if(o.on&&MU.playing)musicPause();else if(o.on&&!MU.playing)musicResume();else musicOn()}
function musicPause(){
  if(xm().src==='user')userStop();else if(MU.ac){clearInterval(MU.timer);MU.timer=0;try{MU.master.gain.cancelScheduledValues(MU.ac.currentTime);MU.master.gain.linearRampToValueAtTime(0,MU.ac.currentTime+.3)}catch(e){}stopLoops()}
  MU.playing=false;miniUpdate()}
function musicResume(){
  var o=xm();if(o.src==='user'){if(MU.audio&&MU.audio.src){var p=MU.audio.play();if(p&&p.catch)p.catch(function(){});MU.playing=true}else userPlay(true)}else synthPlay(o.src);MU.playing=true;miniUpdate()}
function musicNext(d){var o=xm();if(!o.on){musicOn();return}if(o.src==='user')userNext(d||1);else{var k=0;STYLES.forEach(function(s,i){if(s[0]===o.src)k=i});o.src=STYLES[(k+(d||1)+STYLES.length)%STYLES.length][0];TCA.persist();synthPlay(o.src);miniUpdate()}}
function setVol(v){var o=xm();o.vol=clamp(v,0,1);TCA.persist();applyVol()}
function applyVol(){
  var a=MU.ac;if(a&&MU.master&&MU.playing&&xm().src!=='user'){try{MU.master.gain.cancelScheduledValues(a.currentTime);MU.master.gain.setTargetAtTime(masterVol(),a.currentTime,.15)}catch(e){}}
  if(MU.audio)MU.audio.volume=masterVol()}
function musicName(){var o=xm();if(o.src==='user'){var r=mediaById(MU.mid);return r?r.name.replace(/\.[^.]+$/,''):'MY MUSIC'}var s=STYLES.filter(function(x){return x[0]===o.src})[0];return s?s[1]:'CHILL'}

/* tiny player */
var MP=document.createElement('div');MP.id='xmp';
MP.innerHTML='<button class="pv" aria-label="previous">&#9198;</button><button class="pp" aria-label="play or pause">&#9208;</button><button class="nx" aria-label="next">&#9197;</button><span></span>';
MP.querySelector('.pv').onclick=function(){musicNext(-1)};MP.querySelector('.nx').onclick=function(){musicNext(1)};
MP.querySelector('.pp').onclick=function(){musicToggle()};
MP.querySelector('span').onclick=function(){MP.classList.toggle('min')};
function miniUpdate(){
  var o=xm();MP.classList.remove('on');
  MP.querySelector('.pp').innerHTML=MU.playing?'&#9208;':'&#9654;';
  MP.querySelector('span').innerHTML=(MU.playing?'<i class="xEq"><i></i><i></i><i></i></i>':'')+esc(musicName())}
var cssCam=document.createElement('style');cssCam.textContent='html.cam #xmp{display:none!important}';document.head.appendChild(cssCam);
/* lower the music while a solve runs */
try{new MutationObserver(function(){var d=document.documentElement.classList.contains('tmrun')&&xm().duck!==false;if(d!==MU.duck){MU.duck=d;applyVol()}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})}catch(e){}
document.addEventListener('visibilitychange',function(){
  if(document.hidden){if(MU.playing){MU.wasPlaying=true;musicPause()}}
  else if(MU.wasPlaying&&xm().on){MU.wasPlaying=false;musicResume()}});
/* browsers only start sound after a tap: start the music on the first one */
function armMusic(){
  var o=xm();if(!o.on)return;
  var go=function(){document.removeEventListener('pointerdown',go,true);document.removeEventListener('keydown',go,true);if(xm().on&&!MU.playing)loadMedia().then(function(){musicOn()})};
  document.addEventListener('pointerdown',go,true);document.addEventListener('keydown',go,true);miniUpdate()}

/* ====================================================================== SETTINGS > BACKGROUND (new sections) */
function gp(t){return h('div',{cls:'grp',text:t})}
function note(t){return h('div',{cls:'setNote',text:t})}
function swRow(label,sub,get,set){
  var sw=h('div',{cls:'sw'+(get()?' on':'')});
  return h('div',{cls:'opt',onclick:function(){var v=!get();set(v);sw.classList.toggle('on',v)}},[h('div',{cls:'sp'},[document.createTextNode(label),sub?h('small',{text:sub}):null]),sw])}
function segsRow(label,opts,get,set){
  var wrap=h('div',{cls:'f'},[h('label',{text:label})]),sg=h('div',{cls:'segs'}),bs=[];
  opts.forEach(function(o){var b=h('button',{cls:'chip'+(get()===o[0]?' on':''),text:o[1],onclick:function(){set(o[0]);bs.forEach(function(x,i){x.classList.toggle('on',opts[i][0]===get())})}});bs.push(b);sg.appendChild(b)});
  wrap.appendChild(sg);return wrap}
var curTab='background';
function rebuild(){try{TCA.settings(curTab)}catch(e){}}
function mediaRow(rec,usedBg,usedTrack){
  var th=el('div','xTh');
  if(rec.kind==='image')th.style.backgroundImage='url("'+mediaUrl(rec)+'")';
  else if(rec.kind==='video'){var v=document.createElement('video');v.muted=true;v.preload='metadata';v.setAttribute('playsinline','');v.src=mediaUrl(rec)+'#t=0.5';th.appendChild(v)}
  else th.textContent='\uD83C\uDFB5';
  var tx=el('div','xTx','<b>'+esc(rec.name)+'</b><small>'+(rec.kind==='audio'&&/^video\//.test(rec.type||'')?'MP4 SOUND':rec.kind.toUpperCase())+' \u00B7 '+mb(rec.size)+'</small>');
  var row=el('div','xMed'+((usedBg||usedTrack)?' on':''));row.appendChild(th);row.appendChild(tx);
  if(rec.kind==='audio'){
    row.appendChild(h('button',{cls:'chip'+(usedTrack?' on':' fill'),text:usedTrack?'PLAYING':'PLAY',onclick:function(){var o=xm();o.src='user';o.tid=rec.id;MU.idx=Math.max(0,userTracks().indexOf(rec));TCA.persist();o.on=true;musicStopAll();playTrack(rec);miniUpdate();rebuild()}}))}
  else row.appendChild(h('button',{cls:'chip'+(usedBg?' on':' fill'),text:usedBg?'IN USE':'USE',onclick:function(){setBg({m:'media',id:rec.id});rebuild();say('Background set')}}));
  row.appendChild(h('button',{cls:'chip red',text:'\u2715',onclick:function(){TCA.confirmSheet('Delete "'+rec.name+'" from this phone?',function(){
    M.del(rec.id).then(function(){mediaFree(rec.id);MEDIA=MEDIA.filter(function(r){return r.id!==rec.id});
      var o=xb();if(o.m==='media'&&o.id===rec.id){o.m='off';TCA.persist();applyBg()}
      if(MU.mid===rec.id){MU.mid='';if(xm().on&&xm().src==='user'){userNext(1)}}
      TCA.settings(curTab)})})}}));
  return row}
function bgSettings(b){
  curTab='background';var o=xb();
  b.appendChild(gp('ANIME 3D SCENES'));
  b.appendChild(note('Animated anime style worlds drawn live on your phone: moving layers, depth, weather and light. They replace the cube background while one is on. They keep running while you solve and pause when the app is hidden. SETTINGS > DISPLAY > MOTION = SAVER makes them lighter.'));
  var grid=el('div','xSc'),off=el('button','xScC'+(o.m!=='scene'?' on':''));
  SLIST.forEach(function(s){
    var btn=el('button','xScC'+(o.m==='scene'&&o.s===s.id?' on':'')),cv=document.createElement('canvas');cv.width=176;cv.height=99;previewScene(cv,s.id);
    btn.appendChild(cv);btn.appendChild(el('b','',esc(s.name)));
    btn.onclick=function(){setBg({m:'scene',s:s.id});rebuild()};grid.appendChild(btn)});
  b.appendChild(grid);
  b.appendChild(h('div',{cls:'segs',style:'margin:.3rem 0'},[h('button',{cls:'chip'+(o.m==='off'?' on':''),text:'NORMAL BACKGROUND (CUBES, AURORA...)',onclick:function(){setBg({m:'off'});rebuild()}})]));
  b.appendChild(segsRow('DARKEN',[[0,'0%'],[.15,'15%'],[.3,'30%'],[.5,'50%'],[.7,'70%']],function(){return xb().dim==null?.25:xb().dim},function(v){setBg({dim:v})}));

  b.appendChild(gp('MY VIDEO, PICTURE OR ZIP'));
  b.appendChild(note('Add an MP4 / WEBM video or a picture (JPG, PNG, GIF, WEBP) and use it as the background. You can also add a ZIP: every picture, video and song inside is added. Everything stays on this phone and works offline. It is saved inside EXPORT and comes back with IMPORT.'));
  b.appendChild(h('div',{cls:'segs',style:'margin:.4rem 0'},[
    h('button',{cls:'chip fill',text:'+ ADD VIDEO / PICTURE / ZIP',onclick:function(){pickFiles('video/*,image/*,.zip,application/zip,.mp4,.webm,.mov',true,function(files){
      say('Adding...');addFiles(files,['video','image','audio'],say).then(function(r){
        if(r.errs.length)say(r.errs[0]);else say('Added '+r.added.length+' file'+(r.added.length===1?'':'s'));
        var first=r.added.filter(function(x){return x.kind!=='audio'})[0];if(first&&xb().m!=='media')setBg({m:'media',id:first.id});rebuild()})})}})]));
  var vis=MEDIA.filter(function(r){return r.kind!=='audio'});
  vis.forEach(function(r){b.appendChild(mediaRow(r,o.m==='media'&&o.id===r.id,false))});
  if(!vis.length)b.appendChild(note('Nothing added yet.'));
  b.appendChild(swRow('Play the video sound','OFF = silent video (best with music). Some phones only allow sound after a tap.',function(){return !!xb().vs},function(v){setBg({vs:v})}));

  b.appendChild(gp('STORAGE'));
  b.appendChild(note('Used by your pictures, videos and songs: '+mb(totalSize())+' (limit '+mb(MAXTOTAL)+'). Videos are big: a short loop of 10 to 30 seconds is best.'));
  if(vis.length)b.appendChild(h('div',{cls:'segs',style:'margin:.4rem 0'},[h('button',{cls:'chip red',text:'DELETE ALL MY PICTURES AND VIDEOS',onclick:function(){TCA.confirmSheet('Delete every picture and video you added?',function(){
    Promise.all(vis.map(function(r){return M.del(r.id)})).then(function(){vis.forEach(function(r){mediaFree(r.id)});MEDIA=MEDIA.filter(function(r){return r.kind==='audio'});var o2=xb();if(o2.m==='media'){o2.m='off';TCA.persist();applyBg()}TCA.settings(curTab)})})}})]));
  if(!mediaLoaded)loadMedia().then(function(){rebuild()})}
TCA.bgSettings=bgSettings;

/* ====================================================================== SETTINGS > MUSIC (its own tab) */
function musicSettings(b){
  curTab='music';
  b.appendChild(gp('MUSIC PLAYER'));
  b.appendChild(note('Cool and chill music made live on your phone (no files, no internet), or your own songs. The music gets quieter while a solve is running.'));
  b.appendChild(h('div',{cls:'segs',style:'margin:.3rem 0 .5rem'},[
    h('button',{cls:'chip',text:'\u23EE PREVIOUS',onclick:function(){musicNext(-1);rebuild()}}),
    h('button',{cls:'chip fill',text:'\u23EF PLAY / PAUSE',onclick:function(){musicToggle();rebuild()}}),
    h('button',{cls:'chip',text:'NEXT \u23ED',onclick:function(){musicNext(1);rebuild()}})]));
  b.appendChild(swRow('Music ON','Starts when you tap the screen after opening the app.',function(){return !!xm().on},function(v){if(v)musicOn();else musicOff()}));
  var srcOpts=STYLES.concat([['user','MY MUSIC']]);
  b.appendChild(segsRow('MUSIC STYLE',srcOpts,function(){return xm().src},function(v){var m=xm();m.src=v;TCA.persist();if(m.on){musicOn()}}));
  b.appendChild(segsRow('VOLUME',[[.15,'15%'],[.3,'30%'],[.5,'50%'],[.75,'75%'],[1,'100%']],function(){var v=xm().vol,best=.5,d=9;[.15,.3,.5,.75,1].forEach(function(x){if(Math.abs(x-v)<d){d=Math.abs(x-v);best=x}});return best},function(v){setVol(v)}));
  b.appendChild(swRow('Lower the music while I solve','The music fades down when the timer runs.',function(){return xm().duck!==false},function(v){xm().duck=v;TCA.persist();MU.duck=document.documentElement.classList.contains('tmrun')&&v;applyVol()}));
  b.appendChild(swRow('Shuffle my music','Random order for MY MUSIC.',function(){return !!xm().shuf},function(v){xm().shuf=v;TCA.persist()}));
  b.appendChild(h('div',{cls:'segs',style:'margin:.4rem 0'},[
    h('button',{cls:'chip fill',text:'+ ADD MUSIC (MP3, MP4, FILES OR ZIP)',onclick:function(){pickFiles('audio/*,video/mp4,video/*,.zip,application/zip,.mp3,.m4a,.ogg,.wav,.flac,.aac,.mp4,.m4v,.webm,.mov',true,function(files){
      say('Adding...');addFiles(files,['audio'],say,true).then(function(r){
        if(r.errs.length)say(r.errs[0]);else say(r.added.length?'Added '+r.added.length+' song'+(r.added.length===1?'':'s'):'No music found in that file');
        if(r.added.length&&!xm().on){xm().src='user';TCA.persist()}rebuild()})})}})]));
  var au=MEDIA.filter(function(r){return r.kind==='audio'});
  au.forEach(function(r){b.appendChild(mediaRow(r,false,xm().src==='user'&&MU.mid===r.id&&MU.playing))});
  if(!au.length)b.appendChild(note('No songs added yet. Pick songs from your phone, MP4 videos (only their sound is played) or a ZIP of songs.'));
  b.appendChild(note('Songs use '+mb(MEDIA.filter(function(r){return r.kind==='audio'}).reduce(function(n,r){return n+r.size},0))+' of your phone storage.'));
  if(au.length)b.appendChild(h('div',{cls:'segs',style:'margin:.4rem 0'},[h('button',{cls:'chip red',text:'DELETE ALL MY SONGS',onclick:function(){TCA.confirmSheet('Delete every song you added?',function(){
    Promise.all(au.map(function(r){return M.del(r.id)})).then(function(){au.forEach(function(r){mediaFree(r.id)});MEDIA=MEDIA.filter(function(r){return r.kind!=='audio'});if(xm().src==='user'){xm().src='lofi';TCA.persist();userStop();if(xm().on)musicOn()}TCA.settings(curTab)})})}})]));
  if(!mediaLoaded)loadMedia().then(function(){rebuild()})}
TCA.musicSettings=musicSettings;


/* ====================================================================== UNDER CONSTRUCTION: a real building site with workers, a crane and a tower that is built piece by piece */
var CST='\
.lkScene{position:relative;margin:0;line-height:0;background:#0b1236}\
.lkScene svg{display:block;width:100%;height:auto}\
.lkScene .tw{transform-box:fill-box;transform-origin:center}\
.lkScene .tl{opacity:0;animation:csTile 15s ease-in infinite}\
@keyframes csTile{0%{opacity:0;transform:translateY(-34px)}4%{opacity:1;transform:translateY(0)}7%{transform:translateY(-2px)}9%{transform:translateY(0)}88%{opacity:1}96%{opacity:0;transform:translateY(0)}100%{opacity:0}}\
.lkScene .ghost{animation:csGhost 2.4s ease-in-out infinite alternate}\
@keyframes csGhost{from{opacity:.25}to{opacity:.8}}\
.lkScene .trol{animation:csTrol 9s ease-in-out infinite alternate}\
@keyframes csTrol{from{transform:translateX(-52px)}to{transform:translateX(8px)}}\
.lkScene .hoist{animation:csHoist 4.5s ease-in-out infinite alternate}\
@keyframes csHoist{from{transform:translateY(0)}to{transform:translateY(62px)}}\
.lkScene .hit{transform-box:view-box;transform-origin:0 -20px;animation:csHit .42s ease-in infinite alternate}\
@keyframes csHit{from{transform:rotate(-70deg)}to{transform:rotate(20deg)}}\
.lkScene .walk{animation:csWalk 9s linear infinite}\
@keyframes csWalk{0%{transform:translateX(0) scaleX(1)}47%{transform:translateX(74px) scaleX(1)}50%{transform:translateX(74px) scaleX(-1)}97%{transform:translateX(0) scaleX(-1)}100%{transform:translateX(0) scaleX(1)}}\
.lkScene .walk2{animation:csWalk2 14s linear infinite}\
@keyframes csWalk2{0%{transform:translateX(0) scaleX(-1)}47%{transform:translateX(-52px) scaleX(-1)}50%{transform:translateX(-52px) scaleX(1)}97%{transform:translateX(0) scaleX(1)}100%{transform:translateX(0) scaleX(-1)}}\
.lkScene .lgA{transform-box:view-box;transform-origin:0 -10px;animation:csLeg .45s ease-in-out infinite alternate}\
.lkScene .lgB{transform-box:view-box;transform-origin:0 -10px;animation:csLeg .45s ease-in-out infinite alternate-reverse}\
@keyframes csLeg{from{transform:rotate(-26deg)}to{transform:rotate(26deg)}}\
.lkScene .nod{transform-box:fill-box;transform-origin:50% 100%;animation:csNod 2.6s ease-in-out infinite}\
@keyframes csNod{0%,100%{transform:rotate(0)}30%{transform:rotate(9deg)}60%{transform:rotate(-5deg)}}\
.lkScene .spk{animation:csSpk .5s linear infinite;opacity:0}\
@keyframes csSpk{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}\
.lkScene .flash{animation:csFlash .18s steps(1) infinite}\
@keyframes csFlash{0%{opacity:1}35%{opacity:.35}70%{opacity:.9}}\
.lkScene .puff{transform-box:fill-box;transform-origin:center;animation:csPuff 1.3s ease-out infinite;opacity:0}\
@keyframes csPuff{0%{opacity:.7;transform:scale(.3) translateY(0)}100%{opacity:0;transform:scale(1.7) translateY(-8px)}}\
.lkScene .truck{animation:csTruck 22s linear infinite}\
@keyframes csTruck{0%{transform:translateX(420px)}100%{transform:translateX(-170px)}}\
.lkScene .bump{animation:csBump .22s ease-in-out infinite alternate}\
@keyframes csBump{from{transform:translateY(0)}to{transform:translateY(-1px)}}\
.lkScene .whl{transform-box:fill-box;transform-origin:center;animation:csSpin .8s linear infinite}\
@keyframes csSpin{to{transform:rotate(360deg)}}\
.lkScene .beam{transform-box:view-box;transform-origin:230px 150px;animation:csBeam 6s ease-in-out infinite alternate}\
@keyframes csBeam{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}\
.lkScene .blink{animation:csBlink 1s steps(1) infinite}\
@keyframes csBlink{0%{opacity:1}50%{opacity:.1}}\
.lkScene .sway{transform-box:fill-box;transform-origin:50% 0;animation:csSway 3s ease-in-out infinite alternate}\
@keyframes csSway{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}\
.lkScene .star{animation:csStar 3s ease-in-out infinite alternate}\
@keyframes csStar{from{opacity:.2}to{opacity:1}}\
.lkScene .cloud{animation:csCloud 60s linear infinite}\
@keyframes csCloud{from{transform:translateX(-60px)}to{transform:translateX(420px)}}\
@keyframes csDots{from{width:0}to{width:1.15em}}\
.lkBox h4::after{content:"...";display:inline-block;width:0;overflow:hidden;vertical-align:bottom;animation:csDots 1.4s steps(4) infinite}\
@media (prefers-reduced-motion:reduce){.lkScene *{animation:none!important;opacity:1}.lkScene .puff,.lkScene .spk{opacity:0}}\
html.shSaver .lkScene .spk,html.shSaver .lkScene .puff{animation:none}\
';
var cstEl=document.createElement('style');cstEl.textContent=CST;document.head.appendChild(cstEl);
function wkr(o){
  /* a little worker, feet at (0,0), facing right. o: vest, arm ('hit'|'weld'|'carry'|'push'|'read'), legs */
  var s='<g>';
  s+=o.legs?'<g class="lgA"><rect x="-4" y="-10" width="3.6" height="10" rx="1.3" fill="#2b3a67"/></g><g class="lgB"><rect x=".4" y="-10" width="3.6" height="10" rx="1.3" fill="#243256"/></g>':'<rect x="-4" y="-10" width="3.6" height="10" rx="1.3" fill="#2b3a67"/><rect x=".4" y="-10" width="3.6" height="10" rx="1.3" fill="#243256"/>';
  s+='<rect x="-5.5" y="-22" width="11" height="13" rx="2.4" fill="'+(o.vest||'#ff7a1a')+'"/><rect x="-5.5" y="-17" width="11" height="2" fill="#fff59a"/>';
  s+='<g class="'+(o.head||'')+'"><circle cx="0" cy="-26" r="4.2" fill="#f1c39a"/><path d="M-5.2,-27 a5.2,5 0 0 1 10.4,0 z" fill="#ffd21f"/><rect x="-5.8" y="-27.4" width="11.6" height="1.5" rx=".7" fill="#e8b400"/></g>';
  if(o.arm==='hit')s+='<g class="hit"><rect x="0" y="-21.5" width="9" height="3" rx="1.5" fill="'+(o.vest||'#ff7a1a')+'"/><rect x="8" y="-22.5" width="2" height="9" fill="#8a5a2b"/><rect x="5.6" y="-24.2" width="7" height="4.2" rx=".8" fill="#9aa6bd"/></g>';
  else if(o.arm==='weld')s+='<rect x="0" y="-21" width="10" height="3" rx="1.5" fill="'+(o.vest||'#ff7a1a')+'"/><rect x="9" y="-21.5" width="6" height="2" fill="#7a8397"/>';
  else if(o.arm==='carry')s+='<rect x="-1.5" y="-30" width="3" height="10" rx="1.5" fill="'+(o.vest||'#ff7a1a')+'"/>';
  else if(o.arm==='push')s+='<rect x="0" y="-19" width="11" height="3" rx="1.5" fill="'+(o.vest||'#ff7a1a')+'"/>';
  else s+='<rect x="0" y="-20" width="7" height="3" rx="1.5" fill="'+(o.vest||'#ff7a1a')+'"/><rect x="6" y="-25" width="8" height="11" rx="1" fill="#e9eefc" stroke="#6b7aa8" stroke-width=".6"/><path d="M7.5,-22 h5 M7.5,-19.5 h5 M7.5,-17 h3" stroke="#3d5bd0" stroke-width=".7"/>';
  return s+'</g>'}
function cstScene(){
  var C=['#e8283a','#1ed760','#1f6fff','#ffd500','#ff7a1a','#f4f4f4'],tiles='',r,c,k=0;
  for(r=0;r<4;r++)for(c=0;c<4;c++){var col=C[(r*3+c*2+r)%6],x=140+c*20,y=148-r*20;
    tiles+='<g class="tl" style="animation-delay:'+(k*.42).toFixed(2)+'s"><rect x="'+x+'" y="'+y+'" width="19" height="19" rx="2.5" fill="'+col+'" stroke="#0b1236" stroke-width="1.2"/><rect x="'+(x+2.5)+'" y="'+(y+2.5)+'" width="14" height="5" rx="1.5" fill="#fff" opacity=".28"/></g>';k++}
  var ghost='<g class="ghost"><rect x="140" y="68" width="80" height="19" rx="2.5" fill="none" stroke="#ffc233" stroke-width="1.3" stroke-dasharray="4 3"/><rect x="170" y="71" width="20" height="14" rx="3" fill="#ffc233" opacity=".9"/><path d="M174,71 v-3 a6,6 0 0 1 12,0 v3" fill="none" stroke="#ffc233" stroke-width="2"/></g>';
  var stars='';for(var i=0;i<14;i++)stars+='<circle class="star" cx="'+((i*53+17)%350+5)+'" cy="'+((i*29+7)%70+4)+'" r="'+(i%3?.7:1.1)+'" fill="#fff" style="animation-delay:'+(i*.37)+'s"/>';
  var lat='';for(i=0;i<9;i++)lat+='M'+(i%2?297:303)+','+(168-i*15)+' L'+(i%2?303:297)+','+(153-i*15)+' ';
  var spk='';[[-6,-10],[3,-14],[8,-6],[-9,-3],[6,-12],[-2,-16]].forEach(function(p,j){spk+='<circle class="spk" cx="0" cy="0" r="1" fill="#ffe27a" style="--dx:'+p[0]+'px;--dy:'+p[1]+'px;animation-delay:'+(j*.08)+'s"/>'});
  var s='<div class="lkScene"><svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Workers building">\
<defs><linearGradient id="csSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1236"/><stop offset=".55" stop-color="#3a2a7e"/><stop offset="1" stop-color="#ff8f5a"/></linearGradient>\
<linearGradient id="csBeamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b0" stop-opacity=".6"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></linearGradient>\
<clipPath id="csClip"><rect x="0" y="32" width="360" height="178"/></clipPath></defs>\
<rect width="360" height="210" fill="url(#csSky)"/>'+stars+'\
<g class="cloud" opacity=".5"><ellipse cx="0" cy="40" rx="22" ry="5" fill="#8d7bd6"/><ellipse cx="12" cy="36" rx="14" ry="5" fill="#a595e8"/></g>\
<path d="M0,150 L0,128 h14 v-10 h12 v14 h10 v-24 h16 v30 h12 v-14 h14 v22 h18 v-30 h12 v36 h20 v-18 h14 v26 h16 v-34 h14 v30 h18 v-22 h14 v28 h20 v-14 h14 v24 h20 v-32 h14 v38 h16 L360,150 Z" fill="#171a52" opacity=".9"/>\
<rect y="166" width="360" height="44" fill="#2e2233"/><rect y="166" width="360" height="5" fill="#5a4332"/>\
<g stroke="#cfd6e6" stroke-width="1.6" fill="none"><path d="M130,168 V60 M232,168 V60 M130,128 L232,108 M130,108 L232,128 M130,88 L232,68 M130,68 L232,88"/></g>\
<rect x="124" y="127" width="114" height="3" fill="#a77a3c"/><rect x="124" y="87" width="114" height="3" fill="#a77a3c"/>\
<path d="M118,168 V100 M124,168 V100 M118,160 h6 M118,150 h6 M118,140 h6 M118,130 h6 M118,120 h6 M118,110 h6" stroke="#e8d28a" stroke-width="1.2" fill="none"/>'+tiles+ghost+'\
<g><path d="M300,168 V30" stroke="#ffc233" stroke-width="5"/><path d="'+lat+'" stroke="#ffc233" stroke-width="1" fill="none"/><rect x="292" y="26" width="16" height="8" fill="#e6a81c"/><rect x="104" y="27" width="204" height="3.4" fill="#ffc233"/><path d="M106,29 L300,29" stroke="#b98206" stroke-width=".6"/><path d="M300,28 L318,28 L318,34 L300,34" fill="#e6a81c"/><rect x="314" y="26" width="14" height="14" fill="#6b7aa8"/><path d="M300,26 L300,14 L180,28 M300,14 L322,27" stroke="#ffc233" stroke-width=".8" fill="none"/><circle class="blink" cx="300" cy="12" r="2.2" fill="#ff3355"/></g>\
<g class="trol"><g transform="translate(205,0)"><rect x="-5" y="30" width="10" height="4" fill="#4a5470"/><g clip-path="url(#csClip)"><g class="hoist"><rect x="-.6" y="-60" width="1.2" height="94" fill="#2a2f45"/><rect x="-3.5" y="34" width="7" height="4" fill="#ffc233"/><path d="M0,38 v3" stroke="#2a2f45" stroke-width="1"/><g class="beam"><rect x="-10" y="41" width="20" height="20" rx="2.5" fill="#ffd500" stroke="#0b1236" stroke-width="1.2"/><rect x="-7.5" y="43.5" width="15" height="5" rx="1.5" fill="#fff" opacity=".3"/></g></g></g></g></g>\
<g transform="translate(222,128)"><g class="walk2"><g class="tw">'+wkr({arm:'hit',head:'',legs:false})+'</g></g></g>\
<g transform="translate(206,127)"><circle class="puff" cx="12" cy="-2" r="3" fill="#cdbfa8"/><circle class="puff" cx="16" cy="-1" r="2.4" fill="#cdbfa8" style="animation-delay:.45s"/><circle class="puff" cx="9" cy="-3" r="2" fill="#cdbfa8" style="animation-delay:.9s"/></g>\
<g transform="translate(124,168)"><g class="tw"><g transform="translate(0,0) scale(1)">'+wkr({arm:'weld',legs:false,vest:'#3ec9ff'})+'</g></g><g transform="translate(16,-14)"><circle class="flash" r="5" fill="#bff3ff" opacity=".9"/><circle class="flash" r="9" fill="#7fdcff" opacity=".25"/>'+spk+'</g></g>\
<g transform="translate(40,168)"><g class="walk"><g class="tw">'+wkr({arm:'carry',legs:true})+'<rect x="-20" y="-31.5" width="40" height="3.4" rx="1" fill="#b9c2d6"/><rect x="-20" y="-31.5" width="40" height="1.2" fill="#e9eefc"/></g></g></g>\
<g transform="translate(272,168)"><g class="walk2"><g class="tw"><g>'+wkr({arm:'push',legs:true,vest:'#ffd21f'})+'</g><path d="M11,-19 L14,-5 L30,-5 L33,-14 L26,-19 Z" fill="#8a8fa6" stroke="#4a5470" stroke-width=".8"/><circle class="whl" cx="31" cy="-3.5" r="3.6" fill="#2a2f45"/><path d="M28,-3.5 h6 M31,-6.5 v6" stroke="#8a8fa6" stroke-width=".8"/></g></g></g>\
<g transform="translate(86,168)"><g class="tw">'+wkr({arm:'read',head:'nod',vest:'#ff5a8a'})+'</g></g>\
<g transform="translate(18,168)"><path d="M0,0 L-5,-44 L5,-44 Z" fill="none"/><rect x="-1.2" y="-46" width="2.4" height="46" fill="#4a5470"/><rect x="-6" y="-50" width="12" height="6" rx="2" fill="#fff6b0"/><path class="sway" d="M-3,-44 L-40,0 L40,0 L3,-44 Z" fill="url(#csBeamG)" opacity=".7"/></g>\
<g transform="translate(236,168)"><path d="M0,0 L5,-11 L10,0 Z" fill="#ff7a1a"/><rect x="-1" y="-1.5" width="12" height="2" fill="#2a2f45"/><rect x="2.6" y="-6" width="4.8" height="1.8" fill="#fff"/></g>\
<g transform="translate(60,168)"><path d="M0,0 L5,-11 L10,0 Z" fill="#ff7a1a"/><rect x="-1" y="-1.5" width="12" height="2" fill="#2a2f45"/><rect x="2.6" y="-6" width="4.8" height="1.8" fill="#fff"/></g>\
<g transform="translate(330,168)"><rect x="-1" y="-24" width="2" height="24" fill="#4a5470"/><g class="sway"><rect x="-14" y="-30" width="28" height="13" rx="2" fill="#ffc233"/><path d="M-12,-30 l6,13 M-4,-30 l6,13 M4,-30 l6,13" stroke="#111" stroke-width="3" fill="none" clip-path="inset(0)"/><rect x="-14" y="-30" width="28" height="13" rx="2" fill="none" stroke="#111" stroke-width="1"/></g></g>\
<g class="truck"><g class="bump" transform="translate(0,171)"><rect x="0" y="-16" width="38" height="12" rx="2" fill="#ffc233"/><path d="M0,-16 L8,-24 L40,-16 Z" fill="#e6a81c"/><rect x="38" y="-12" width="14" height="8" rx="2" fill="#e6a81c"/><rect x="43" y="-11" width="7" height="4" fill="#aee3ff"/><circle cx="10" cy="-3" r="4.4" fill="#1a1d33"/><circle cx="44" cy="-3" r="4.4" fill="#1a1d33"/><circle cx="10" cy="-3" r="1.6" fill="#8a8fa6"/><circle cx="44" cy="-3" r="1.6" fill="#8a8fa6"/><rect x="3" y="-22" width="22" height="7" fill="#7a5a3c"/></g></g>\
<rect y="198" width="360" height="12" fill="#111"/><path d="M0,198 h360 v12 h-360 z" fill="url(#csHaz)"/>\
<defs><pattern id="csHaz" width="22" height="12" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="11" height="12" fill="#ffc233"/><rect x="11" width="11" height="12" fill="#111"/></pattern></defs>\
</svg></div>';
  return s}
TCA.constructionScene=cstScene;

/* ====================================================================== MEMBERSHIP TIERS + BADGES (profile SHOWCASE) */
var TIERS=[['BRONZE',0,'#cd7f32','#f6c490','\uD83E\uDD49'],['SILVER',120,'#c9d3e6','#ffffff','\uD83E\uDD48'],['GOLD',350,'#ffc233','#fff1b0','\uD83E\uDD47'],['PLATINUM',800,'#7fe8d8','#e6fffb','\uD83D\uDCA0'],['DIAMOND',1600,'#6fe3ff','#ffffff','\uD83D\uDC8E'],['LEGENDARY',3200,'#ff6bd6','#ffe36b','\uD83D\uDC51']];
function shopStats(){return(window.TCA_SHOP&&window.TCA_SHOP.stats)?window.TCA_SHOP.stats():{items:0,legends:0,mythic:0,kinds:{},full:{},eqKinds:0}}
function daysOld(){var s=PROF.since||Date.now();return Math.max(0,Math.floor((Date.now()-s)/864e5))+(shopS().ageBonus||0)}
function bdgEarnedCount(skipTier){var n=0;BG.forEach(function(b){if(skipTier&&b.grp==='tier')return;if(bdgOwn(b))n++});return n}
function tier(){
  var st=shopStats(),pts=TCA.profPts?TCA.profPts():0,S=shopS();
  var score=Math.round(pts+st.items*8+st.legends*40+Math.min(daysOld(),365)*.5+bdgEarnedCount(true)*3);
  var i=0;TIERS.forEach(function(t,k){if(score>=t[1])i=k});var real=i;
  if((S.tierOv||0)>i)i=Math.min(TIERS.length-1,S.tierOv);
  var nx=TIERS[i+1],cur=TIERS[i],f=nx?clamp((score-cur[1])/(nx[1]-cur[1]),0,1):1;
  return{i:i,name:cur[0],c1:cur[2],c2:cur[3],ico:cur[4],score:score,next:nx?nx[0]:'',need:nx?Math.max(0,nx[1]-score):0,f:nx&&i===real?f:(nx?0:1),ov:i>real}}
TCA.tier=tier;
var BG=[];
function B(id,ico,name,desc,rar,grp,test){BG.push({id:id,ico:ico,name:name,desc:desc,rar:rar,grp:grp,test:test})}
var BGRP=[['all','ALL'],['collector','COLLECTOR'],['legend','LEGEND'],['tier','MEMBERSHIP'],['age','ACCOUNT'],['staff','SPECIAL']];
[[3,'\uD83D\uDECD\uFE0F','First Treasures',1],[10,'\uD83C\uDF92','Collector',2],[25,'\uD83D\uDCBC','Big Collector',3],[50,'\uD83C\uDFE6','Hoarder',4],[80,'\uD83C\uDFC6','Shop Master',5]].forEach(function(a){
  B('col'+a[0],a[1],a[2],'Unlock '+a[0]+' shop items.',a[3],'collector',function(X){return X.st.items>=a[0]})});
[['border','\uD83D\uDDBC\uFE0F','Border Set','BORDERS'],['effect','\u2728','Effect Set','NAME EFFECTS'],['banner','\uD83C\uDF04','Banner Set','BANNERS'],['title','\uD83D\uDCDB','Title Set','TITLES'],['extra','\uD83D\uDC7C','Extra Set','EXTRAS'],['legend','\uD83D\uDC09','Legend Set','LEGENDS']].forEach(function(a){
  B('set_'+a[0],a[1],a[2],'Unlock every item in '+a[3]+'.',4,a[0]==='legend'?'legend':'collector',function(X){return !!X.st.full[a[0]]})});
B('leg1','\uD83D\uDC09','Legend Owner','Unlock your first LEGEND card.',3,'legend',function(X){return X.st.legends>=1});
B('leg3','\uD83C\uDFF9','Legend Hunter','Unlock 3 LEGEND cards.',4,'legend',function(X){return X.st.legends>=3});
B('leg6','\u2694\uFE0F','Legend Lord','Unlock 6 LEGEND cards.',5,'legend',function(X){return X.st.legends>=6});
B('myth','\uD83D\uDD31','Mythic Owner','Unlock a MYTHIC legend.',5,'legend',function(X){return X.st.mythic>=1});
TIERS.forEach(function(t,k){B('tier'+k,t[4],t[0]+' Member','Reach the '+t[0]+' membership tier.',Math.min(5,k+1),'tier',function(X){return X.tier.i>=k})});
[[1,'\uD83C\uDF31','Day One',1],[7,'\uD83D\uDDD3\uFE0F','One Week',2],[30,'\uD83C\uDF19','One Month',3],[100,'\uD83C\uDF96\uFE0F','Veteran',4],[365,'\uD83C\uDF82','One Year',5]].forEach(function(a){
  B('age'+a[0],a[1],a[2],'Have your account for '+a[0]+' day'+(a[0]>1?'s':'')+'.',a[3],'age',function(X){return X.days>=a[0]})});
B('online','\uD83C\uDF10','Online Cuber','Sign in to your COMMUNITY account.',1,'age',function(){try{return!!localStorage.getItem('tca_acct')}catch(e){return false}});
B('gifted','\uD83C\uDF81','Gifted','Receive a gift from the admin.',3,'age',function(){return(PROF.gc||[]).length>0});
var SPECIAL=[['vip','\u2B50','VIP'],['founder','\uD83C\uDFDB\uFE0F','FOUNDER'],['champion','\uD83C\uDFC6','CHAMPION'],['supporter','\uD83D\uDC8E','SUPPORTER'],['helper','\uD83D\uDEE1\uFE0F','HELPER'],['pro','\uD83D\uDD25','PRO'],['coach','\uD83C\uDF93','COACH'],['legendx','\uD83C\uDF1F','LEGEND']];
SPECIAL.forEach(function(a){B('s_'+a[0],a[1],a[2],'A special badge given by the admin.',5,'staff',function(){var x=shopS().xb;return !!(x&&x['s_'+a[0]])})});
function bdgCtx(){return{st:shopStats(),tier:null,days:daysOld()}}
function bdgOwn(b,X){
  if(shopS().xall)return true;
  try{X=X||bdgCtx();if(b.grp==='tier'&&!X.tier)X.tier=tier();return !!b.test(X)}catch(e){return false}}
function bdgById(id){for(var i=0;i<BG.length;i++)if(BG[i].id===id)return BG[i];return null}
function achAsBadge(a){return{id:'a_'+a[0],ico:a[1],name:a[2],desc:a[3],rar:Math.min(5,a[4]),grp:'ach',test:function(){return !!PROF.ach[a[0]]},ach:1}}
function allBadges(){var L=BG.slice();(TCA.ACH||[]).forEach(function(a){L.push(achAsBadge(a))});return L}
function earnedIds(){var X=bdgCtx();X.tier=tier();var out=[];allBadges().forEach(function(b){if(bdgOwn(b,X))out.push(b.id)});return out}
var RARC={1:'#cd9a6a',2:'#c9d3e6',3:'#ffc233',4:'#6fe3ff',5:'#ff6bd6'};
/* new badges: toast once */
function checkBadges(silent){
  var S=shopS();if(!S.xbd){S.xbd={};silent=true}
  var X=bdgCtx(),fresh=[];X.tier=tier();
  BG.forEach(function(b){if(S.xbd[b.id])return;if(bdgOwn(b,X)&&!shopS().xall){S.xbd[b.id]=Date.now();fresh.push(b)}});
  if(!fresh.length)return;TCA.persist();
  if(!silent){say('\uD83C\uDFC5 NEW BADGE: '+fresh[0].name.toUpperCase()+(fresh.length>1?'  +'+(fresh.length-1):''));try{TCA.beep(1046,90);setTimeout(function(){TCA.beep(1397,140)},120);TCA.bgBurst()}catch(e){}}
  if(TCA.view&&(TCA.view()==='profile'||TCA.view()==='shop'))try{TCA.renderSide()}catch(e){}}
/* more achievements (they also show in the ACHIEVEMENTS list and give points) */
function cn(n,t){return[Math.min(n,t),t]}
(function(){
  var A=TCA.ACH;if(!A)return;
  var more=[
   ['sh3','\uD83D\uDECD\uFE0F','Window Shopper','Unlock 3 shop items.',1,function(){return cn(shopStats().items,3)}],
   ['sh10','\uD83C\uDF92','Collector','Unlock 10 shop items.',2,function(){return cn(shopStats().items,10)}],
   ['sh30','\uD83D\uDCBC','Treasure Hunter','Unlock 30 shop items.',3,function(){return cn(shopStats().items,30)}],
   ['sh60','\uD83C\uDFE6','Shop Master','Unlock 60 shop items.',4,function(){return cn(shopStats().items,60)}],
   ['lg1','\uD83D\uDC09','Legend Owner','Unlock a LEGEND card in the shop.',3,function(){return cn(shopStats().legends,1)}],
   ['lg5','\u2694\uFE0F','Legend Master','Unlock 5 LEGEND cards.',4,function(){return cn(shopStats().legends,5)}],
   ['sty','\uD83D\uDC57','Stylist','Wear an item from 4 different shop tabs.',2,function(){return cn(shopStats().eqKinds,4)}],
   ['ag7','\uD83D\uDCC6','Regular','Have your profile for 7 days.',1,function(){return cn(daysOld(),7)}],
   ['ag30','\uD83D\uDCAB','Loyal','Have your profile for 30 days.',3,function(){return cn(daysOld(),30)}],
   ['ag100','\uD83C\uDF96\uFE0F','Old Friend','Have your profile for 100 days.',4,function(){return cn(daysOld(),100)}],
   ['bg1','\uD83C\uDF04','Scenery','Choose an anime 3D background.',1,function(){return[ST.xbg&&ST.xbg.m==='scene'?1:0,1]}],
   ['bg2','\uD83C\uDFAC','Director','Use your own video or picture as the background.',2,function(){return[ST.xbg&&ST.xbg.m==='media'?1:0,1]}],
   ['mu1','\uD83C\uDFA7','Chill Mode','Turn the music on.',1,function(){return[ST.xmus&&ST.xmus.on?1:0,1]}],
   ['bd8','\uD83C\uDFC5','Badge Hunter','Earn 8 badges in the SHOWCASE.',2,function(){return cn(bdgEarnedCount(false),8)}],
   ['bd20','\uD83E\uDD47','Badge Legend','Earn 20 badges in the SHOWCASE.',4,function(){return cn(bdgEarnedCount(false),20)}]];
  more.forEach(function(m){var ex=false;A.forEach(function(a){if(a[0]===m[0])ex=true});if(!ex)A.push(m)})})();
var bdgFilter='all';
function bdgEl(b,own,on,click){
  var e=el('button','xBd'+(own?'':' lk')+(on?' on':''),'<i style="--rc:'+(RARC[b.rar]||'#ccc')+'">'+b.ico+'</i><b>'+esc(b.name)+'</b>');e.title=b.desc;e.onclick=click;return e}
function tierCard(){
  var T=tier(),c=el('div','xTier t'+T.i);c.style.setProperty('--c1',T.c1);c.style.setProperty('--c2',T.c2);
  c.innerHTML='<div class="xTg"><svg viewBox="0 0 64 56"><defs><linearGradient id="xgm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+T.c2+'"/><stop offset=".55" stop-color="'+T.c1+'"/><stop offset="1" stop-color="#0b1236" stop-opacity=".55"/></linearGradient></defs>\
<path d="M16,4 H48 L62,20 L32,54 L2,20 Z" fill="url(#xgm)" stroke="'+T.c2+'" stroke-width="1.6" stroke-linejoin="round"/><path d="M2,20 H62 M16,4 L24,20 L32,54 L40,20 L48,4 M24,20 L32,4 L40,20" fill="none" stroke="'+T.c2+'" stroke-width="1" opacity=".75"/></svg><u></u></div>\
<div class="xTx"><small>MEMBERSHIP</small><b>'+T.name+' MEMBER'+(T.ov?' \u2605':'')+'</b><span>'+T.score+' SCORE'+(T.next?' \u00B7 '+T.need+' TO '+T.next:' \u00B7 MAX TIER')+'</span><div class="pbar"><b style="width:'+Math.round(T.f*100)+'%"></b></div></div>';
  return c}
function showcase(pf){
  var X=bdgCtx();X.tier=tier();var all=allBadges(),own={};all.forEach(function(b){own[b.id]=bdgOwn(b,X)});
  var sel=(PROF.xsb||[]).filter(function(id){return own[id]}),done=0;all.forEach(function(b){if(own[b.id])done++});
  var box=el('div','xShow');pf.appendChild(box);
  box.appendChild(tierCard());
  box.appendChild(el('div','xH','MY SHOWCASE <small>'+sel.length+' / 6 shown on your profile</small>'));
  var row=el('div','xSel');
  for(var i=0;i<6;i++){(function(i){var id=sel[i],b=id&&bdgById(id)||(id&&id.indexOf('a_')===0?all.filter(function(x){return x.id===id})[0]:null);
    if(b){row.appendChild(bdgEl(b,true,true,function(){PROF.xsb=sel.filter(function(x){return x!==id});TCA.persist();TCA.renderSide()}))}
    else row.appendChild(el('div','xBd empty','<i>+</i><b>EMPTY</b>'))})(i)}
  box.appendChild(row);box.appendChild(el('div','setNote','Tap a badge below to show it on your profile (up to 6). Tap it again to remove it.'));
  box.appendChild(el('div','xH','ALL BADGES <small>'+done+' / '+all.length+'</small>'));
  var fl=el('div','xFl');
  BGRP.concat([['ach','ACHIEVEMENTS']]).forEach(function(g){fl.appendChild(h('button',{cls:'chip'+(bdgFilter===g[0]?' on':''),text:g[1],onclick:function(){bdgFilter=g[0];TCA.renderSide()}}))});
  box.appendChild(fl);
  var grid=el('div','xGrid');
  all.filter(function(b){return bdgFilter==='all'||b.grp===bdgFilter}).sort(function(a,b){return(own[b.id]?1:0)-(own[a.id]?1:0)}).forEach(function(b){
    var o=own[b.id],on=sel.indexOf(b.id)>=0;
    grid.appendChild(bdgEl(b,o,on,function(){
      if(!o){say('\uD83D\uDD12 '+b.name+': '+b.desc);return}
      var s=(PROF.xsb||[]).filter(function(x){return own[x]});
      if(s.indexOf(b.id)>=0)s=s.filter(function(x){return x!==b.id});else{if(s.length>=6){say('You can show 6 badges. Remove one first.');return}s.push(b.id)}
      PROF.xsb=s;TCA.persist();TCA.renderSide()}))});
  box.appendChild(grid)}
TCA.showcase=showcase;
var BCSS='\
.xShow{padding:.2rem .5rem .8rem}\
.xH{font-size:.66rem;font-weight:900;letter-spacing:.16em;color:var(--a,#ffc233);margin:.9rem 0 .35rem}.xH small{color:var(--mu,#8d9cc6);letter-spacing:.04em;font-weight:700;margin-left:.3rem}\
.xTier{position:relative;display:flex;gap:.8rem;align-items:center;padding:.8rem;border-radius:1rem;border:1.5px solid var(--c1);background:linear-gradient(135deg,rgba(255,255,255,.05),rgba(0,0,0,.25)),radial-gradient(ellipse at 20% 0,var(--c1),#0b1236 75%);overflow:hidden;box-shadow:0 0 1rem color-mix(in srgb,var(--c1) 45%,transparent)}\
.xTier::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.35),transparent);animation:xShine 4s ease-in-out infinite}\
@keyframes xShine{0%{left:-60%}60%,100%{left:130%}}\
.xTg{position:relative;width:4.2rem;height:3.7rem;flex:none}.xTg svg{width:100%;height:100%;filter:drop-shadow(0 0 .5rem var(--c1));animation:xGem 3s ease-in-out infinite alternate}\
@keyframes xGem{from{transform:translateY(0) scale(1)}to{transform:translateY(-.15rem) scale(1.05)}}\
.xTier.t4 .xTg u,.xTier.t5 .xTg u{position:absolute;inset:-.3rem;background:radial-gradient(circle,#fff 0 1.5px,transparent 2px) 20% 30%/1.6rem 1.6rem,radial-gradient(circle,#fff 0 1px,transparent 1.5px) 70% 60%/1.2rem 1.2rem;animation:xTw 1.4s ease-in-out infinite alternate;pointer-events:none}\
@keyframes xTw{from{opacity:.2}to{opacity:1}}\
.xTier.t5{background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(0,0,0,.25)),linear-gradient(120deg,#5b1a8a,#ff6bd6,#ffe36b,#5ad7ff,#5b1a8a);background-size:100% 100%,300% 100%;animation:xRb 6s linear infinite}\
@keyframes xRb{to{background-position:0 0,-300% 0}}\
.xTx{flex:1;min-width:0}.xTx small{display:block;font-size:.55rem;letter-spacing:.2em;color:#fff;opacity:.75}.xTx b{display:block;font-size:1.05rem;letter-spacing:.1em;color:#fff;text-shadow:0 0 .6rem var(--c1)}.xTx span{display:block;font-size:.62rem;color:#fff;opacity:.85;margin:.15rem 0 .3rem}\
.xSel,.xGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(4.6rem,1fr));gap:.45rem}\
.xSel{grid-template-columns:repeat(3,1fr)}\
.xBd{position:relative;display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.4rem .2rem;border:1px solid var(--ln,#24407e);border-radius:.7rem;background:var(--pan,#0a1430);color:#fff;cursor:pointer;min-width:0}\
.xBd i{font-style:normal;display:flex;align-items:center;justify-content:center;width:2.5rem;height:2.5rem;border-radius:50%;font-size:1.3rem;border:2px solid var(--rc,#fff);background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.22),rgba(0,0,0,.35));box-shadow:0 0 .6rem var(--rc,#fff)}\
.xBd b{font-size:.56rem;letter-spacing:.04em;text-align:center;line-height:1.2;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.xBd.lk i{filter:grayscale(1);opacity:.4;box-shadow:none}.xBd.lk{opacity:.7}\
.xBd.on{border-color:var(--a,#ffc233);box-shadow:0 0 .7rem rgba(255,194,51,.5)}\
.xBd.empty{border-style:dashed;opacity:.5;cursor:default}.xBd.empty i{border-style:dashed;box-shadow:none;color:var(--mu)}\
.xFl{display:flex;gap:.3rem;overflow-x:auto;margin-bottom:.45rem;scrollbar-width:none}.xFl .chip{flex:none;font-size:.6rem}\
.xPf{display:flex;gap:.25rem;flex-wrap:wrap;margin-top:.35rem}\
.xPf .xBd{padding:0;border:0;background:none;width:1.9rem;cursor:default}.xPf .xBd i{width:1.9rem;height:1.9rem;font-size:1rem;border-width:1.5px}.xPf .xBd b{display:none}\
.xTc{display:inline-block;margin-left:.35rem;font-size:.58rem;font-weight:900;letter-spacing:.12em;padding:.1rem .4rem;border-radius:.4rem;color:#0b1236;background:linear-gradient(120deg,var(--c1),var(--c2));vertical-align:middle;box-shadow:0 0 .5rem var(--c1)}\
';
var bst=document.createElement('style');bst.textContent=BCSS;document.head.appendChild(bst);
/* profile header: tier chip + the badges you chose */
var oldDP=TCA.decorateProfile;
TCA.decorateProfile=function(pf){
  if(oldDP)oldDP(pf);
  try{
    var T=tier(),rk=pf.querySelector('.pfRank');
    if(rk&&rk.parentNode){var c=el('span','xTc',T.ico+' '+T.name);c.style.setProperty('--c1',T.c1);c.style.setProperty('--c2',T.c2);rk.parentNode.insertBefore(c,rk.nextSibling)}
    var ids=PROF.xsb||[];if(!ids.length)return;
    var X=bdgCtx();X.tier=T;var all=allBadges(),row=el('div','xPf'),n=0;
    ids.forEach(function(id){var b=all.filter(function(x){return x.id===id})[0];if(b&&bdgOwn(b,X)){row.appendChild(bdgEl(b,true,false,function(){say(b.name+': '+b.desc)}));n++}});
    var info=pf.querySelector('.pfInfo');if(n&&info)info.appendChild(row)}catch(e){}};
TCA.on('solve',function(){setTimeout(function(){checkBadges(false)},900)});
TCA.on('shop',function(){setTimeout(function(){checkBadges(false);try{TCA.checkAch(false)}catch(e){}},300)});
TCA.badgesAll=function(){return{special:SPECIAL,tiers:TIERS,list:BG}};

/* ====================================================================== GIFTS (admin gives, member receives) + CHEATS (admin tab) */
function giftLabel(g){
  var SH=window.TCA_SHOP,it;
  if(g.t==='item'){it=SH&&SH.find?SH.find(g.v,g.k):null;return it?it.name+' ('+g.k+')':g.v}
  if(g.t==='kind')return 'every '+g.k;if(g.t==='items')return 'the WHOLE SHOP';
  if(g.t==='badge'){var b=bdgById('s_'+g.v);return b?b.name+' badge':g.v}
  if(g.t==='tier'){var T=TIERS[Number(g.v)];return(T?T[0]:'?')+' membership'}
  if(g.t==='ach'){var a=(TCA.ACH||[]).filter(function(x){return x[0]===g.v})[0];return a?a[2]+' achievement':g.v}
  if(g.t==='allach')return 'ALL achievements';return 'a gift'}
function markAch(key){PROF.ach=PROF.ach||{};PROF.ck=PROF.ck||{};if(!PROF.ach[key]){PROF.ach[key]=Date.now();PROF.ck[key]=1}}
function applyGift(g){
  var SH=window.TCA_SHOP,S=shopS(),ok=true;
  if(g.t==='item')ok=!!(SH&&SH.unlockItem(g.k,g.v,true));
  else if(g.t==='kind')ok=!!(SH&&SH.unlockKind(g.k,true));
  else if(g.t==='items')ok=!!(SH&&SH.unlockAll(false));
  else if(g.t==='badge'){S.xb=S.xb||{};S.xb['s_'+g.v]=Date.now()}
  else if(g.t==='tier'){S.tierOv=Math.max(S.tierOv||0,Number(g.v)||0)}
  else if(g.t==='ach')markAch(g.v);
  else if(g.t==='allach')(TCA.ACH||[]).forEach(function(a){markAch(a[0])});
  else ok=false;
  return ok}
/* v2.19: the gift arrives as a POP-UP on the screen (your description + the shop item), as soon as the member is online with the app open.
   It waits while a solve or a duel is running. */
var GQ=[];
function gBusy(){try{return document.documentElement.classList.contains('tmrun')||!!(window.TCA_DUEL&&window.TCA_DUEL.busy&&window.TCA_DUEL.busy())}catch(e){return false}}
function giftCss(){if(document.getElementById('xgCss'))return;var s=document.createElement('style');s.id='xgCss';
  s.textContent='#xgPop{position:fixed;inset:0;z-index:10060;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(2,5,20,.82);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:xgIn .25s ease-out}@keyframes xgIn{from{opacity:0}to{opacity:1}}'
  +'#xgPop .xgC{width:100%;max-width:24rem;max-height:90%;overflow:auto;text-align:center;border:2px solid #ffc233;border-radius:1.2rem;background:radial-gradient(120% 80% at 50% 0,#1b2f78,#0a1236 70%);color:#eef4ff;padding:1.1rem 1rem;box-shadow:0 0 2rem rgba(255,194,51,.35);font-family:system-ui,Roboto,sans-serif}'
  +'#xgPop .xgH{font-size:.7rem;letter-spacing:.2em;font-weight:900;color:#ffc233}#xgPop .xgI{margin:.6rem auto;min-height:4rem;display:flex;align-items:center;justify-content:center;font-size:3rem}'
  +'#xgPop .xgN{font-size:1.15rem;font-weight:900;letter-spacing:.06em;margin:.2rem 0}#xgPop .xgD{margin:.7rem 0 .2rem;padding:.6rem .7rem;border-radius:.8rem;background:rgba(255,255,255,.08);font-size:.88rem;line-height:1.45;white-space:pre-wrap;word-break:break-word;text-align:left}'
  +'#xgPop .xgF{font-size:.66rem;color:#9db8ff;margin-top:.5rem}#xgPop .xgR{display:flex;gap:.5rem;margin-top:.8rem}#xgPop .xgR button{flex:1;padding:.75rem .4rem;border-radius:.8rem;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#eef4ff;font:inherit;font-weight:900;letter-spacing:.08em;font-size:.8rem}#xgPop .xgR button.go{background:linear-gradient(180deg,#ffd75e,#e6a216);color:#07102a;border-color:transparent}';
  document.head.appendChild(s)}
function giftIcon(g){return g.t==='badge'?'\uD83C\uDFC5':g.t==='tier'?'\uD83D\uDC8E':g.t==='ach'||g.t==='allach'?'\uD83C\uDFC6':'\uD83C\uDF81'}
function giftPump(){
  if(!GQ.length||document.getElementById('xgPop'))return;
  if(gBusy()){setTimeout(giftPump,1500);return}
  var g=GQ.shift(),SH=window.TCA_SHOP,it=null;giftCss();
  if(g.t==='item'&&SH&&SH.find)it=SH.find(g.v,g.k);
  var ov=document.createElement('div');ov.id='xgPop';
  var c=document.createElement('div');c.className='xgC';ov.appendChild(c);
  var hd=document.createElement('div');hd.className='xgH';hd.textContent='\uD83C\uDF81 A GIFT FOR YOU';c.appendChild(hd);
  var ic=document.createElement('div');ic.className='xgI';
  try{if(it&&SH.preview){var pv=SH.preview(it,5.4);try{var a=pv.querySelectorAll('.shAv');for(var i=0;i<a.length;i++)a[i].classList.add('shOn')}catch(e){}ic.appendChild(pv)}else ic.textContent=giftIcon(g)}catch(e){ic.textContent=giftIcon(g)}
  c.appendChild(ic);
  var nm=document.createElement('div');nm.className='xgN';nm.textContent=giftLabel(g).toUpperCase();c.appendChild(nm);
  var d=String(g.d||g.m||'').trim();
  if(d){var dd=document.createElement('div');dd.className='xgD';dd.textContent=d;c.appendChild(dd)}
  var fr=document.createElement('div');fr.className='xgF';fr.textContent='From the admin'+(g.by?' ('+String(g.by).slice(0,20)+')':'')+(GQ.length?'  \u00B7  '+GQ.length+' more gift'+(GQ.length>1?'s':'')+' waiting':'');c.appendChild(fr);
  var r=document.createElement('div');r.className='xgR';
  function done(){ov.remove();setTimeout(giftPump,300)}
  if(it&&SH&&SH.equip){var eq=document.createElement('button');eq.textContent='EQUIP NOW';eq.onclick=function(){try{SH.equip(it.id);TCA.persist();TCA.emit('shop')}catch(e){}done()};r.appendChild(eq)}
  var ok=document.createElement('button');ok.className='go';ok.textContent=GQ.length?'NEXT':'THANK YOU';ok.onclick=done;r.appendChild(ok);c.appendChild(r);
  document.body.appendChild(ov);
  try{TCA.beep(784,90);setTimeout(function(){TCA.beep(1175,90)},110);setTimeout(function(){TCA.beep(1568,160)},230);TCA.bgBurst();TCA.buzz(60)}catch(e){}}
TCA.gifts=function(arr){
  var ids=[];
  try{
    if(!Array.isArray(arr)||!arr.length)return ids;
    var gc=PROF.gc=PROF.gc||[],got=[];
    arr.forEach(function(g){if(!g||!g.id||gc.indexOf(g.id)>=0)return;applyGift(g);got.push(g);ids.push(g.id);gc.push(g.id)});
    if(PROF.gc.length>300)PROF.gc=PROF.gc.slice(-300);
    if(!got.length)return ids;
    TCA.persist();
    got.forEach(function(g){GQ.push(g)});setTimeout(giftPump,700);
    try{TCA.emit('shop')}catch(e){}
    if(TCA.view&&(TCA.view()==='shop'||TCA.view()==='profile'))TCA.renderSide()}catch(e){}
  return ids};

/* the GIVE box inside a member's admin card */
TCA.adGive=function(host,c){
  var SH=window.TCA_SHOP,items=SH?SH.items:[],kinds=[['border','BORDERS'],['effect','NAME EFFECTS'],['banner','BANNERS'],['title','TITLES'],['extra','EXTRAS'],['legend','LEGENDS']];
  host.innerHTML='<h5>\uD83C\uDF81 GIVE A GIFT</h5><select class="adI" id="xgT"><option value="item">ONE SHOP ITEM</option><option value="kind">EVERY ITEM OF A TAB</option><option value="items">THE WHOLE SHOP (everything)</option><option value="badge">A SPECIAL BADGE</option><option value="tier">MEMBERSHIP TIER</option><option value="ach">ONE ACHIEVEMENT</option><option value="allach">ALL ACHIEVEMENTS</option></select>\
<select class="adI" id="xgK"></select><select class="adI" id="xgV"></select><textarea class="adI" id="xgM" maxlength="400" rows="4" placeholder="DESCRIPTION: the message they will see in the pop-up (optional, up to 400 letters)"></textarea><button class="adB g" id="xgS" style="width:100%">SEND GIFT</button><p>A pop-up with your description shows on their screen as soon as they are online with the app open (or the next time they open it). Gifts from the admin do not add leaderboard points.</p>';
  var q=function(i){return host.querySelector('#'+i)},T=q('xgT'),K=q('xgK'),V=q('xgV');
  function fill(){
    var t=T.value;K.style.display=(t==='item'||t==='kind')?'':'none';V.style.display=(t==='item'||t==='badge'||t==='tier'||t==='ach')?'':'none';
    if(K.options.length===0)kinds.forEach(function(k){var o=document.createElement('option');o.value=k[0];o.textContent=k[1];K.appendChild(o)});
    V.innerHTML='';
    function add(v,txt){var o=document.createElement('option');o.value=v;o.textContent=txt;V.appendChild(o)}
    if(t==='item')items.filter(function(i){return i.kind===K.value}).forEach(function(i){add(i.id,i.name+' ('+(i.rar||'')+')')});
    else if(t==='badge')SPECIAL.forEach(function(s){add(s[0],s[1]+' '+s[2])});
    else if(t==='tier')TIERS.forEach(function(s,i){add(String(i),s[0])});
    else if(t==='ach')(TCA.ACH||[]).forEach(function(a){add(a[0],a[1]+' '+a[2])})}
  T.onchange=fill;K.onchange=fill;fill();
  q('xgS').onclick=async function(){
    var t=T.value,g={id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:t,at:Date.now(),by:String(c.by||'admin').slice(0,20)};
    if(t==='item'){g.k=K.value;g.v=V.value}else if(t==='kind')g.k=K.value;else if(t==='badge'||t==='ach')g.v=V.value;else if(t==='tier')g.v=Number(V.value);
    var m=q('xgM').value.trim();if(m){g.d=m.slice(0,400);g.m=m.slice(0,80)}
    if((t==='item'&&!g.v)||((t==='badge'||t==='ach')&&!g.v)){c.adSay('Choose what to give',true);return}
    var S=c.F.S;
    if(await c.adRun('Give '+giftLabel(g)+' to '+c.o.username,async function(){await S.updateDoc(S.doc(c.F.db,'profiles',c.id),{gifts:S.arrayUnion(g)});c.o.gifts=(c.o.gifts||[]).concat([g]);await c.adLog(c.F,'GIFT '+giftLabel(g),c.o.username)})){if(c.done)c.done()}};
  var n=Array.isArray(c.o.gifts)?c.o.gifts.length:0,gk=Array.isArray(c.o.gk)?c.o.gk.length:0;
  if(n){var inf=document.createElement('p');inf.textContent=n+' sent \u00B7 '+gk+' opened by the member (the count needs the v2.19 Firebase rules)';host.appendChild(inf);var b=document.createElement('button');b.className='adB r';b.style.width='100%';b.style.marginTop='.4rem';b.textContent='CLEAR THE GIFT LIST ('+n+' sent)';
    b.onclick=async function(){if(!await c.adAsk('Clear gift list?','Gifts they have not opened the app to receive yet are lost.','CLEAR'))return;var S=c.F.S;if(await c.adRun('Clear gifts',async function(){await S.updateDoc(S.doc(c.F.db,'profiles',c.id),{gifts:S.deleteField()});delete c.o.gifts;await c.adLog(c.F,'CLEAR GIFTS',c.o.username)}))c.done&&c.done()};host.appendChild(b)}};

/* ADMIN > CHEATS (changes THIS phone) */
TCA.adCheats=function(Bd,c){
  var SH=window.TCA_SHOP,S=shopS();
  function stat(){var st=shopStats(),T=tier();return '<div class="adChips"><span class="adChip"><b>'+st.items+'</b>/'+(SH?SH.items.length-1:0)+' items</span><span class="adChip"><b>'+st.legends+'</b> legends</span><span class="adChip"><b>'+T.name+'</b> tier</span><span class="adChip"><b>'+earnedIds().length+'</b> badges+ach</span>'+(PROF.cheated?'<span class="adChip" style="border-color:#ff5c7e"><b style="color:#ff9bb0">CHEATS USED</b></span>':'')+'</div>'}
  Bd.innerHTML='<div class="adBox"><h4>\uD83E\uDDEA CHEATS (this phone)</h4><p>These change your own app only. They never add leaderboard points or times, and you can undo them.</p><div id="xcS">'+stat()+'</div>\
<div class="adRow" style="flex-direction:column">\
<button class="adB g" id="xcAll">\uD83D\uDD13 UNLOCK EVERYTHING (items + badges + achievements + MAX tier)</button>\
<button class="adB" id="xcItems">\uD83D\uDECD UNLOCK ALL SHOP ITEMS</button>\
<button class="adB" id="xcLeg">\uD83D\uDC09 UNLOCK ALL LEGENDS</button>\
<button class="adB" id="xcBad">\uD83C\uDFC5 UNLOCK ALL BADGES</button>\
<button class="adB" id="xcAch">\uD83C\uDFC6 UNLOCK ALL ACHIEVEMENTS (no points)</button>\
<button class="adB" id="xcQ1">\u2795 +100 QUEST SOLVES</button><button class="adB" id="xcQ2">\u2795 +1000 QUEST SOLVES</button>\
<button class="adB" id="xcAge">\uD83D\uDCC5 ACCOUNT AGE +30 DAYS</button>\
<select class="adI" id="xcT"></select><button class="adB" id="xcTs">\uD83D\uDC8E SET MEMBERSHIP TIER</button>\
<button class="adB" id="xcFx">\uD83C\uDF86 TEST UNLOCK ANIMATION</button>\
<button class="adB r" id="xcUndo">\u21A9 UNDO ALL CHEATS</button></div><div id="xcO"></div></div>\
<div class="adBox"><h4>\uD83C\uDF81 GIVE SOMETHING TO A MEMBER</h4><input class="adI" id="xcQ" placeholder="search a username" autocapitalize="off"><select class="adI" id="xcM" size="5"></select><div id="xcG" class="adSec"></div></div>';
  var q=function(i){return Bd.querySelector('#'+i)};
  function refresh(){q('xcS').innerHTML=stat();try{TCA.emit('shop')}catch(e){}}
  function mark(){PROF.cheated=PROF.cheated||Date.now()}
  var tsel=q('xcT');TIERS.forEach(function(t,i){var o=document.createElement('option');o.value=i;o.textContent=t[0];tsel.appendChild(o)});tsel.value=String(TIERS.length-1);
  function done(t){mark();TCA.persist();refresh();c.say(t)}
  q('xcItems').onclick=function(){SH.unlockAll(true);done('All shop items unlocked')};
  q('xcLeg').onclick=function(){SH.unlockKind('legend',false,true);done('All legends unlocked')};
  q('xcBad').onclick=function(){S.xall=true;done('All badges unlocked')};
  q('xcAch').onclick=function(){(TCA.ACH||[]).forEach(function(a){markAch(a[0])});done('All achievements unlocked (no points)')};
  q('xcQ1').onclick=function(){S.qb=(S.qb||0)+100;done('+100 quest solves')};q('xcQ2').onclick=function(){S.qb=(S.qb||0)+1000;done('+1000 quest solves')};
  q('xcAge').onclick=function(){S.ageBonus=(S.ageBonus||0)+30;done('Account age +30 days')};
  q('xcTs').onclick=function(){S.tierOv=Number(tsel.value)||0;done('Tier set: '+TIERS[S.tierOv][0])};
  q('xcAll').onclick=function(){SH.unlockAll(true);S.xall=true;(TCA.ACH||[]).forEach(function(a){markAch(a[0])});S.tierOv=TIERS.length-1;done('EVERYTHING unlocked')};
  q('xcFx').onclick=function(){try{SH.celebrateRandom()}catch(e){}};
  q('xcUndo').onclick=function(){
    SH.lockCheat();S.xall=false;S.tierOv=0;S.qb=0;S.ageBonus=0;
    if(PROF.ck){Object.keys(PROF.ck).forEach(function(k){delete PROF.ach[k]});PROF.ck={}}
    delete PROF.cheated;TCA.persist();refresh();c.say('Cheats undone')};
  /* member picker */
  var mem=q('xcM'),qi=q('xcQ');
  function list(){var f=qi.value.trim().toLowerCase(),P=(c.members()||[]).filter(function(p){return p.o&&!p.o.deleted&&(!f||String(p.o.username||'').toLowerCase().indexOf(f)>=0)}).sort(function(a,b){return String(a.o.username).toLowerCase()<String(b.o.username).toLowerCase()?-1:1}).slice(0,200);
    mem.innerHTML='';P.forEach(function(p){var o=document.createElement('option');o.value=p.id;o.textContent=p.o.username;mem.appendChild(o)})}
  qi.oninput=list;list();
  mem.onchange=function(){var id=mem.value,p=(c.members()||[]).filter(function(x){return x.id===id})[0];if(!p)return;
    TCA.adGive(q('xcG'),{F:c.F,id:id,o:p.o,by:c.by,adRun:c.adRun,adLog:c.adLog,adAsk:c.adAsk,adSay:c.adSay,done:function(){mem.onchange()}})}};

/* ====================================================================== EXPORT / IMPORT EVERYTHING (adds shop, badges, backgrounds, music, media, AI battle history...) */
var MAINKEY='tca_timer_v1',SKIPLS={tca_acct:1,tca_ann:1};
var MEDIACAP=45*1048576;
function blobB64(b){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){var s=String(r.result||''),i=s.indexOf(',');res(i<0?'':s.slice(i+1))};r.onerror=function(){rej(r.error)};r.readAsDataURL(b)})}
function b64Blob(b64,type){var bin=atob(b64),n=bin.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||''})}
function nativePic(){
  if(!window.CubeNative||!(ST.bg==='image'&&ST.bgimg))return Promise.resolve(null);
  return fetch('https://appassets.androidplatform.net/bg/bg.jpg?v='+(ST.bgv||0)).then(function(r){return r.ok?r.blob():null}).catch(function(){return null})}
TCA.exportFull=function(){
  var X={v:1,ls:{},media:[],mediaSkipped:0,mediaSkippedBytes:0},data=DB;
  try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^tca/.test(k)&&k!==MAINKEY&&!SKIPLS[k])X.ls[k]=localStorage.getItem(k)}}catch(e){}
  return loadMedia().then(function(){return nativePic()}).then(function(pic){
    var chain=Promise.resolve(),total=0;
    if(pic){chain=chain.then(function(){return blobB64(pic)}).then(function(b){X.media.push({id:'bgpic',name:'Picture background',kind:'image',type:'image/jpeg',size:pic.size,at:1,b64:b});total+=pic.size;
      if(!ST.xbg||ST.xbg.m==='off'){data=Object.assign({},DB,{set:Object.assign({},DB.set,{xbg:Object.assign({s:'sakura',dim:ST.dim==null?.3:ST.dim,vs:false},ST.xbg||{},{m:'media',id:'bgpic'})})})}})}
    MEDIA.forEach(function(r){chain=chain.then(function(){
      if(total+r.size>MEDIACAP){X.mediaSkipped++;X.mediaSkippedBytes+=r.size;return}
      return blobB64(r.blob).then(function(b){X.media.push({id:r.id,name:r.name,kind:r.kind,type:r.type,size:r.size,at:r.at,b64:b});total+=r.size})})});
    return chain.then(function(){
      var o={app:'TCA TIMER',format:3,exported:new Date().toISOString(),data:data,extra:X};
      return{text:JSON.stringify(o),info:{media:X.media.length,mediaBytes:total,skipped:X.mediaSkipped,skippedBytes:X.mediaSkippedBytes,ls:Object.keys(X.ls).length}}})})};
TCA.importExtra=function(x,mode){
  if(!x||typeof x!=='object')return Promise.resolve();
  try{Object.keys(x.ls||{}).forEach(function(k){if(!/^tca/.test(k)||k===MAINKEY||SKIPLS[k])return;if(mode==='replace'||localStorage.getItem(k)==null){try{localStorage.setItem(k,String(x.ls[k]))}catch(e){}}})}catch(e){}
  var list=Array.isArray(x.media)?x.media:[];if(!list.length)return Promise.resolve();
  return loadMedia().then(function(){
    var chain=Promise.resolve();
    if(mode==='replace')chain=chain.then(function(){return M.clear()}).then(function(){MEDIA=[]});
    list.forEach(function(m){chain=chain.then(function(){
      if(!m||!m.id||!m.b64)return;if(mediaById(m.id))return;
      var rec={id:String(m.id),name:String(m.name||'file').slice(0,80),kind:m.kind==='video'||m.kind==='audio'?m.kind:'image',type:String(m.type||''),size:Number(m.size)||0,at:Number(m.at)||Date.now(),blob:b64Blob(m.b64,m.type)};
      return M.put(rec).then(function(){MEDIA.push(rec)}).catch(function(){})})});
    return chain})};
/* merge mode: add what the backup has and this phone does not */
TCA.mergeData=function(d){
  try{
    var S=shopS(),B=d.shop||{};
    Object.keys(B.unlocked||{}).forEach(function(k){if(!S.unlocked[k])S.unlocked[k]=B.unlocked[k]});
    Object.keys(B.eq||{}).forEach(function(k){if(!S.eq[k])S.eq[k]=B.eq[k]});
    Object.keys(B.notified||{}).forEach(function(k){S.notified[k]=1});
    Object.keys(B.xb||{}).forEach(function(k){S.xb=S.xb||{};if(!S.xb[k])S.xb[k]=B.xb[k]});
    Object.keys(B.xbd||{}).forEach(function(k){S.xbd=S.xbd||{};if(!S.xbd[k])S.xbd[k]=B.xbd[k]});
    if(B.base&&(!S.base||B.base<S.base))S.base=B.base;
    ['tierOv','qb','ageBonus'].forEach(function(k){if((B[k]||0)>(S[k]||0))S[k]=B[k]});if(B.xall)S.xall=true;
    var L=d.learn;if(L&&typeof L==='object'){DB.learn=DB.learn||{};Object.keys(L).forEach(function(k){if(DB.learn[k]===undefined)DB.learn[k]=L[k]})}
    var s=d.set||{};if(!ST.xbg&&s.xbg)ST.xbg=s.xbg;if(!ST.xmus&&s.xmus)ST.xmus=s.xmus;
    var p=d.prof||{};if(!(PROF.xsb||[]).length&&p.xsb)PROF.xsb=p.xsb;
    if(Array.isArray(p.gc)){var g=PROF.gc=PROF.gc||[];p.gc.forEach(function(x){if(g.indexOf(x)<0)g.push(x)})}
    if(p.ck){PROF.ck=PROF.ck||{};Object.keys(p.ck).forEach(function(k){PROF.ck[k]=1})}
    if(p.tr&&!PROF.tr)PROF.tr=p.tr}catch(e){}};
/* ---------------------------------------------------------------------- start */
function boot(){
  try{applyBg()}catch(e){}
  try{armMusic()}catch(e){}
  setTimeout(function(){try{checkBadges(true)}catch(e){}},1500);
  setTimeout(function(){try{if(localStorage.getItem('tca_acct')&&navigator.onLine&&TCA.pushNow)TCA.pushNow()}catch(e){}},7000);
  if(xb().m==='media'||(xm().on&&xm().src==='user'))loadMedia().then(function(){try{applyBg()}catch(e){}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
TCA.xbg={apply:applyBg,media:function(){return MEDIA}};
})();
