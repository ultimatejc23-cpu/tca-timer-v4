/* TCA TIMER - SHOP: items are unlocked by completing QUESTS (no payment). Borders, name effects, banners, titles, extras. */
(function(){'use strict';
var TCA=window.TCA;if(!TCA)return;
var h=TCA.h;

/* ====================================================================== CSS (pure CSS animations: transform / opacity only) */
var CSS='\
.shAv{position:relative;width:var(--s,5.4rem);height:var(--s,5.4rem);flex:none;display:inline-block;--t:calc(var(--s,5.4rem)*.075)}\
.shPic{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:#0b1830;display:flex;align-items:center;justify-content:center}\
.shPic img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}\
.shPic svg{width:58%;height:58%;color:var(--mu)}\
.shRing,.shExt{position:absolute;pointer-events:none}\
.shRing{inset:calc(var(--t)*-1);contain:layout style}\
.shExt{inset:0}\
.shHalo{position:absolute;inset:calc(var(--t)*.4);border-radius:50%;box-shadow:0 0 calc(var(--s)*.2) calc(var(--s)*.02) var(--hc,transparent)}\
.shBand{position:absolute;inset:0;border-radius:50%;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - var(--t)),#000 calc(100% - var(--t) + 1px));mask:radial-gradient(farthest-side,transparent calc(100% - var(--t)),#000 calc(100% - var(--t) + 1px));animation:shSpin var(--sp,8s) linear infinite;will-change:transform}\
.shBand.shRev,.shOrb.shRev{animation-direction:reverse}\
.shBand.shSt{animation:none;will-change:auto}\
.shOrb{position:absolute;inset:0;animation:shSpin var(--sp,10s) linear infinite;will-change:transform}\
.shDot{position:absolute;inset:0;transform:rotate(var(--r))}\
.shDot::before{content:"";position:absolute;left:50%;top:calc(var(--t)/2);width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);background:var(--c,#fff);animation:shTw var(--tw,2.2s) ease-in-out infinite;animation-delay:var(--dl,0s)}\
.shDot.shNT::before{animation:none}\
.shpS::before{clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)}\
.shpD::before{border-radius:50%}\
.shpQ::before{border-radius:20%}\
.shpP::before{border-radius:70% 0 70% 0}\
.shPulse{animation:shPulse var(--pp,1.8s) ease-in-out infinite alternate}\
.shFlick{animation:shFlick 2.4s steps(1) infinite}\
.shAv:not(.shOn) .shRing *,.shAv:not(.shOn) .shRing *::before,.shAv:not(.shOn) .shExt *,.shAv:not(.shOn) .shExt{animation-play-state:paused!important}\
.shSaver .shRing *,.shSaver .shRing *::before,.shSaver .shExt,.shSaver .shExt *,.shSaver .shBnT::before,.shSaver .shBnT::after,.shSaver .shfxA{animation:none!important}\
@keyframes shSpin{to{transform:rotate(360deg)}}\
@keyframes shTw{0%,100%{opacity:.25;transform:scale(.55)}50%{opacity:1;transform:scale(1.2)}}\
@keyframes shPulse{from{opacity:.3}to{opacity:1}}\
@keyframes shFlick{0%,100%{opacity:1}8%{opacity:.25}12%{opacity:1}40%{opacity:.5}44%{opacity:1}70%{opacity:.35}74%{opacity:1}}\
@keyframes shBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-9%)}}\
@keyframes shShim{to{background-position:-200% 0}}\
@keyframes shGl{0%,100%{transform:translate(0)}20%{transform:translate(.06em,0)}22%{transform:translate(-.08em,.02em)}24%{transform:translate(0)}70%{transform:translate(-.05em,0)}72%{transform:translate(.07em,0)}74%{transform:translate(0)}}\
@keyframes shFall{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--x),var(--y)) rotate(var(--rt));opacity:0}}\
@keyframes shBtn{0%,100%{opacity:1}50%{opacity:.7}}\
@keyframes shFade{from{opacity:0}to{opacity:1}}\
.shExt .shCrown{position:absolute;left:50%;top:calc(var(--s)*-.3);width:calc(var(--s)*.52);height:calc(var(--s)*.4);margin-left:calc(var(--s)*-.26);animation:shBob 2.6s ease-in-out infinite}\
.shExt .shAngel{position:absolute;left:50%;top:calc(var(--s)*-.17);width:calc(var(--s)*.56);height:calc(var(--s)*.15);margin-left:calc(var(--s)*-.28);border:calc(var(--s)*.035) solid #ffe9a0;border-radius:50%;box-shadow:0 0 calc(var(--s)*.1) rgba(255,214,90,.9);animation:shBob 3s ease-in-out infinite}\
.shExt .shSp{position:absolute;width:calc(var(--s)*.15);height:calc(var(--s)*.15);background:#fff;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);animation:shTw 2s ease-in-out infinite}\
/* name effects */\
.shfx-glow{color:#ffe9a8!important;text-shadow:0 0 .35em rgba(255,194,51,.95),0 0 .9em rgba(255,194,51,.55)}\
.shfx-neon{color:#d6efff!important;text-shadow:0 0 .2em #5fb4ff,0 0 .6em #2f7dff,0 0 1.1em #2f7dff}\
.shfx-shimmer,.shfx-fire,.shfx-rainbow,.shfx-ice{color:transparent!important;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}\
.shfx-shimmer{background-image:linear-gradient(100deg,#ffb41f 20%,#fff8d6 40%,#ffd36b 50%,#fff8d6 60%,#ffb41f 80%);background-size:200% 100%;animation:shShim 2.6s linear infinite}\
.shfx-fire{background-image:linear-gradient(180deg,#fff3a0,#ffb21f 40%,#ff5a1f 75%,#d81f10)}\
.shfx-rainbow{background-image:linear-gradient(90deg,#ff4d6d,#ffb41f,#f4ff4d,#2bff88,#3dd5ff,#8a6bff,#ff4dd2,#ff4d6d);background-size:200% 100%;animation:shShim 4s linear infinite}\
.shfx-ice{background-image:linear-gradient(180deg,#ffffff,#bfe6ff 55%,#6fb7ff)}\
.shfx-glitch{color:#fff!important;text-shadow:.07em 0 #ff2d6f,-.07em 0 #00e5ff;animation:shGl 3s steps(1) infinite;display:inline-block}\
/* banners */\
.shBnT{position:relative}\
.shBnT>*{position:relative;z-index:1}\
.shBnT::before,.shBnT::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0}\
.shbn-royal{background:linear-gradient(135deg,#0c2a78,#1a46c8 45%,#c8921a)!important}\
.shbn-sunset{background:linear-gradient(135deg,#3a0f6e,#c2336b 55%,#ff9a3c)!important}\
.shbn-cubes{background:#0a1430!important}\
.shbn-cubes::before{background:conic-gradient(from 90deg at 50% 50%,#e8283a 0 25%,#1ed760 0 50%,#1f6fff 0 75%,#ffd500 0);background-size:1.2rem 1.2rem;opacity:.22;-webkit-mask:linear-gradient(135deg,#000,transparent 85%);mask:linear-gradient(135deg,#000,transparent 85%)}\
.shbn-grid{background:linear-gradient(180deg,#14043a,#2a0a66)!important}\
.shbn-grid::before{background:repeating-linear-gradient(90deg,rgba(255,60,220,.38) 0 1px,transparent 1px 1.3rem),repeating-linear-gradient(0deg,rgba(0,229,255,.38) 0 1px,transparent 1px 1.3rem);-webkit-mask:linear-gradient(180deg,transparent,#000);mask:linear-gradient(180deg,transparent,#000)}\
.shbn-stars{background:radial-gradient(ellipse at 30% 0,#14307a,#050a24 70%)!important}\
.shbn-stars::before{background-image:radial-gradient(1.5px 1.5px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 28% 70%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 47% 22%,#ffe39a,transparent),radial-gradient(1px 1px at 63% 62%,#fff,transparent),radial-gradient(1.5px 1.5px at 81% 28%,#fff,transparent),radial-gradient(1px 1px at 92% 74%,#ffe39a,transparent);animation:shPulse 2.2s ease-in-out infinite alternate}\
.shbn-stars::after{background-image:radial-gradient(1px 1px at 6% 66%,#fff,transparent),radial-gradient(1.5px 1.5px at 20% 14%,#cfe0ff,transparent),radial-gradient(1px 1px at 39% 48%,#fff,transparent),radial-gradient(1.5px 1.5px at 57% 84%,#ffe39a,transparent),radial-gradient(1px 1px at 72% 16%,#fff,transparent),radial-gradient(1.5px 1.5px at 88% 52%,#cfe0ff,transparent);animation:shPulse 3.1s ease-in-out infinite alternate-reverse}\
.shbn-aurora{background:#04122e!important}\
.shbn-aurora::before{background:radial-gradient(ellipse at 20% 100%,rgba(0,255,157,.55),transparent 60%),radial-gradient(ellipse at 75% 0,rgba(154,92,255,.55),transparent 60%);animation:shPulse 3.4s ease-in-out infinite alternate}\
.shbn-aurora::after{background:radial-gradient(ellipse at 80% 100%,rgba(25,211,255,.5),transparent 60%),radial-gradient(ellipse at 15% 0,rgba(0,255,157,.45),transparent 60%);animation:shPulse 3.4s ease-in-out infinite alternate-reverse}\
.shbn-matrix{background:#021208!important}\
.shbn-matrix::before{background:repeating-linear-gradient(90deg,rgba(0,255,102,.32) 0 2px,transparent 2px .9rem);-webkit-mask:linear-gradient(180deg,#000,transparent);mask:linear-gradient(180deg,#000,transparent);animation:shPulse 1.6s steps(4) infinite alternate}\
.shTitle{display:inline-block;margin-top:.3rem;margin-left:.35rem;font-size:.6rem;font-weight:900;letter-spacing:.14em;color:var(--a);border:1px solid rgba(var(--ar),.55);border-radius:.4rem;padding:.12rem .45rem;background:rgba(var(--ar),.1);vertical-align:top}\
/* shop UI */\
.shTop{display:flex;gap:.8rem;align-items:center;margin:.5rem;padding:.8rem .8rem .8rem 1rem;border:1px solid var(--ln);border-radius:.9rem;background:linear-gradient(135deg,rgba(var(--ar),.12),rgba(var(--br),.14))}\
.shTop .shTx{flex:1;min-width:0}\
.shTop b{display:block;font-size:.95rem;letter-spacing:.06em}\
.shTop small{display:block;color:var(--mu);font-size:.68rem;line-height:1.4;margin-top:.2rem}\
.shEq{display:flex;gap:.25rem;flex-wrap:wrap;margin-top:.4rem}\
.shEq .chip{font-size:.58rem;padding:.2rem .4rem;max-width:none}\
.shTabs{display:flex;gap:.3rem;overflow-x:auto;padding:.1rem .5rem .4rem;scrollbar-width:none;-webkit-overflow-scrolling:touch}\
.shTabs::-webkit-scrollbar{display:none}\
.shTabs .chip{flex:none;max-width:none}\
.shGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.2rem,1fr));gap:.5rem;padding:.2rem .5rem .8rem}\
.shCard{position:relative;display:flex;flex-direction:column;align-items:center;gap:.28rem;text-align:center;min-width:0;padding:.55rem .45rem .5rem;border:1px solid rgba(var(--rr),.5);border-radius:.8rem;background:var(--pan);cursor:pointer}\
.shCard.eq{border-color:var(--grn);box-shadow:0 0 .8rem rgba(0,255,102,.25)}\
.shCard.rdy{border-color:var(--a);box-shadow:0 0 .9rem rgba(var(--ar),.4)}\
.shPrev{height:5.2rem;width:100%;display:flex;align-items:center;justify-content:center;position:relative}\
.shCard.lock .shPrev{opacity:.55}\
.shLk{position:absolute;top:.3rem;right:.4rem;font-size:.9rem;opacity:.9}\
.shNm{font-size:.78rem;font-weight:900;letter-spacing:.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}\
.shRar{font-size:.55rem;font-weight:900;letter-spacing:.16em;color:rgb(var(--rr))}\
.shQt{font-size:.62rem;color:var(--mu);line-height:1.3;min-height:1.6em}\
.shCard .pbar{width:100%;margin-top:.1rem}\
.shCard .chip,.shRow .chip{font-size:.7rem;padding:.3rem .6rem}\
.shBadge{font-size:.55rem;font-weight:900;letter-spacing:.14em;color:#03170a;background:var(--grn);border-radius:.3rem;padding:.08rem .35rem}\
.shGo{animation:shBtn 1.1s ease-in-out infinite}\
.shSamp{font-size:1.15rem;font-weight:900;letter-spacing:.05em;white-space:nowrap}\
.shSw{width:100%;height:3.4rem;border:1px solid var(--ln);border-radius:.6rem;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:900;letter-spacing:.14em;color:#fff}\
.shRow{display:flex;gap:.6rem;align-items:center;margin:.3rem .5rem;padding:.5rem .6rem;border:1px solid rgba(var(--rr),.45);border-radius:.8rem;background:var(--pan)}\
.shRow.rdy{border-color:var(--a)}\
.shRow .shPrev{width:4.2rem;height:4.2rem;flex:none}\
.shRow .shTx{flex:1;min-width:0}\
.shRow b{display:block;font-size:.82rem}\
.shRow small{display:block;color:var(--mu);font-size:.66rem;line-height:1.3}\
.shDet{display:flex;flex-direction:column;align-items:center;gap:.4rem;text-align:center;padding:.3rem 0}\
.shDet .shPrev{height:8rem}\
.shConf{position:absolute;left:50%;top:40%;width:.45rem;height:.7rem;background:var(--c);animation:shFall 1.5s ease-out forwards;pointer-events:none}\
.shCel{position:relative;overflow:hidden}\
';
CSS+=[".shW{position:relative;display:inline-block;white-space:nowrap;line-height:1.15}", ".shT{display:inline-block;color:transparent;-webkit-text-fill-color:transparent;-webkit-background-clip:text;background-clip:text;background-size:300% 100%;transform-origin:50% 100%}", ".shSk{position:absolute;pointer-events:none;font-style:normal;line-height:1;font-size:.55em;color:var(--sc,#fff);-webkit-text-fill-color:var(--sc,#fff);left:var(--sx);top:var(--sy);text-shadow:0 0 .45em var(--sc,#fff);animation:shTw2 var(--st,2s) ease-in-out infinite;animation-delay:var(--sd,0s);opacity:0}", ".shSk.fall{animation-name:shPetF2}.shSk.up{animation-name:shEmb}", ".shSaver .shSk{animation:none!important;opacity:.7}", "@keyframes shTw2{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1.2) rotate(25deg)}}", "@keyframes shPetF2{0%{opacity:0;transform:translate(0,-.3em) rotate(0)}15%{opacity:1}100%{opacity:0;transform:translate(.4em,1.2em) rotate(220deg)}}", "@keyframes shEmb{0%{opacity:0;transform:translateY(.3em) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translateY(-1em) scale(.2)}}", "@keyframes shS3{to{background-position:-150% 0}}", "@keyframes shS4{to{background-position:-133.333% 0}}", "@keyframes shFlame{from{background-position:0 0;transform:scaleY(1)}to{background-position:0 100%;transform:scaleY(1.06)}}", "@keyframes shBob2{0%,100%{transform:translateY(0) rotate(-12deg)}50%{transform:translateY(-.12em) rotate(-6deg)}}", "@keyframes shHol{0%,100%{transform:translate(0)}6%{transform:translate(.04em,0)}7%{transform:translate(-.05em,.02em)}8%{transform:translate(0)}61%{transform:translate(-.03em,0)}62%{transform:translate(.05em,-.02em)}63%{transform:translate(0)}}", "@keyframes shScan{from{background-position:0 0}to{background-position:0 .4em}}", "@keyframes shThu{0%{opacity:1}8%{opacity:.35}10%{opacity:1}14%{opacity:.5}16%{opacity:1}62%{opacity:1}64%{opacity:.3}66%{opacity:1}70%{opacity:.6}72%{opacity:1}}", "@keyframes shVoid{from{text-shadow:0 0 .2em #7a2cff,0 0 .6em #4a12b8}to{text-shadow:0 0 .35em #c58cff,0 0 1.1em #7a2cff,0 0 1.8em #4a12b8}}", "@keyframes shNeon{0%{opacity:1}93%{opacity:.3}94%{opacity:1}96%{opacity:.4}97%{opacity:1}}", "@keyframes shGal{from{background-position:0 0,0 0,0 0,0 0,0 0}to{background-position:0 0,0 0,0 0,0 0,-150% 0}}", "@keyframes shEmp{from{background-position:200% 0,0 0}to{background-position:-100% 0,-150% 0}}", ".shf-chrome .shT{background-image:linear-gradient(100deg,#fff 0,#9aa6b8 12%,#fff 24%,#5c6a80 40%,#e8eef9 52%,#7a879c 64%,#fff 76%,#9aa6b8 88%,#fff 100%);animation:shS3 3s linear infinite;filter:drop-shadow(0 .06em .02em rgba(0,0,0,.7))}", ".shf-plasma .shT{background-image:linear-gradient(90deg,#ff2dd2,#7a5cff,#00e5ff,#2bff88,#ffe36b,#ff2dd2);background-size:400% 100%;animation:shS4 2.2s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,45,210,.6))}", ".shf-liquidgold .shT{background-image:linear-gradient(100deg,#7a4b00 0,#ffd36b 18%,#fff6c0 30%,#ffd36b 42%,#9c6400 60%,#ffd36b 78%,#fff6c0 90%,#7a4b00 100%);animation:shS3 3.2s linear infinite;filter:drop-shadow(0 0 .35em rgba(255,194,51,.55)) drop-shadow(0 .05em 0 rgba(90,50,0,.7))}", ".shf-sakurabloom .shT{background-image:linear-gradient(100deg,#ffc2dc,#fff,#ff8fbf,#ffd9ea,#ffc2dc);animation:shS3 4s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,130,190,.6))}", ".shf-neontokyo .shT{background:none;color:#fff;-webkit-text-fill-color:#fff;text-shadow:0 0 .08em #fff,0 0 .3em #ff2dd2,0 0 .8em #ff2dd2,.05em .05em 0 #00e5ff;animation:shNeon 4s steps(1) infinite}", ".shf-hologram .shT{background:none;color:#aef6ff;-webkit-text-fill-color:#aef6ff;text-shadow:-.035em 0 rgba(255,0,110,.75),.035em 0 rgba(0,255,255,.8),0 0 .4em rgba(0,229,255,.7);animation:shHol 3.2s steps(1) infinite}", ".shf-hologram::after{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.3) 0 1px,transparent 1px .2em);animation:shScan 1.4s linear infinite;pointer-events:none}", ".shf-thunderfx .shT{background:none;color:#e8f4ff;-webkit-text-fill-color:#e8f4ff;text-shadow:0 0 .15em #fff,0 0 .5em #4aa3ff,0 0 1em #2f7dff;animation:shThu 2.8s steps(1) infinite}", ".shf-infernofx .shT{background-image:linear-gradient(0deg,#b81408 0,#ff4a12 28%,#ff9a1f 55%,#ffe27a 80%,#fff6c0 100%);background-size:100% 220%;animation:shFlame 1.1s ease-in-out infinite alternate;filter:drop-shadow(0 0 .3em rgba(255,90,20,.8))}", ".shf-royalvelvet .shT{background-image:linear-gradient(100deg,#5b1a8a 0,#a35cff 18%,#ffd36b 36%,#fff6c0 44%,#ffd36b 52%,#a35cff 70%,#5b1a8a 100%);animation:shS3 3.6s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,194,51,.6))}", ".shf-royalvelvet::before,.shf-emperor::before{content:\"\\1F451\";position:absolute;left:-.15em;top:-.85em;font-size:.7em;animation:shBob2 2.4s ease-in-out infinite;transform:rotate(-12deg)}", ".shf-jadedragon .shT{background-image:linear-gradient(100deg,#0b6b3a,#35e08f 20%,#e8ffd0 30%,#ffd36b 42%,#35e08f 56%,#0b6b3a 70%,#9bffd0 85%,#0b6b3a);animation:shS3 3.4s linear infinite;filter:drop-shadow(0 0 .35em rgba(40,220,140,.6))}", ".shf-galaxytext .shT{background-image:radial-gradient(1px 1px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 40% 70%,#fff,transparent),radial-gradient(1.2px 1.2px at 65% 25%,#fff,transparent),radial-gradient(1px 1px at 85% 60%,#fff,transparent),linear-gradient(100deg,#3a8bff,#9a5cff 25%,#ff4de0 50%,#52e0ff 75%,#3a8bff);background-size:auto,auto,auto,auto,300% 100%;animation:shGal 4s linear infinite;filter:drop-shadow(0 0 .4em rgba(150,70,255,.7))}", ".shf-voidwalker .shT{background:none;color:#12001f;-webkit-text-fill-color:#12001f;-webkit-text-stroke:.03em #b46bff;animation:shVoid 2.6s ease-in-out infinite alternate}", ".shf-celestialfx .shT{background-image:linear-gradient(100deg,#fff,#cfe4ff 20%,#ffe9a8 34%,#fff 48%,#bcd8ff 64%,#ffe9a8 80%,#fff);animation:shS3 3s linear infinite;filter:drop-shadow(0 0 .35em rgba(255,255,255,.8)) drop-shadow(0 0 .9em rgba(120,170,255,.6))}", ".shf-diamondprism .shT{background-image:linear-gradient(110deg,#fff 0,#9ff4ff 14%,#d6b3ff 28%,#fff 42%,#a9ffd9 56%,#ffd1f3 70%,#9ff4ff 84%,#fff 100%);animation:shS3 2.8s linear infinite;filter:drop-shadow(0 0 .35em rgba(120,230,255,.7)) drop-shadow(0 0 .08em #fff)}", ".shf-emperor .shT{background-image:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%),linear-gradient(100deg,#7a4b00,#ffd36b 20%,#fff6c0 32%,#ffd36b 44%,#c9831a 60%,#ffd36b 76%,#7a4b00);background-size:250% 100%,300% 100%;animation:shEmp 3s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,194,51,.9)) drop-shadow(0 0 .8em rgba(160,60,255,.6))}", ".shbn-sakuranight{background:linear-gradient(180deg,#1a0a3a,#7a2a7a 60%,#ff9f8a)!important}", ".shbn-sakuranight::before{background-image:radial-gradient(circle,#ffc2dc 0 2px,transparent 3px),radial-gradient(circle,#fff 0 1.5px,transparent 2.5px);background-size:2.2rem 2.2rem,3.1rem 3.1rem;animation:shBnFall 6s linear infinite}", ".shbn-sakuranight::after{background:radial-gradient(circle at 82% 28%,#fff0f6 0 9%,rgba(255,200,230,.35) 10%,transparent 32%)}", "@keyframes shBnFall{from{background-position:0 0,0 0}to{background-position:-1rem 2.2rem,-.6rem 3.1rem}}", ".shbn-neoncity{background:linear-gradient(180deg,#0b0520,#3a0a5a)!important}", ".shbn-neoncity::before{background:repeating-linear-gradient(90deg,rgba(255,45,210,.55) 0 .22rem,transparent .22rem 1.1rem);-webkit-mask:linear-gradient(0deg,#000,transparent 70%);mask:linear-gradient(0deg,#000,transparent 70%);animation:shPulse 1.8s ease-in-out infinite alternate}", ".shbn-neoncity::after{background:linear-gradient(180deg,transparent 40%,rgba(0,229,255,.3) 50%,transparent 60%);background-size:100% 220%;animation:shScanY 3s linear infinite}", "@keyframes shScanY{from{background-position:0 100%}to{background-position:0 -100%}}", ".shbn-dragonfire{background:#2a0606!important}", ".shbn-dragonfire::before{background:radial-gradient(ellipse at 50% 120%,#ff6a1a,transparent 62%),radial-gradient(ellipse at 18% 130%,#ffd23a,transparent 50%),radial-gradient(ellipse at 85% 125%,#ff3a1a,transparent 52%);animation:shPulse 1.1s ease-in-out infinite alternate}", ".shbn-dragonfire::after{background:linear-gradient(100deg,transparent 40%,rgba(255,220,120,.4) 50%,transparent 60%);background-size:250% 100%;animation:shShim 3s linear infinite}", ".shbn-galaxybn{background:radial-gradient(ellipse at 50% 30%,#2a0a5a,#05030f 75%)!important}", ".shbn-galaxybn::before{background:radial-gradient(ellipse at 30% 40%,rgba(154,92,255,.55),transparent 55%),radial-gradient(ellipse at 75% 60%,rgba(255,77,224,.45),transparent 55%);animation:shPulse 3.2s ease-in-out infinite alternate}", ".shbn-galaxybn::after{background-image:radial-gradient(1.5px 1.5px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 28% 70%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 47% 22%,#ffe39a,transparent),radial-gradient(1px 1px at 63% 62%,#fff,transparent),radial-gradient(1.5px 1.5px at 82% 38%,#ffd1f3,transparent);animation:shPulse 2s ease-in-out infinite alternate}", ".shbn-storm{background:linear-gradient(180deg,#07102a,#1a2850)!important}", ".shbn-storm::before{background:radial-gradient(ellipse at 25% 0,#3a4a7a,transparent 55%),radial-gradient(ellipse at 75% 0,#2a3a66,transparent 55%)}", ".shbn-storm::after{background:rgba(190,230,255,.7);opacity:0;animation:shFlashB 5s steps(1) infinite}", "@keyframes shFlashB{0%{opacity:0}6%{opacity:.7}8%{opacity:0}10%{opacity:.5}12%{opacity:0}100%{opacity:0}}", ".shbn-lava{background:linear-gradient(180deg,#1a0500,#5a1200)!important}", ".shbn-lava::before{background:radial-gradient(circle at 20% 115%,#ff7a1a 0 34%,transparent 35%),radial-gradient(circle at 68% 125%,#ffd23a 0 30%,transparent 31%),radial-gradient(circle at 92% 110%,#ff4a12 0 26%,transparent 27%);animation:shPulse 2s ease-in-out infinite alternate}", ".shbn-deepocean{background:linear-gradient(180deg,#02255a,#0a6fb8)!important}", ".shbn-deepocean::before{background:repeating-linear-gradient(100deg,rgba(255,255,255,.14) 0 .6rem,transparent .6rem 1.5rem);background-size:200% 100%;animation:shShim 6s linear infinite}", ".shbn-deepocean::after{background:linear-gradient(0deg,rgba(120,220,255,.35),transparent 50%)}", ".shbn-snow{background:linear-gradient(180deg,#0d1b3a,#2a4a7a)!important}", ".shbn-snow::before{background-image:radial-gradient(circle,#fff 0 1.6px,transparent 2.6px),radial-gradient(circle,#dbeaff 0 1px,transparent 2px);background-size:1.8rem 1.8rem,2.7rem 2.7rem;animation:shBnFall 7s linear infinite}", ".shbn-legendgold{background:linear-gradient(135deg,#5a3a00,#c8921a 40%,#ffe9a0 55%,#c8921a 70%,#5a3a00)!important}", ".shbn-legendgold::before{background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.6) 50%,transparent 60%);background-size:250% 100%;animation:shShim 2.8s linear infinite}", ".shbn-cyberbn{background:#060a1a!important}", ".shbn-cyberbn::before{background:repeating-linear-gradient(135deg,rgba(255,226,0,.2) 0 .5rem,transparent .5rem 1rem),repeating-linear-gradient(0deg,rgba(0,229,255,.25) 0 1px,transparent 1px 1rem);background-size:200% 100%,auto;animation:shShim 5s linear infinite}", ".shbn-cyberbn::after{background:linear-gradient(180deg,transparent 42%,rgba(255,226,0,.3) 50%,transparent 58%);background-size:100% 220%;animation:shScanY 2.4s linear infinite}", ".shSaver .shBnT::before,.shSaver .shBnT::after{animation:none!important}", ".shExt .shWing{position:absolute;top:calc(var(--s)*.05);width:calc(var(--s)*.52);height:calc(var(--s)*.62);background:linear-gradient(160deg,#fff,#cfe4ff 60%,rgba(190,215,255,0));filter:drop-shadow(0 0 calc(var(--s)*.08) rgba(190,220,255,.9))}", ".shExt .shWing.l{left:calc(var(--s)*-.4);clip-path:polygon(100% 20%,70% 0,40% 15%,30% 40%,5% 45%,25% 62%,10% 85%,45% 80%,100% 100%);transform-origin:100% 60%;animation:shFlap 1.6s ease-in-out infinite alternate}", ".shExt .shWing.r{right:calc(var(--s)*-.4);clip-path:polygon(0 20%,30% 0,60% 15%,70% 40%,95% 45%,75% 62%,90% 85%,55% 80%,0 100%);transform-origin:0 60%;animation:shFlapR 1.6s ease-in-out infinite alternate}", "@keyframes shFlap{from{transform:rotate(8deg)}to{transform:rotate(-14deg)}}", "@keyframes shFlapR{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}", ".shExt .shSat{position:absolute;inset:calc(var(--s)*-.14);animation:shSpin 6s linear infinite}", ".shExt .shSatO{position:absolute;inset:0;transform:rotate(var(--r))}", ".shExt .shSatO i{position:absolute;left:50%;top:0;width:calc(var(--s)*.14);height:calc(var(--s)*.14);margin:calc(var(--s)*-.07) 0 0 calc(var(--s)*-.07);border-radius:22%;background:var(--c);box-shadow:0 0 calc(var(--s)*.08) var(--c)}", ".shExt .shPet{position:absolute;top:-8%;width:calc(var(--s)*.11);height:calc(var(--s)*.075);background:#ffb3d3;border-radius:70% 0 70% 0;opacity:0;animation:shPetF 4s linear infinite}", "@keyframes shPetF{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:1}100%{transform:translate(calc(var(--s)*.25),calc(var(--s)*1.15)) rotate(300deg);opacity:0}}", ".shExt .shStorm{position:absolute;left:50%;top:calc(var(--s)*-.3);width:calc(var(--s)*.74);height:calc(var(--s)*.3);margin-left:calc(var(--s)*-.37);background:radial-gradient(circle at 28% 62%,#6b7aa8 0 27%,transparent 28%),radial-gradient(circle at 52% 45%,#8d9cc6 0 33%,transparent 34%),radial-gradient(circle at 78% 62%,#6b7aa8 0 26%,transparent 27%);animation:shBob 3s ease-in-out infinite}", ".shExt .shStorm::after{content:\"\";position:absolute;left:46%;top:68%;width:12%;height:75%;background:#ffe36b;clip-path:polygon(60% 0,0 55%,40% 55%,20% 100%,100% 40%,55% 40%);filter:drop-shadow(0 0 4px #ffe36b);animation:shBolt 2.4s steps(1) infinite}", "@keyframes shBolt{0%{opacity:0}10%{opacity:1}14%{opacity:0}18%{opacity:1}22%{opacity:0}100%{opacity:0}}", ".shExt .shFl{position:absolute;bottom:90%;width:calc(var(--s)*.15);height:calc(var(--s)*.28);background:linear-gradient(0deg,#ff4a12,#ffb21f 55%,#fff3a0);border-radius:50% 50% 50% 50%/65% 65% 35% 35%;transform-origin:50% 100%;animation:shFlm .5s ease-in-out infinite alternate}", "@keyframes shFlm{from{transform:scale(1,1) rotate(-5deg)}to{transform:scale(.88,1.2) rotate(6deg)}}", ".lgCard{position:relative;width:100%;height:5.2rem;border-radius:.7rem;overflow:hidden;display:flex;align-items:center;gap:.55rem;padding:.4rem .65rem;color:#fff;text-align:left;background:linear-gradient(135deg,var(--c1,#ffc233),var(--c2,#b46bff));border:1px solid rgba(255,255,255,.45);box-shadow:0 0 .9rem rgba(255,255,255,.12)}", ".lgCard::before{content:\"\";position:absolute;inset:-70%;background:conic-gradient(rgba(255,255,255,0),rgba(255,255,255,.4),rgba(255,255,255,0) 30%,rgba(255,255,255,.22) 60%,rgba(255,255,255,0));animation:shSpin 7s linear infinite;mix-blend-mode:overlay;pointer-events:none}", ".lgCard::after{content:\"\";position:absolute;inset:0;background:linear-gradient(100deg,transparent 38%,rgba(255,255,255,.5) 50%,transparent 62%);background-size:250% 100%;animation:shShim 3.4s linear infinite;pointer-events:none}", ".lgEm{position:relative;z-index:1;font-size:2.4rem;line-height:1;filter:drop-shadow(0 0 .5rem rgba(255,255,255,.9));animation:shBob 3s ease-in-out infinite}", ".lgTx{position:relative;z-index:1;min-width:0}", ".lgTx b{display:block;font-size:.85rem;letter-spacing:.12em;text-shadow:0 1px 5px rgba(0,0,0,.65)}", ".lgTx small{display:block;font-size:.55rem;letter-spacing:.12em;opacity:.92;text-shadow:0 1px 4px rgba(0,0,0,.6)}", ".shRow .lgCard{height:4.2rem;justify-content:center;padding:0}.shRow .lgTx{display:none}.shRow .lgEm{font-size:2rem}", ".shDet .lgCard{height:8rem;flex-direction:column;justify-content:center;text-align:center;gap:.2rem}.shDet .lgEm{font-size:3.4rem}", ".lgBar .lgCard{height:3.6rem}.lgBar{margin:.5rem .5rem 0}", ".lgSt{display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap;margin:.2rem 0}.lgSt span{font-size:.62rem;font-weight:900;letter-spacing:.08em;border:1px solid var(--ln,#24407e);border-radius:.5rem;padding:.2rem .5rem}", ".shCard.shMy{border-color:#ff4d6d;box-shadow:0 0 1rem rgba(255,77,109,.5)}", ".shSaver .lgCard::before,.shSaver .lgCard::after,.shSaver .lgEm,.shSaver .shExt *{animation:none!important}", ".shbn-sunsetbn{background:linear-gradient(180deg,#2b1055,#d4506b 62%,#ffb36b)!important}", ".shbn-sunsetbn::before{background:radial-gradient(circle at 50% 100%,rgba(255,240,170,.75) 0 14%,transparent 40%)}", ".shbn-aurorabn{background:linear-gradient(180deg,#030b1f,#0a2a3a)!important}", ".shbn-aurorabn::before{background:linear-gradient(100deg,transparent 0 15%,rgba(80,255,180,.4) 32%,rgba(130,120,255,.4) 55%,transparent 75%);background-size:200% 100%;animation:shShim 8s linear infinite}", ".shbn-sakurabn{background:linear-gradient(180deg,#2a0f2e,#6b2a55)!important}", ".shbn-sakurabn::before{background-image:radial-gradient(circle,#ffc2dc 0 1.8px,transparent 2.8px),radial-gradient(circle,#fff0f6 0 1px,transparent 2px);background-size:2rem 2rem,3rem 3rem;animation:shBnFall 9s linear infinite}", ".shbn-matrixbn{background:#000a04!important}", ".shbn-matrixbn::before{background-image:repeating-linear-gradient(90deg,rgba(0,255,110,.32) 0 2px,transparent 2px .9rem),repeating-linear-gradient(0deg,rgba(0,255,110,.22) 0 .45rem,transparent .45rem 1rem);background-size:auto,auto;animation:shBnFall 4s linear infinite}", ".shbn-goldrushbn{background:linear-gradient(135deg,#3a2600,#b8860b 50%,#3a2600)!important}", ".shbn-goldrushbn::before{background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);background-size:250% 100%;animation:shShim 2.8s linear infinite}"].join('');
var stEl=document.createElement('style');stEl.textContent=CSS;document.head.appendChild(stEl);
function motion(){document.documentElement.classList.toggle('shSaver',!!(TCA.ST&&TCA.ST.motion==='saver'))}
motion();

/* ====================================================================== border descriptors
   b: bands (conic gradients, spin seconds, rev), o: orbiting groups (n dots, sz = x ring thickness, shape S/D/Q/P, cols, spin, tw twinkle), hc: halo colour, pulse/flick: halo animation */
var CUBE6=['#f4f4f4','#e8283a','#1ed760','#ffd500','#ff7a1a','#1f6fff'];
var BD={
 bronze:{b:[{g:'conic-gradient(#7a4217,#e0a064,#7a4217 30%,#c9803f 55%,#7a4217 80%,#7a4217)'}],hc:'rgba(205,127,50,.3)'},
 silver:{b:[{g:'conic-gradient(#8591a8,#f6f8fc,#8591a8 30%,#d7deea 55%,#8591a8 80%,#8591a8)'}],hc:'rgba(205,220,245,.3)'},
 tca:{b:[{g:'conic-gradient(from 20deg,#ffc233,#ffe08a 18%,#ffc233 36%,#3d8bff 55%,#8cc0ff 72%,#3d8bff 88%,#ffc233)'}],hc:'rgba(61,139,255,.4)'},
 emerald:{b:[{g:'conic-gradient(#0b6b3a,#35e08f 16%,#0b6b3a 34%,#9bffd0 48%,#0b6b3a 62%,#1fae66 82%,#0b6b3a)'}],hc:'rgba(40,220,140,.45)'},
 starlight:{hc:'rgba(70,110,255,.6)',pulse:2.4,b:[{g:'conic-gradient(#07124a,#2c4fe0 18%,#0a1a66 32%,#ffd36b 50%,#0a1a66 62%,#3a63ff 82%,#07124a)',sp:14}],
   o:[{n:9,sz:1.9,sh:'S',cols:['#ffffff','#ffe39a','#cfe0ff'],sp:11,tw:1},{n:7,sz:.8,sh:'D',cols:['#fff','#9fc0ff'],sp:17,rev:1,tw:1}]},
 aurora:{hc:'rgba(40,255,190,.5)',pulse:2.2,b:[{g:'conic-gradient(#00ff9d,#19d3ff 25%,#9a5cff 50%,#19d3ff 75%,#00ff9d)',sp:6},{g:'conic-gradient(#9a5cff,transparent 30%,#00ff9d 55%,transparent 80%,#9a5cff)',sp:9,rev:1,op:.7}]},
 golden:{hc:'rgba(255,190,40,.55)',pulse:2,b:[{g:'conic-gradient(#7a5200,#ffd36b 15%,#fff6c0 25%,#ffd36b 35%,#7a5200 55%,#b87a08 75%,#7a5200)',sp:4}],
   o:[{n:5,sz:1.5,sh:'S',cols:['#fffbe0','#ffe9a0'],sp:7,tw:1}]},
 fire:{hc:'rgba(255,90,20,.6)',pulse:.9,b:[{g:'conic-gradient(#b81408,#ff6a1a 20%,#ffd23a 35%,#ff6a1a 50%,#b81408 65%,#ff4a12 85%,#b81408)',sp:2.6}],
   o:[{n:7,sz:1,sh:'D',cols:['#ffd23a','#ff8a1f','#fff0a0'],sp:3.4,tw:1,tws:.9}]},
 frost:{hc:'rgba(120,200,255,.55)',b:[{g:'conic-gradient(#e8f6ff,#6fb7ff 20%,#bfe6ff 40%,#ffffff 52%,#6fb7ff 72%,#e8f6ff)',sp:9}],
   o:[{n:8,sz:1.3,sh:'S',cols:['#fff','#cdeaff'],sp:13,tw:1}]},
 neon:{hc:'rgba(0,229,255,.75)',pulse:.8,b:[{g:'conic-gradient(#00e5ff,#7a5cff 35%,#ff2dd2 65%,#00e5ff)',sp:7}]},
 rainbow:{hc:'rgba(255,255,255,.2)',b:[{g:'conic-gradient(#ff4d6d,#ffb41f,#f4ff4d,#2bff88,#3dd5ff,#8a6bff,#ff4dd2,#ff4d6d)',sp:3}]},
 galaxy:{hc:'rgba(150,70,255,.6)',pulse:3,b:[{g:'conic-gradient(#12033a,#6a2cff 22%,#ff4de0 40%,#2a1a8a 60%,#6a2cff 80%,#12033a)',sp:10},{g:'conic-gradient(transparent,#3a8bff 25%,transparent 50%,#ff4de0 75%,transparent)',sp:16,rev:1,op:.6}],
   o:[{n:10,sz:.7,sh:'D',cols:['#fff','#d8c4ff'],sp:12,tw:1},{n:3,sz:1.5,sh:'D',cols:['#ff7ad9','#52e0ff','#ffd36b'],sp:20,rev:1}]},
 lightning:{hc:'rgba(110,190,255,.65)',flick:1,b:[{g:'conic-gradient(#0a1a4a,#16327a)',st:1},{g:'conic-gradient(transparent 0 8%,#bfe9ff 12%,#fff 14%,transparent 19% 48%,#7fd0ff 53%,#fff 55%,transparent 60% 100%)',sp:1.7}]},
 cube:{hc:'rgba(61,139,255,.3)',b:[{g:'conic-gradient(#0b1536,#1b2d66,#0b1536)',st:1}],o:[{n:6,sz:1.55,sh:'Q',cols:CUBE6,sp:8,seq:1}]},
 sakura:{hc:'rgba(255,150,200,.45)',b:[{g:'conic-gradient(#ffd0e4,#ff8fbf 30%,#fff0f6 50%,#ff8fbf 75%,#ffd0e4)',sp:22}],
   o:[{n:7,sz:1.6,sh:'P',cols:['#ffc2dc','#ff9ec8','#fff'],sp:12,tw:1,tws:3},{n:5,sz:1.1,sh:'P',cols:['#ffb3d3','#fff'],sp:19,rev:1,tw:1,tws:3.4}]},
 diamond:{hc:'rgba(160,235,255,.55)',b:[{g:'conic-gradient(#ffffff 0 12%,#7fe3ff 0 25%,#d6f6ff 0 37%,#3fb8ee 0 50%,#ffffff 0 62%,#9ae9ff 0 75%,#4cc6f5 0 87%,#e6fbff 0)',sp:6}],
   o:[{n:6,sz:1.7,sh:'S',cols:['#fff','#bff3ff'],sp:9,rev:1,tw:1}]},
 ocean:{hc:'rgba(40,160,255,.5)',pulse:2.6,b:[{g:'conic-gradient(#043a7a,#18b4ff 25%,#2fe6d0 45%,#18b4ff 65%,#043a7a)',sp:7}],o:[{n:5,sz:.9,sh:'D',cols:['#fff','#bff0ff'],sp:10,rev:1,tw:1}]}
};

/* ====================================================================== items */
var RAR={C:{n:'COMMON',r:'159,176,214'},R:{n:'RARE',r:'77,163,255'},E:{n:'EPIC',r:'180,107,255'},L:{n:'LEGEND',r:'255,194,51'}};
var ITEMS=[];
function I(kind,id,name,rar,desc,q){ITEMS.push({id:id,kind:kind,name:name,rar:rar,desc:desc,q:q})}
var Q={free:{t:'free'}};
function qn(v){return{t:'n',v:v}}
/* borders */
I('border','bronze','BRONZE','C','A simple bronze ring. Your free starter gift.',Q.free);
I('border','silver','SILVER','C','A polished silver ring.',qn(10));
I('border','tca','TCA GOLD & BLUE','C','The academy colours, gold and blue.',qn(20));
I('border','emerald','EMERALD','C','A glossy green gem ring.',qn(50));
I('border','starlight','STARLIGHT','E','Twinkling stars orbit around your avatar in a deep blue and gold glow.',qn(30));
I('border','golden','GOLDEN HALO','R','A shimmering golden halo with drifting sparkles.',{t:'day',v:20});
I('border','frost','FROST','R','Icy blue light with falling snow crystals.',{t:'streak',v:3});
I('border','fire','FIRE RING','R','A burning ring with flying embers.',{t:'sub',v:45000});
I('border','neon','NEON PULSE','R','A pulsing cyan and magenta neon tube.',{t:'pn',p:'222',v:25});
I('border','ocean','OCEAN WAVE','R','Deep blue water flowing around you.',{t:'time',v:1800});
I('border','sakura','SAKURA','R','Pink petals drifting around a soft ring.',{t:'pn',p:'pyra',v:25});
I('border','aurora','AURORA','E','Northern lights flowing in green, blue and purple.',qn(100));
I('border','rainbow','RAINBOW SPIN','E','All the colours of the cube spinning fast.',{t:'puz',v:6});
I('border','cube','CUBE SPIN','E','Six cube-coloured stickers orbit your avatar.',qn(250));
I('border','lightning','LIGHTNING','E','Electric arcs crack around the ring.',{t:'sub',v:20000});
I('border','diamond','DIAMOND','L','A faceted diamond ring with bright sparkles.',qn(500));
I('border','galaxy','GALAXY','L','A violet nebula with planets and stars in orbit.',qn(1000));
/* name effects */
I('effect','glow','GOLD GLOW','C','Your name glows gold.',{t:'name'});
I('effect','ice','ICE TEXT','C','Frosty white and blue name.',{t:'n',v:40});
I('effect','neon','NEON BLUE','R','A bright blue neon sign name.',{t:'ach',v:3});
I('effect','shimmer','SHIMMER','R','A shine sweeps across your name.',{t:'streak',v:7});
I('effect','fire','FIRE TEXT','R','Your name burns from yellow to red.',{t:'ao5',v:30000});
I('effect','rainbow','RAINBOW','E','Your name flows through every colour.',{t:'ach',v:10});
I('effect','glitch','GLITCH','E','A digital glitch on your name.',{t:'clean',v:25});
/* banners */
I('banner','royal','ROYAL','C','Blue and gold profile card.',{t:'logo'});
I('banner','sunset','SUNSET','C','Purple to orange sunset.',qn(15));
I('banner','cubes','CUBE PATTERN','C','Cube stickers across the card.',{t:'puz',v:3});
I('banner','grid','NEON GRID','R','A retro neon grid.',{t:'day',v:30});
I('banner','stars','STARFIELD','R','Twinkling night sky.',qn(75));
I('banner','aurora','AURORA SKY','E','Soft northern lights behind your name.',{t:'streak',v:14});
I('banner','matrix','CODE RAIN','E','Green algorithm lines.',qn(300));
/* titles */
I('title','t1','ROOKIE CUBER','C','A title under your name.',qn(5));
I('title','t2','PYRAMINX FAN','R','For pyramid lovers.',{t:'pn',p:'pyra',v:25});
I('title','t3','PUZZLE HOPPER','R','You try every puzzle.',{t:'puz',v:6});
I('title','t4','ALGORITHM NERD','R','Practice makes algorithms.',qn(150));
I('title','t5','SPEEDSTER','R','Fast hands.',{t:'sub',v:20000});
I('title','t6','UNBREAKABLE','E','No DNF in sight.',{t:'clean',v:50});
I('title','t7','CFOP PRO','E','Consistent and quick.',{t:'ao5',v:20000});
I('title','t8','ROUX MASTER','E','A long streak of dedication.',{t:'streak',v:14});
I('title','t9','ZB WIZARD','L','The last-layer wizard.',qn(750));
I('title','t10','LEGEND OF THE ACADEMY','L','The highest honour.',qn(2000));
/* extras */
I('extra','sparkle','SPARKLE AURA','R','Stars twinkle around your avatar.',qn(40));
I('extra','angel','ANGEL HALO','E','A glowing halo above your head.',{t:'ach',v:15});
I('extra','crown','GOLD CROWN','L','A crown floating over your avatar.',{t:'streak',v:30});
/* ====================================================================== v2.15: more borders / legends / effects (see CSS above) */
RAR.M={n:'MYTHIC',r:'255,77,109'};
Object.assign(BD,{
 ruby:{b:[{g:'conic-gradient(#5a0614,#ff3a5a 18%,#8a0c24 34%,#ffb0bf 48%,#8a0c24 62%,#ff2a4a 82%,#5a0614)',sp:9}],hc:'rgba(255,50,90,.5)'},
 sapphire:{b:[{g:'conic-gradient(#06134a,#2f6bff 18%,#0a1f7a 34%,#a8c8ff 48%,#0a1f7a 62%,#3a7bff 82%,#06134a)',sp:9}],hc:'rgba(60,120,255,.5)'},
 amethyst:{b:[{g:'conic-gradient(#2a0a52,#a35cff 18%,#4a1a8a 34%,#e0c4ff 48%,#4a1a8a 62%,#9a4cff 82%,#2a0a52)',sp:9}],hc:'rgba(160,90,255,.5)',pulse:2.6},
 toxic:{hc:'rgba(120,255,60,.6)',pulse:1.2,b:[{g:'conic-gradient(#0a3a05,#7aff2a 25%,#0a3a05 50%,#c8ff5a 75%,#0a3a05)',sp:5}],o:[{n:6,sz:1,sh:'D',cols:['#d8ff7a','#7aff2a','#fff'],sp:7,rev:1,tw:1}]},
 sunburst:{hc:'rgba(255,170,30,.65)',pulse:1.1,b:[{g:'conic-gradient(#ff7a00,#ffe27a 12%,#ff7a00 25%,#ffe27a 37%,#ff7a00 50%,#ffe27a 62%,#ff7a00 75%,#ffe27a 87%,#ff7a00)',sp:3.4},{g:'conic-gradient(transparent,#fff 8%,transparent 16% 50%,#fff 58%,transparent 66%)',sp:2.2,rev:1,op:.6}],o:[{n:8,sz:1.2,sh:'S',cols:['#fff6c0','#ffd36b'],sp:6,tw:1}]},
 moonlight:{hc:'rgba(170,200,255,.5)',pulse:3,b:[{g:'conic-gradient(#0a1230,#8aa4e8 25%,#dfe9ff 40%,#8aa4e8 55%,#0a1230 80%)',sp:16}],o:[{n:7,sz:1.3,sh:'S',cols:['#fff','#cfe0ff','#ffe9a8'],sp:14,tw:1},{n:3,sz:2,sh:'D',cols:['#eef4ff'],sp:24,rev:1}]},
 thunder:{hc:'rgba(170,110,255,.7)',flick:1,b:[{g:'conic-gradient(#12082e,#2a1060)',st:1},{g:'conic-gradient(transparent 0 6%,#e0c4ff 10%,#fff 12%,transparent 17% 36%,#b88aff 40%,#fff 42%,transparent 47% 70%,#c9a0ff 74%,#fff 76%,transparent 81% 100%)',sp:1.3}],o:[{n:4,sz:1.1,sh:'S',cols:['#fff','#d8b8ff'],sp:4,tw:1,tws:.8}]},
 cyber:{hc:'rgba(255,226,0,.5)',flick:1,b:[{g:'conic-gradient(#ffe200 0 10%,#0b0f2a 0 20%,#00e5ff 0 30%,#0b0f2a 0 40%,#ffe200 0 50%,#0b0f2a 0 60%,#00e5ff 0 70%,#0b0f2a 0 80%,#ffe200 0 90%,#0b0f2a 0)',sp:5}],o:[{n:6,sz:1.2,sh:'Q',cols:['#ffe200','#00e5ff'],sp:7,rev:1,tw:1}]},
 koi:{hc:'rgba(255,140,60,.45)',pulse:2.8,b:[{g:'conic-gradient(#ff7a1a,#fff 18%,#ff7a1a 30%,#1a1a1a 42%,#ff7a1a 54%,#fff 70%,#ff7a1a)',sp:12}],o:[{n:3,sz:2,sh:'D',cols:['#ff8a2a','#fff','#ff5a1a'],sp:9},{n:6,sz:.8,sh:'D',cols:['#bfe9ff','#fff'],sp:15,rev:1,tw:1}]},
 prism:{hc:'rgba(255,255,255,.35)',pulse:2,b:[{g:'conic-gradient(#ff4d6d,#ffb41f,#f4ff4d,#2bff88,#3dd5ff,#8a6bff,#ff4dd2,#ff4d6d)',sp:3},{g:'conic-gradient(#fff,transparent 20%,#fff 40%,transparent 60%,#fff 80%,transparent)',sp:6,rev:1,op:.5}],o:[{n:8,sz:1.5,sh:'S',cols:['#fff','#ffe9a8','#cfeaff'],sp:8,tw:1}]},
 phoenix:{hc:'rgba(255,110,20,.7)',pulse:.9,b:[{g:'conic-gradient(#8a0a05,#ff4a12 14%,#ffb21f 28%,#fff3a0 36%,#ff6a1a 50%,#b81408 64%,#ff9a1f 80%,#8a0a05)',sp:2.4},{g:'conic-gradient(transparent,#ffd23a 25%,transparent 50%,#ff5a1a 75%,transparent)',sp:4,rev:1,op:.7}],o:[{n:9,sz:1.1,sh:'D',cols:['#fff0a0','#ffb21f','#ff6a1a'],sp:3.2,tw:1,tws:.9},{n:4,sz:2,sh:'S',cols:['#fff3a0','#ffd23a'],sp:5.5,rev:1,tw:1}]},
 dragon:{hc:'rgba(40,230,140,.6)',pulse:1.8,b:[{g:'conic-gradient(#06361c,#2fe08a 16%,#06361c 30%,#ffd36b 42%,#06361c 54%,#1fae66 72%,#e8ffd0 82%,#06361c)',sp:6},{g:'conic-gradient(transparent,#ffd36b 20%,transparent 45%,#9bffd0 70%,transparent)',sp:9,rev:1,op:.6}],o:[{n:6,sz:1.5,sh:'D',cols:['#ffd36b','#9bffd0'],sp:8,tw:1},{n:3,sz:2.2,sh:'S',cols:['#fff6c0'],sp:12,rev:1,tw:1}]},
 void:{hc:'rgba(140,60,255,.7)',pulse:2,b:[{g:'conic-gradient(#000,#3a0a7a 20%,#000 38%,#8a3cff 52%,#000 66%,#2a0a5a 84%,#000)',sp:7},{g:'conic-gradient(transparent,#b46bff 15%,transparent 35% 60%,#6a2cff 75%,transparent)',sp:3.5,rev:1,op:.8}],o:[{n:8,sz:.8,sh:'D',cols:['#d8b8ff','#8a3cff'],sp:5,rev:1,tw:1},{n:3,sz:1.8,sh:'D',cols:['#1a0033'],sp:9}]},
 celestial:{hc:'rgba(255,240,200,.7)',pulse:2.2,b:[{g:'conic-gradient(#fff6c0,#ffe9a8 14%,#bcd8ff 28%,#fff 42%,#ffe9a8 58%,#cfe4ff 72%,#fff6c0)',sp:12},{g:'conic-gradient(transparent,#fff 10%,transparent 20% 50%,#fff 60%,transparent 70%)',sp:5,rev:1,op:.7}],o:[{n:10,sz:1.7,sh:'S',cols:['#fff','#ffe9a8','#cfe4ff'],sp:10,tw:1},{n:5,sz:2.3,sh:'S',cols:['#fffbe0'],sp:17,rev:1,tw:1}]},
 inferno:{hc:'rgba(255,60,10,.8)',pulse:.7,b:[{g:'conic-gradient(#1a0000,#ff2a0a 14%,#ff9a1f 28%,#ffe27a 34%,#ff2a0a 48%,#2a0000 62%,#ff4a12 78%,#1a0000)',sp:1.8},{g:'conic-gradient(transparent,#ffd23a 20%,transparent 40%,#ff3a0a 70%,transparent)',sp:3,rev:1,op:.8},{g:'conic-gradient(transparent 0 30%,#fff 36%,transparent 42% 100%)',sp:1.2,op:.7}],o:[{n:12,sz:1.2,sh:'D',cols:['#fff0a0','#ffb21f','#ff4a12'],sp:2.6,tw:1,tws:.7},{n:5,sz:2.1,sh:'S',cols:['#fff3a0','#ffd23a'],sp:4.5,rev:1,tw:1}]}
});
var LG={
 lg_kitsune:['KITSUNE','NINE-TAILED SOLVER','\uD83E\uDD8A','#ff9a3c','#c2336b','Nine tails, nine algorithms.',[82,78,90]],
 lg_frostia:['FROSTIA','QUEEN OF THE ICE LAYER','\u2744\uFE0F','#7fd0ff','#3a4fd0','Calm hands, frozen nerves.',[76,95,84]],
 lg_blaze:['BLAZE','THE FLAME FINGERS','\uD83D\uDD25','#ff6a1a','#c01040','Burns through every scramble.',[94,70,66]],
 lg_luna:['LUNA','MOON PRINCESS','\uD83C\uDF19','#9fb4ff','#5a2a9a','She solves best at midnight.',[72,88,92]],
 lg_raiden:['RAIDEN','THUNDER CUBER','\u26A1','#ffe36b','#4a2ad0','Faster than the flash.',[97,72,70]],
 lg_phantom:['PHANTOM','THE SHADOW NINJA','\uD83E\uDD77','#6a5acd','#0b0b2a','Nobody sees the last layer.',[88,90,78]],
 lg_valkyrie:['VALKYRIE','SHIELD OF THE ACADEMY','\uD83D\uDEE1\uFE0F','#ffd36b','#7a2a5a','No DNF shall pass.',[78,97,80]],
 lg_samurai:['SAMURAI','BLADE OF CFOP','\u2694\uFE0F','#e8e8f4','#7a1030','One cut, one cross, one cube.',[85,86,88]],
 lg_oracle:['ORACLE','SEER OF ALGORITHMS','\uD83D\uDD2E','#d68cff','#2a1a7a','She saw your PLL before you did.',[70,80,99]],
 lg_ryujin:['RYUJIN','DRAGON GOD','\uD83D\uDC09','#35e08f','#0b4a6a','Scales of jade, hands of lightning.',[96,84,86]],
 lg_nova:['NOVA','STAR BORN','\uD83C\uDF20','#ffb3e8','#3a1a9a','Born from a supernova of practice.',[90,82,92]],
 lg_astra:['ASTRA','LORD OF THE COSMOS','\uD83C\uDF0C','#7a5cff','#ff4de0','The galaxy spins at her command.',[99,92,95]],
 lg_zero:['ZERO','THE FIRST CUBER','\uD83E\uDDCA','#00e5ff','#ff2dd2','Before the first scramble, there was Zero.',[99,99,99]],
 lg_emperor:['CUBE EMPEROR','RULER OF ALL PUZZLES','\uD83D\uDC51','#ffd36b','#a02ad0','Every cube bows to the Emperor.',[100,98,100]]};
var LGI=[['lg_kitsune','L',qn(300)],['lg_frostia','L',{t:'streak',v:20}],['lg_blaze','L',{t:'sub',v:14000}],['lg_luna','L',{t:'age',v:30}],['lg_raiden','L',{t:'ao5',v:15000}],['lg_phantom','L',{t:'clean',v:120}],['lg_valkyrie','L',{t:'items',v:35}],['lg_samurai','L',qn(1200)],['lg_oracle','L',{t:'ach',v:20}],['lg_ryujin','L',{t:'sub',v:11000}],['lg_nova','L',{t:'time',v:36000}],['lg_astra','M',{t:'tier',v:4}],['lg_zero','M',qn(3000)],['lg_emperor','M',{t:'items',v:70}]];
/* borders */
I('border','ruby','RUBY','R','A deep red gem ring.',qn(60));
I('border','sapphire','SAPPHIRE','R','A deep blue gem ring.',qn(90));
I('border','amethyst','AMETHYST','R','A glowing violet crystal ring.',{t:'day',v:35});
I('border','toxic','TOXIC GLOW','R','Radioactive green with floating bubbles.',{t:'clean',v:30});
I('border','sunburst','SUNBURST','E','A spinning sun with flying sparks.',{t:'streak',v:10});
I('border','moonlight','MOONLIGHT','E','Silver moonlight with drifting stars.',qn(400));
I('border','thunder','THUNDER GOD','E','Violet lightning cracking around you.',{t:'sub',v:15000});
I('border','cyber','CYBER GRID','E','Yellow and cyan cyber stripes.',{t:'ach',v:14});
I('border','koi','KOI POND','E','Orange and white koi swimming in circles.',{t:'pn',p:'222',v:100});
I('border','prism','PRISM','L','Rainbow light split by a crystal, with sparkles.',qn(1500));
I('border','phoenix','PHOENIX','L','A rising fire bird of flames and embers.',{t:'items',v:30});
I('border','dragon','DRAGON SCALE','L','Jade and gold dragon scales that glow.',{t:'sub',v:11000});
I('border','void','VOID','L','A black hole that bends the light.',{t:'tier',v:4});
I('border','celestial','CELESTIAL','L','Heavenly white and gold with big stars.',{t:'legends',v:3});
I('border','inferno','INFERNO','M','The hottest ring in the academy.',{t:'items',v:60});
/* name effects */
I('effect','chrome','CHROME','R','Shiny liquid metal with a moving reflection.',qn(120));
I('effect','plasma','PLASMA','R','Hot plasma colours flowing through your name.',{t:'streak',v:10});
I('effect','liquidgold','LIQUID GOLD','E','Molten gold that flows and sparkles.',qn(350));
I('effect','sakurabloom','SAKURA BLOOM','E','Pink petals fall around your name.',{t:'pn',p:'pyra',v:60});
I('effect','neontokyo','NEON TOKYO','E','A flickering pink and cyan night sign.',{t:'day',v:40});
I('effect','hologram','HOLOGRAM','E','A glitching hologram with scan lines.',{t:'ach',v:12});
I('effect','thunderfx','THUNDER','E','Your name flashes with lightning.',{t:'sub',v:16000});
I('effect','infernofx','INFERNO','E','Real flames climb through your name.',{t:'ao5',v:18000});
I('effect','royalvelvet','ROYAL VELVET','L','Purple velvet and gold with a floating crown.',qn(900));
I('effect','jadedragon','JADE DRAGON','L','Emerald and gold dragon light.',{t:'clean',v:100});
I('effect','galaxytext','GALAXY TEXT','L','A living galaxy inside your letters.',{t:'items',v:40});
I('effect','voidwalker','VOID WALKER','L','Dark matter with a pulsing purple edge.',{t:'age',v:60});
I('effect','celestialfx','CELESTIAL','L','Holy white light with glittering stars.',{t:'tier',v:3});
I('effect','diamondprism','DIAMOND PRISM','L','A diamond that splits light into every colour.',{t:'tier',v:4});
I('effect','emperor','EMPEROR','M','Gold, a crown, a royal glow. The most expensive name in the app.',{t:'items',v:80});
/* banners */
I('banner','sakuranight','SAKURA NIGHT','R','Petals falling under a pink moon.',qn(150));
I('banner','neoncity','NEON CITY','E','A rainy neon skyline at night.',{t:'streak',v:20});
I('banner','dragonfire','DRAGON FIRE','E','Roaring flames with golden light.',{t:'sub',v:13000});
I('banner','galaxybn','GALAXY','E','A nebula full of stars.',qn(600));
I('banner','storm','THUNDERSTORM','R','Dark clouds and flashes of lightning.',{t:'day',v:60});
I('banner','lava','LAVA','R','Glowing magma bubbling up.',{t:'time',v:7200});
I('banner','deepocean','DEEP OCEAN','R','Moving waves of blue water.',{t:'puz',v:8});
I('banner','snow','SNOWFALL','C','Quiet snow in a blue night.',qn(25));
I('banner','legendgold','LEGEND GOLD','L','A golden card with a sweeping shine.',{t:'items',v:50});
I('banner','cyberbn','CYBER ALERT','E','Hazard stripes and scan lines.',{t:'items',v:20});
I('banner','sunsetbn','SUNSET','C','A warm sky going down.',qn(75));
I('banner','aurorabn','AURORA','R','Green and violet lights moving across the night.',{t:'streak',v:10});
I('banner','sakurabn','CHERRY BLOSSOM','R','Soft pink petals drifting down.',qn(400));
I('banner','matrixbn','DIGITAL RAIN','E','Green code falling in the dark.',{t:'clean',v:60});
I('banner','goldrushbn','GOLD RUSH','L','Molten gold with a sweeping shine.',{t:'ach',v:25});
/* titles */
I('title','t11','SAKURA SPIRIT','R','Soft hands, pink petals.',qn(200));
I('title','t12','NIGHT OWL','C','You never stop.',{t:'day',v:15});
I('title','t13','SHOP HUNTER','R','You like new things.',{t:'items',v:10});
I('title','t14','COLLECTOR','E','A real collection.',{t:'items',v:25});
I('title','t15','TREASURE KING','L','Almost everything is yours.',{t:'items',v:60});
I('title','t16','GOLD MEMBER','R','A Gold membership.',{t:'tier',v:2});
I('title','t17','DIAMOND MEMBER','L','A Diamond membership.',{t:'tier',v:4});
I('title','t18','SPEED DEMON','E','Hands like lightning.',{t:'sub',v:12000});
I('title','t19','SUB-10 HERO','L','Under ten seconds.',{t:'sub',v:10000});
I('title','t20','MARATHONER','E','So many solves in one day.',{t:'day',v:100});
I('title','t21','IRON HANDS','L','100 clean solves in a row.',{t:'clean',v:100});
I('title','t22','LEGEND HUNTER','L','You collect legends.',{t:'legends',v:3});
I('title','t23','LEGEND LORD','M','Eight legends obey you.',{t:'legends',v:8});
I('title','t24','OLD FRIEND','R','A month with the academy.',{t:'age',v:30});
I('title','t25','THE ONE','M','The highest membership tier.',{t:'tier',v:5});
I('title','t26','FIRST STEPS','C','Every cuber starts somewhere.',qn(3));
I('title','t27','DAILY GRINDER','C','Ten solves in one day.',{t:'day',v:10});
I('title','t28','TINY CUBE FAN','C','Small cube, big heart.',{t:'pn',p:'222',v:10});
I('title','t29','SUB-30 CLUB','C','Under thirty seconds.',{t:'sub',v:30000});
I('title','t30','AVERAGE JOE','C','An ao5 under forty seconds.',{t:'ao5',v:40000});
I('title','t31','SHOP ROOKIE','C','Your first few shop items.',{t:'items',v:3});
I('title','t32','BIG CUBER','R','More layers, more fun.',{t:'pn',p:'444',v:25});
I('title','t33','MEGA EXPLORER','R','Twelve faces, no fear.',{t:'pn',p:'mega',v:15});
I('title','t34','SKEWB SPINNER','R','Corners and centres.',{t:'pn',p:'skewb',v:15});
I('title','t35','STEADY HANDS','R','An ao5 under thirty seconds.',{t:'ao5',v:30000});
I('title','t36','WEEK WARRIOR','R','Seven days in a row.',{t:'streak',v:7});
I('title','t37','ACHIEVER','R','Ten achievements unlocked.',{t:'ach',v:10});
I('title','t38','LEGEND SEEKER','R','Your first legend.',{t:'legends',v:1});
I('title','t39','VETERAN','R','Three months with the academy.',{t:'age',v:90});
I('title','t40','SUB-15 FLASH','E','Under fifteen seconds.',{t:'sub',v:15000});
I('title','t41','SMOOTH OPERATOR','E','An ao5 under fifteen seconds.',{t:'ao5',v:15000});
I('title','t42','CUBE ADDICT','E','A thousand solves.',qn(1000));
I('title','t43','TIME TRAVELER','E','Five hours of solving.',{t:'time',v:18000});
I('title','t44','HUNTER','E','Twenty achievements unlocked.',{t:'ach',v:20});
I('title','t45','PERFECT RUN','E','75 clean solves in a row.',{t:'clean',v:75});
I('title','t46','ALL-ROUNDER','E','Every puzzle, solved.',{t:'puz',v:9});
I('title','t47','MONTH MASTER','L','Thirty days in a row.',{t:'streak',v:30});
I('title','t48','CLOCKWORK','L','An ao5 under twelve seconds.',{t:'ao5',v:12000});
I('title','t49','SOLVE MACHINE','L','Five thousand solves.',qn(5000));
I('title','t50','ETERNAL SOLVER','L','A whole day of solving.',{t:'time',v:86400});
I('title','t51','COMPLETIONIST','L','Thirty-five achievements unlocked.',{t:'ach',v:35});
I('title','t52','ANCIENT ONE','L','Half a year with the academy.',{t:'age',v:180});
I('title','t53','FLAWLESS','M','200 clean solves in a row.',{t:'clean',v:200});
/* extras */
I('extra','wings','ANGEL WINGS','E','White wings that flap behind you.',{t:'items',v:15});
I('extra','satellites','CUBE SATELLITES','R','Three tiny cubes orbit your avatar.',qn(200));
I('extra','petals','FALLING PETALS','R','Sakura petals fall over your avatar.',{t:'streak',v:5});
I('extra','stormcloud','STORM CLOUD','E','A little cloud with flashing lightning.',{t:'sub',v:14000});
I('extra','flamecrown','FLAME CROWN','L','A crown of living fire.',{t:'streak',v:45});
/* legends */
LGI.forEach(function(a){var d=LG[a[0]];I('legend',a[0],d[0],a[1],d[1]+'. "'+d[5]+'"',a[2])});
function legendCard(it,compact){
  var d=LG[it.id];if(!d)return el('lgCard');
  var c=el('lgCard','--c1:'+d[3]+';--c2:'+d[4]),em=el('lgEm');em.textContent=d[2];c.appendChild(em);
  var t=el('lgTx');var b=document.createElement('b');b.textContent=d[0];var s=document.createElement('small');s.textContent=d[1];t.appendChild(b);t.appendChild(s);c.appendChild(t);return c}
/* name effects with real sparkles / flames / petals */
var GOLDSP=[['\u2726','-8%','-12%','#ffe9a0',0,2.2],['\u2726','96%','-18%','#fff',.7,2.6],['\u2727','48%','-34%','#ffd36b',1.3,2],['\u2726','104%','58%','#ffd36b',.4,2.4]];
var WHITESP=[['\u2726','-7%','-14%','#fff',0,2],['\u2727','97%','-22%','#bff3ff',.6,2.4],['\u2726','50%','-38%','#fff',1.1,2.2],['\u2727','103%','62%','#fff',.3,2.6],['\u2726','-3%','70%','#9fe8ff',.9,2.1]];
var FXP={
 chrome:[['\u2726','97%','-20%','#fff',0,2.4],['\u2727','-6%','60%','#cfd8e8',1,2.6]],
 plasma:[['\u2726','-6%','-14%','#ff2dd2',0,1.8],['\u2726','100%','60%','#00e5ff',.8,2]],
 liquidgold:GOLDSP,
 sakurabloom:[['\u273F','-4%','-30%','#ffc2dc',0,3.4,'fall'],['\u273F','38%','-34%','#fff',1.1,3.8,'fall'],['\u273F','80%','-32%','#ff9ec8',2.2,3.2,'fall'],['\u273F','102%','-26%','#ffd9ea',.6,3.6,'fall']],
 neontokyo:[['\u2726','-6%','-14%','#00e5ff',0,2.2],['\u2726','100%','64%','#ff2dd2',.9,2.4]],
 hologram:[['\u2022','-5%','20%','#7ff',0,1.6],['\u2022','101%','30%','#f6c',.7,1.8]],
 thunderfx:[['\u26A1','-9%','-30%','#ffe36b',0,2.4],['\u26A1','98%','-40%','#9fd0ff',1.2,2.8]],
 infernofx:[['\u2022','10%','10%','#ffb21f',0,1.5,'up'],['\u2022','35%','5%','#ff6a1a',.5,1.8,'up'],['\u2022','62%','8%','#ffe27a',1,1.4,'up'],['\u2022','88%','10%','#ff4a12',.3,1.7,'up']],
 royalvelvet:GOLDSP,
 jadedragon:[['\u2726','-7%','-14%','#9bffd0',0,2.2],['\u2726','97%','-20%','#ffd36b',.8,2.5],['\u2727','50%','-36%','#fff',1.4,2.1]],
 galaxytext:[['\u2726','-7%','-12%','#ff7ad9',0,2],['\u2726','97%','-20%','#52e0ff',.7,2.4],['\u2727','50%','-36%','#fff',1.2,2.1],['\u2726','103%','60%','#d8b8ff',.3,2.6]],
 voidwalker:[['\u2726','-6%','-14%','#b46bff',0,2.4],['\u2022','100%','64%','#8a3cff',1,2.1]],
 celestialfx:WHITESP,diamondprism:WHITESP,
 emperor:[['\u2726','-9%','-14%','#ffe9a0',0,2],['\u2726','96%','-22%','#fff',.5,2.3],['\u2727','48%','-40%','#ffd36b',1,2],['\u2726','104%','56%','#ffd36b',.3,2.5],['\u2727','-4%','74%','#fff',1.4,2.2],['\u2726','60%','90%','#c78cff',.8,2.4]]};
function fxApply(nm,id){
  var P=FXP[id];
  if(!P){nm.classList.add('shfx-'+id);if(id==='rainbow'||id==='shimmer')nm.classList.add('shfxA');return}
  var tn=null,i;for(i=0;i<nm.childNodes.length;i++)if(nm.childNodes[i].nodeType===3&&nm.childNodes[i].nodeValue){tn=nm.childNodes[i];break}
  if(!tn)return;
  var w=el('shW shf-'+id),t=el('shT shfxA');t.textContent=tn.nodeValue;w.appendChild(t);
  P.forEach(function(s){var e=document.createElement('i');e.className='shSk shfxA'+(s[6]?' '+s[6]:'');e.textContent=s[0];e.style.cssText='--sx:'+s[1]+';--sy:'+s[2]+';--sc:'+s[3]+';--sd:'+s[4]+'s;--st:'+s[5]+'s';w.appendChild(e)});
  nm.replaceChild(w,tn)}

/* ====================================================================== v2.16: NAME BORDERS (a frame + background behind your name) and more NAME EFFECTS */
var PCSS='@property --pa{syntax:"<angle>";inherits:false;initial-value:0deg}'+
'.shPl{--pa:0deg;display:inline-block!important;max-width:100%;box-sizing:border-box;position:relative;isolation:isolate;overflow:hidden!important;padding:.2em .8em;border:.14em solid transparent;border-radius:.7em;color:#fff;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle}'+
'.shPl::before,.shPl::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}'+
'@keyframes plSpin{to{--pa:360deg}}'+
'@keyframes plGl{from{box-shadow:0 0 .35em var(--gl,transparent)}to{box-shadow:0 0 1.1em var(--gl,transparent),0 0 .25em var(--gl,transparent)}}'+
'@keyframes plSw{from{background-position:0 0}to{background-position:100% 0}}'+
'@keyframes plSnow{from{background-position:0 0,0 0}to{background-position:-1.1em 1.1em,-1.7em 1.7em}}'+
'@keyframes plScale{from{background-position:0 0}to{background-position:.9em 0}}'+
'@keyframes plGhost{from{opacity:.35;text-shadow:0 0 .2em #9fc0ff,0 0 .5em #6a8bff;transform:translateY(.04em)}to{opacity:1;text-shadow:0 0 .35em #fff,0 0 1em #8fb0ff;transform:translateY(-.04em)}}'+
'.shSaver .shPl,.shSaver .shPl::before,.shSaver .shPl::after{animation:none!important}';
function PBG(f,stops){return 'background:'+f+' padding-box,conic-gradient(from var(--pa),'+stops+') border-box'}
var SHEEN='linear-gradient(100deg,transparent 40%,rgba(255,255,255,.34) 50%,transparent 60%)';
var SHEENG='linear-gradient(100deg,transparent 38%,rgba(255,246,200,.6) 50%,transparent 62%)';
var STARS1='radial-gradient(1.4px 1.4px at 8% 30%,#fff,transparent),radial-gradient(1px 1px at 22% 72%,#cfe0ff,transparent),radial-gradient(1.4px 1.4px at 38% 24%,#ffe39a,transparent),radial-gradient(1px 1px at 55% 68%,#fff,transparent),radial-gradient(1.4px 1.4px at 70% 30%,#fff,transparent),radial-gradient(1px 1px at 86% 62%,#ffe39a,transparent),radial-gradient(1.2px 1.2px at 95% 25%,#cfe0ff,transparent)';
var STARS2='radial-gradient(1px 1px at 15% 60%,#fff,transparent),radial-gradient(1.4px 1.4px at 30% 22%,#ffe39a,transparent),radial-gradient(1px 1px at 47% 80%,#cfe0ff,transparent),radial-gradient(1.4px 1.4px at 62% 20%,#fff,transparent),radial-gradient(1px 1px at 78% 70%,#fff,transparent),radial-gradient(1.4px 1.4px at 92% 48%,#ffe39a,transparent)';
var SNOW='radial-gradient(circle,#fff 0 1px,transparent 2px),radial-gradient(circle,#dbeaff 0 .8px,transparent 1.6px)';
var PETAL='radial-gradient(ellipse 3px 2px,#ffc2dc 0 60%,transparent 70%),radial-gradient(ellipse 2.4px 1.6px,#fff 0 60%,transparent 70%)';
PCSS+=[
/* COMMON */
'.shpl-pl_steel{'+PBG('linear-gradient(180deg,#252d3d,#131825)','#6b7790,#e8eef9 20%,#6b7790 40%,#aab6cc 60%,#6b7790 80%,#6b7790')+';--gl:rgba(200,215,240,.3);animation:plSpin 14s linear infinite,plGl 3s ease-in-out infinite alternate}',
'.shpl-pl_steel::after{background:'+SHEEN+';background-size:250% 100%;animation:plSw 4.5s linear infinite}',
'.shpl-pl_tca{'+PBG('linear-gradient(135deg,#0a1a4a,#0c2a78)','#ffc233,#ffe08a 15%,#ffc233 30%,#3d8bff 55%,#8cc0ff 70%,#3d8bff 85%,#ffc233')+';--gl:rgba(61,139,255,.4);animation:plSpin 8s linear infinite,plGl 2.6s ease-in-out infinite alternate}',
'.shpl-pl_tca::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 5s linear infinite;opacity:.5}',
'.shpl-pl_mint{'+PBG('linear-gradient(135deg,#052a22,#07443a)','#0b6b3a,#35e08f 18%,#0b6b3a 36%,#9bffd0 52%,#0b6b3a 70%,#1fae66 86%,#0b6b3a')+';--gl:rgba(40,220,140,.4);animation:plSpin 9s linear infinite,plGl 2.4s ease-in-out infinite alternate}',
'.shpl-pl_mint::after{background:'+SHEEN+';background-size:250% 100%;animation:plSw 5.5s linear infinite}',
/* RARE */
'.shpl-pl_ruby{'+PBG('linear-gradient(135deg,#2a0612,#4a0a1e)','#5a0614,#ff3a5a 18%,#8a0c24 34%,#ffb0bf 48%,#8a0c24 62%,#ff2a4a 82%,#5a0614')+';--gl:rgba(255,50,90,.7);animation:plSpin 6s linear infinite,plGl 1.6s ease-in-out infinite alternate}',
'.shpl-pl_ruby::after{background:'+SHEEN+';background-size:250% 100%;animation:plSw 3.6s linear infinite}',
'.shpl-pl_ocean{'+PBG('linear-gradient(180deg,#04274f,#06407a)','#043a7a,#18b4ff 25%,#2fe6d0 45%,#18b4ff 65%,#043a7a')+';--gl:rgba(40,160,255,.55);animation:plSpin 7s linear infinite,plGl 2.4s ease-in-out infinite alternate}',
'.shpl-pl_ocean::before{background:repeating-linear-gradient(100deg,rgba(255,255,255,.16) 0 .5em,transparent .5em 1.3em);background-size:200% 100%;animation:plSw 5s linear infinite}',
'.shpl-pl_ocean::after{background:linear-gradient(0deg,rgba(120,220,255,.38),transparent 55%)}',
'.shpl-pl_neon{'+PBG('#0a0420','#00e5ff,#7a5cff 35%,#ff2dd2 65%,#00e5ff')+';box-shadow:0 0 .5em #00e5ff,0 0 1em rgba(255,45,210,.55),inset 0 0 .6em rgba(255,45,210,.4);animation:plSpin 5s linear infinite,shNeon 4s steps(1) infinite}',
/* EPIC */
'.shpl-pl_frost{'+PBG('linear-gradient(180deg,#123a66,#1d5a92)','#e8f6ff,#6fb7ff 20%,#bfe6ff 40%,#fff 52%,#6fb7ff 72%,#e8f6ff')+';--gl:rgba(120,200,255,.6);animation:plSpin 9s linear infinite,plGl 2.8s ease-in-out infinite alternate}',
'.shpl-pl_frost::before{background-image:'+SNOW+';background-size:1.1em 1.1em,1.7em 1.7em;animation:plSnow 4s linear infinite}',
'.shpl-pl_frost::after{background:linear-gradient(180deg,rgba(255,255,255,.22),transparent 55%)}',
'.shpl-pl_aurora{'+PBG('#04122e','#00ff9d,#19d3ff 25%,#9a5cff 50%,#19d3ff 75%,#00ff9d')+';--gl:rgba(40,255,190,.55);animation:plSpin 4s linear infinite,plGl 2.2s ease-in-out infinite alternate}',
'.shpl-pl_aurora::before{background:radial-gradient(ellipse at 20% 100%,rgba(0,255,157,.6),transparent 60%),radial-gradient(ellipse at 75% 0,rgba(154,92,255,.6),transparent 60%);animation:shPulse 2.6s ease-in-out infinite alternate}',
'.shpl-pl_aurora::after{background:radial-gradient(ellipse at 80% 100%,rgba(25,211,255,.5),transparent 60%),radial-gradient(ellipse at 15% 0,rgba(0,255,157,.45),transparent 60%);animation:shPulse 2.6s ease-in-out infinite alternate-reverse}',
'.shpl-pl_cyber{'+PBG('#060a1a','#ffe200 0 10%,#0b0f2a 0 20%,#00e5ff 0 30%,#0b0f2a 0 40%,#ffe200 0 50%,#0b0f2a 0 60%,#00e5ff 0 70%,#0b0f2a 0 80%,#ffe200 0 90%,#0b0f2a 0')+';--gl:rgba(255,226,0,.5);animation:plSpin 4s linear infinite,plGl 1.4s ease-in-out infinite alternate}',
'.shpl-pl_cyber::before{background:repeating-linear-gradient(0deg,rgba(0,229,255,.22) 0 1px,transparent 1px .45em)}',
'.shpl-pl_cyber::after{background:linear-gradient(180deg,transparent 42%,rgba(255,226,0,.35) 50%,transparent 58%);background-size:100% 220%;animation:shScanY 2.4s linear infinite}',
'.shpl-pl_sakura{'+PBG('linear-gradient(135deg,#4a1448,#7a2468)','#ffd0e4,#ff8fbf 30%,#fff0f6 50%,#ff8fbf 75%,#ffd0e4')+';--gl:rgba(255,150,200,.55);animation:plSpin 10s linear infinite,plGl 2.8s ease-in-out infinite alternate}',
'.shpl-pl_sakura::before{background-image:'+PETAL+';background-size:1.1em 1.1em,1.7em 1.7em;animation:plSnow 5s linear infinite}',
/* LEGEND */
'.shpl-pl_starlight{'+PBG('radial-gradient(ellipse at 30% 0,#14307a,#050a24 75%)','#07124a,#2c4fe0 15%,#0a1a66 30%,#ffd36b 48%,#fff6c0 52%,#ffd36b 56%,#0a1a66 70%,#3a63ff 85%,#07124a')+';--gl:rgba(90,130,255,.75);animation:plSpin 7s linear infinite,plGl 2.2s ease-in-out infinite alternate}',
'.shpl-pl_starlight::before{background-image:'+STARS1+';animation:shPulse 1.7s ease-in-out infinite alternate}',
'.shpl-pl_starlight::after{background-image:'+STARS2+';animation:shPulse 2.2s ease-in-out infinite alternate-reverse}',
'.shpl-pl_royal{'+PBG('linear-gradient(135deg,#2a1a00,#5a3a00 60%,#2a1a00)','#7a5200,#ffd36b 15%,#fff6c0 25%,#ffd36b 35%,#7a5200 55%,#b87a08 75%,#7a5200')+';--gl:rgba(255,194,51,.8);animation:plSpin 3.5s linear infinite,plGl 1.8s ease-in-out infinite alternate}',
'.shpl-pl_royal::before{background:radial-gradient(ellipse at 50% 0,rgba(255,226,140,.45),transparent 65%)}',
'.shpl-pl_royal::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 2.6s linear infinite}',
'.shpl-pl_dragon{'+PBG('linear-gradient(135deg,#04281a,#0a3a2a)','#06361c,#2fe08a 16%,#06361c 30%,#ffd36b 42%,#06361c 54%,#1fae66 72%,#e8ffd0 82%,#06361c')+';--gl:rgba(40,230,140,.75);animation:plSpin 5s linear infinite,plGl 1.8s ease-in-out infinite alternate}',
'.shpl-pl_dragon::before{background:radial-gradient(circle at 50% 100%,transparent 0 52%,rgba(255,211,107,.42) 54% 58%,transparent 60%);background-size:.9em .6em;animation:plScale 7s linear infinite}',
'.shpl-pl_dragon::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 3.4s linear infinite;opacity:.7}',
/* MYTHIC */
'.shpl-pl_inferno{'+PBG('linear-gradient(180deg,#1a0000,#3a0500)','#1a0000,#ff2a0a 14%,#ff9a1f 28%,#ffe27a 34%,#ff2a0a 48%,#2a0000 62%,#ff4a12 78%,#1a0000')+';--gl:rgba(255,80,10,.9);animation:plSpin 1.8s linear infinite,plGl .8s ease-in-out infinite alternate}',
'.shpl-pl_inferno::before{background:radial-gradient(ellipse at 50% 130%,#ff6a1a,transparent 60%),radial-gradient(ellipse at 15% 130%,#ffd23a,transparent 50%),radial-gradient(ellipse at 85% 130%,#ff3a1a,transparent 50%);animation:shPulse .9s ease-in-out infinite alternate}',
'.shpl-pl_inferno::after{background:'+SHEENG+';background-size:250% 100%;animation:plSw 2.2s linear infinite;opacity:.6}',
'.shpl-pl_cosmic{'+PBG('radial-gradient(ellipse at 50% 50%,#1a0a3a,#000 80%)','#000,#6a2cff 12%,#ff4de0 26%,#000 38%,#00e5ff 52%,#8a3cff 66%,#ff4de0 80%,#000')+';--gl:rgba(160,80,255,.9);animation:plSpin 3s linear infinite,plGl 1.6s ease-in-out infinite alternate}',
'.shpl-pl_cosmic::before{background:radial-gradient(ellipse at 25% 40%,rgba(154,92,255,.6),transparent 55%),radial-gradient(ellipse at 78% 60%,rgba(255,77,224,.5),transparent 55%),radial-gradient(ellipse at 55% 20%,rgba(0,229,255,.35),transparent 50%);animation:shPulse 2.4s ease-in-out infinite alternate}',
'.shpl-pl_cosmic::after{background-image:'+STARS1+','+STARS2+';animation:shPulse 1.5s ease-in-out infinite alternate-reverse}'
].join('');
/* more name effects (use the same wrapper as the v2.15 ones) */
PCSS+=[
'.shf-fxsunset .shT{background-image:linear-gradient(90deg,#ff9a3c,#ff4d8f,#9a5cff,#ff4d8f,#ff9a3c);animation:shS3 4s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,100,150,.55))}',
'.shf-fxocean .shT{background-image:linear-gradient(90deg,#0a6fb8,#2fe6d0,#b8f6ff,#2fe6d0,#0a6fb8);animation:shS3 3.4s linear infinite;filter:drop-shadow(0 0 .3em rgba(40,200,255,.6))}',
'.shf-fxcandy .shT{background-image:linear-gradient(90deg,#ff4d9e,#ffe36b,#4de8ff,#b46bff,#ff4d9e);animation:shS3 3s linear infinite;filter:drop-shadow(0 0 .25em rgba(255,120,200,.6))}',
'.shf-fxghost .shT{background:none;color:#eaf2ff;-webkit-text-fill-color:#eaf2ff;animation:plGhost 2.8s ease-in-out infinite alternate}',
'.shf-fxmatrix .shT{background:none;color:#2bff88;-webkit-text-fill-color:#2bff88;font-family:ui-monospace,Menlo,Consolas,monospace;text-shadow:0 0 .15em #2bff88,0 0 .6em #00c05a;animation:shNeon 5s steps(1) infinite}',
'.shf-fxauroratext .shT{background-image:linear-gradient(90deg,#00ff9d,#19d3ff,#9a5cff,#19d3ff,#00ff9d);animation:shS3 3.2s linear infinite;filter:drop-shadow(0 0 .3em rgba(40,255,190,.6)) drop-shadow(0 0 .6em rgba(154,92,255,.45))}',
'.shf-fxstarlight .shT{background-image:radial-gradient(1px 1px at 12% 30%,#fff,transparent),radial-gradient(1px 1px at 40% 70%,#fff,transparent),radial-gradient(1.2px 1.2px at 65% 25%,#fff,transparent),radial-gradient(1px 1px at 85% 60%,#fff,transparent),linear-gradient(100deg,#5a7bff,#cfe0ff 25%,#ffd36b 48%,#fff 56%,#ffd36b 64%,#5a7bff 100%);background-size:auto,auto,auto,auto,300% 100%;animation:shGal 4s linear infinite;filter:drop-shadow(0 0 .4em rgba(90,130,255,.8)) drop-shadow(0 0 .1em rgba(255,226,140,.8))}',
'.shf-fxruby .shT{background-image:linear-gradient(100deg,#6a0614,#ff3a5a 22%,#ffd0da 34%,#ff3a5a 46%,#8a0c24 66%,#ff2a4a 82%,#6a0614);animation:shS3 3s linear infinite;filter:drop-shadow(0 0 .35em rgba(255,50,90,.75))}',
'.shf-fxmythic .shT{background-image:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%),linear-gradient(100deg,#7a0a2a,#ff4d6d 18%,#ffd36b 34%,#fff6c0 42%,#ffd36b 50%,#b46bff 68%,#ff4d6d 84%,#7a0a2a);background-size:250% 100%,300% 100%;animation:shEmp 3s linear infinite;filter:drop-shadow(0 0 .3em rgba(255,77,109,.9)) drop-shadow(0 0 .8em rgba(160,60,255,.6))}'
].join('');
var plEl=document.createElement('style');plEl.textContent=PCSS;document.head.appendChild(plEl);
var PLSP={
 pl_starlight:[['\u2726','6%','6%','#ffe9a0',0,2.2],['\u2727','90%','10%','#fff',.7,2.5],['\u2726','48%','58%','#cfe0ff',1.3,2],['\u2727','72%','52%','#ffd36b',.4,2.4],['\u2726','24%','48%','#fff',1,2.1]],
 pl_royal:[['\u2726','4%','8%','#ffe9a0',0,2.2],['\u2726','92%','10%','#fff',.7,2.6],['\u2727','50%','62%','#ffd36b',1.3,2],['\u2726','78%','55%','#ffd36b',.4,2.4]],
 pl_dragon:[['\u2726','5%','10%','#9bffd0',0,2.2],['\u2726','93%','12%','#ffd36b',.8,2.5],['\u2727','52%','60%','#fff',1.4,2.1]],
 pl_inferno:[['\u2022','10%','45%','#ffb21f',0,1.5,'up'],['\u2022','32%','50%','#ff6a1a',.5,1.8,'up'],['\u2022','58%','45%','#ffe27a',1,1.4,'up'],['\u2022','82%','50%','#ff4a12',.3,1.7,'up']],
 pl_cosmic:[['\u2726','5%','8%','#ff7ad9',0,2],['\u2726','93%','10%','#52e0ff',.7,2.4],['\u2727','50%','58%','#fff',1.2,2.1],['\u2726','76%','50%','#d8b8ff',.3,2.6],['\u2727','22%','50%','#ffd36b',.9,2.2]],
 pl_aurora:[['\u2726','8%','10%','#9bffd0',0,2.4],['\u2727','90%','55%','#d8b8ff',1,2.2]],
 pl_frost:[['\u2726','6%','12%','#fff',0,2],['\u2727','92%','50%','#bff3ff',.8,2.3]],
 pl_neon:[['\u2726','6%','12%','#00e5ff',0,2],['\u2726','93%','52%','#ff2dd2',.8,2.3]]};
function plateApply(nm,id){
  nm.classList.add('shPl','shpl-'+id);
  var P=PLSP[id];if(!P)return;
  P.forEach(function(s){var e=document.createElement('i');e.className='shSk shfxA'+(s[6]?' '+s[6]:'');e.textContent=s[0];e.style.cssText='--sx:'+s[1]+';--sy:'+s[2]+';--sc:'+s[3]+';--sd:'+s[4]+'s;--st:'+s[5]+'s';nm.appendChild(e)})}
Object.assign(FXP,{
 fxsunset:[['\u2726','-6%','-14%','#ffb36b',0,2.2],['\u2726','98%','60%','#ff7ad9',.8,2.4]],
 fxocean:[['\u2022','-4%','30%','#bff0ff',0,2,'up'],['\u2022','50%','60%','#fff',.7,2.4,'up'],['\u2022','102%','35%','#7fe3ff',1.2,2.1,'up']],
 fxcandy:[['\u2726','-7%','-14%','#ff4d9e',0,2],['\u2727','97%','-18%','#4de8ff',.6,2.4],['\u2726','103%','60%','#ffe36b',1.1,2.2]],
 fxghost:[['\u2022','-4%','50%','#cfe0ff',0,2.4,'up'],['\u2022','50%','70%','#fff',.9,2.8,'up'],['\u2022','102%','50%','#9fc0ff',1.6,2.6,'up']],
 fxmatrix:[['1','5%','-30%','#2bff88',0,2.6,'fall'],['0','30%','-34%','#2bff88',.9,3,'fall'],['1','58%','-30%','#7affb0',1.7,2.8,'fall'],['0','88%','-32%','#2bff88',.4,3.2,'fall']],
 fxauroratext:[['\u2726','-7%','-14%','#9bffd0',0,2.2],['\u2726','98%','-20%','#d8b8ff',.7,2.5],['\u2727','50%','-36%','#fff',1.3,2.1]],
 fxstarlight:[['\u2726','-7%','-14%','#ffe9a0',0,2],['\u2727','97%','-22%','#fff',.6,2.4],['\u2726','50%','-38%','#cfe0ff',1.1,2.2],['\u2727','103%','62%','#ffd36b',.3,2.6],['\u2726','-3%','72%','#fff',.9,2.1]],
 fxruby:[['\u2726','-6%','-14%','#ffd0da',0,2.2],['\u2727','98%','60%','#fff',.9,2.5]],
 fxmythic:[['\u2726','-9%','-14%','#ffd36b',0,2],['\u2726','96%','-22%','#fff',.5,2.3],['\u2727','48%','-40%','#ff4d6d',1,2],['\u2726','104%','56%','#b46bff',.3,2.5],['\u2727','-4%','74%','#fff',1.4,2.2],['\u2022','60%','90%','#ffb21f',.8,1.6,'up']]});
/* the 15 NAME BORDERS */
I('plate','pl_steel','STEEL FRAME','C','A brushed steel plate with a slow shine behind your name.',qn(5));
I('plate','pl_tca','TCA CREST','C','The academy colours in a gold and blue frame.',qn(15));
I('plate','pl_mint','MINT FRESH','C','A cool green plate with a glossy edge.',qn(35));
I('plate','pl_ruby','RUBY EDGE','R','A deep red gem frame that pulses.',{t:'streak',v:4});
I('plate','pl_ocean','OCEAN TIDE','R','Moving blue waves behind your name.',{t:'time',v:3600});
I('plate','pl_neon','NEON SIGN','R','A flickering cyan and magenta neon sign.',{t:'ach',v:5});
I('plate','pl_frost','FROST GLASS','E','Icy glass with snow falling inside.',{t:'day',v:30});
I('plate','pl_aurora','AURORA RIBBON','E','Northern lights flowing behind and around your name.',qn(220));
I('plate','pl_cyber','CYBER STRIPE','E','Yellow and cyan stripes with a scan line.',{t:'ach',v:9});
I('plate','pl_sakura','SAKURA GARDEN','E','A pink plate with petals drifting down.',{t:'pn',p:'pyra',v:40});
I('plate','pl_starlight','STARLIGHT','L','A deep night sky with twinkling stars and a golden orbiting edge.',qn(650));
I('plate','pl_royal','ROYAL GOLD','L','Pure gold with a sweeping shine and glittering sparks.',{t:'items',v:45});
I('plate','pl_dragon','DRAGON JADE','L','Jade dragon scales in a glowing gold and green frame.',{t:'sub',v:12000});
I('plate','pl_inferno','INFERNO FORGE','M','A burning frame with rising flames and flying embers.',{t:'items',v:70});
I('plate','pl_cosmic','COSMIC RIFT','M','A rift in space: nebula, stars and a spinning rainbow edge.',{t:'tier',v:5});
/* more NAME EFFECTS */
I('effect','fxsunset','SUNSET TEXT','R','Orange, pink and purple flowing through your name.',{t:'day',v:25});
I('effect','fxocean','OCEAN WAVE TEXT','R','Deep blue and teal water flowing in your letters.',{t:'time',v:5400});
I('effect','fxcandy','CANDY POP','R','Bubble-gum colours that pop with sparkles.',qn(160));
I('effect','fxghost','GHOST','E','Your name fades in and out like a ghost.',{t:'streak',v:12});
I('effect','fxmatrix','MATRIX','E','Green terminal text with falling code.',{t:'ach',v:11});
I('effect','fxauroratext','AURORA TEXT','E','Green, blue and purple northern lights in your name.',qn(450));
I('effect','fxstarlight','STARLIGHT TEXT','L','Stars twinkle inside blue and gold letters.',qn(1200));
I('effect','fxruby','RUBY SHINE','L','A red gem that catches the light.',{t:'sub',v:13000});
I('effect','fxmythic','MYTHIC FLARE','M','Red, gold and purple fire with a sweeping flash.',{t:'items',v:90});

/* ====================================================================== v2.17: MIRROR CUBE items + more titles, borders, banners and name effects */
BD.mirrorsilver={hc:'rgba(215,225,245,.5)',pulse:2.4,b:[{g:'conic-gradient(#7d8798,#f7f9fd 14%,#9aa4b6 30%,#ffffff 46%,#7d8798 62%,#dfe5f0 80%,#7d8798)',sp:5}],o:[{n:6,sz:1.5,sh:'Q',cols:['#ffffff','#cfd6e4','#aab4c6'],sp:9,tw:1}]};
BD.mirrorgold={hc:'rgba(255,200,70,.6)',pulse:2,b:[{g:'conic-gradient(#8a5d06,#ffe08a 14%,#c8921a 30%,#fff3c0 46%,#8a5d06 62%,#f2c14e 80%,#8a5d06)',sp:4.5}],o:[{n:6,sz:1.5,sh:'Q',cols:['#fff3c0','#ffd36b','#e2a92c'],sp:8,rev:1,tw:1}]};
BD.mirrorprism={hc:'rgba(190,220,255,.55)',pulse:2.8,b:[{g:'conic-gradient(#f4f6fb,#9ec9ff 16%,#ffd0f0 32%,#fff6b0 48%,#b8ffd8 64%,#9ec9ff 80%,#f4f6fb)',sp:6},{g:'conic-gradient(transparent,#ffffff 12%,transparent 26% 60%,#ffffff 72%,transparent 86%)',sp:3,rev:1,op:.7}]};
var MCSS=[
'.shbn-mirrorbn{background:linear-gradient(135deg,#59627a,#cdd4e2 38%,#f6f8fc 50%,#aab3c6 64%,#59627a)!important}',
'.shbn-mirrorbn::before{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.65) 48%,transparent 62%);background-size:220% 100%;animation:shShim 3.4s linear infinite}',
'.shbn-goldblocks{background:linear-gradient(135deg,#6b4503,#e2a92c 36%,#fff0b0 50%,#c8921a 66%,#6b4503)!important}',
'.shbn-goldblocks::before{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.6) 48%,transparent 62%);background-size:220% 100%;animation:shShim 3s linear infinite}',
'.shbn-silverwave{background:repeating-linear-gradient(115deg,#2a3246 0 .7rem,#46506a .7rem 1.4rem,#6d7894 1.4rem 2.1rem,#46506a 2.1rem 2.8rem)!important}',
'.shbn-midnightbn{background:linear-gradient(160deg,#050b1f,#0d1d4d 55%,#1a3a8a)!important}',
'.shbn-midnightbn::before{background:radial-gradient(circle at 20% 30%,rgba(255,255,255,.8) 0 1px,transparent 2px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.7) 0 1px,transparent 2px),radial-gradient(circle at 85% 20%,rgba(255,226,140,.9) 0 1.5px,transparent 3px);animation:shFade 2.4s ease-in-out infinite alternate}',
'.shbn-cubepop{background:conic-gradient(from 45deg at 50% 50%,#e8283a 0 25%,#1ed760 0 50%,#1f6fff 0 75%,#ffd500 0)!important;background-size:2.2rem 2.2rem!important}',
'.shfx-fxmirror,.shfx-fxgangold,.shfx-fxpearl{color:transparent!important;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;background-size:220% 100%;animation:shShim 3s linear infinite}',
'.shfx-fxmirror{background-image:linear-gradient(100deg,#8e98ac 20%,#ffffff 40%,#c9d1e0 50%,#ffffff 60%,#8e98ac 80%)}',
'.shfx-fxgangold{background-image:linear-gradient(100deg,#b57a0a 20%,#fff1b0 40%,#f0b83a 50%,#fff1b0 60%,#b57a0a 80%)}',
'.shfx-fxpearl{background-image:linear-gradient(100deg,#ffd6ec 15%,#d7e8ff 35%,#e6ffe9 50%,#fff0c8 65%,#ffd6ec 85%)}'].join('\n');
var mcEl=document.createElement('style');mcEl.textContent=MCSS;document.head.appendChild(mcEl);
/* mirror cube quests */
I('title','t60','MIRROR MAKER','C','Ten Mirror Cube solves.',{t:'pn',p:'mirror',v:10});
I('title','t61','SHAPE SHIFTER','R','Fifty Mirror Cube solves.',{t:'pn',p:'mirror',v:50});
I('title','t62','BUMPY ROAD','E','One hundred Mirror Cube solves.',{t:'pn',p:'mirror',v:100});
I('title','t63','SILVER SURFER','L','Three hundred Mirror Cube solves.',{t:'pn',p:'mirror',v:300});
I('border','mirrorsilver','MIRROR SILVER','E','A polished silver ring with mirror blocks turning around it.',{t:'pn',p:'mirror',v:25});
I('border','mirrorgold','GAN GOLD','L','A gold mirror ring with gold blocks in orbit.',{t:'pn',p:'mirror',v:75});
I('border','mirrorprism','MIRROR PRISM','L','Silver glass that splits light into soft colours.',{t:'pn',p:'mirror',v:150});
I('banner','mirrorbn','MIRROR BLOCKS','E','Brushed silver with a light sweeping across.',{t:'pn',p:'mirror',v:40});
I('banner','goldblocks','GOLD BLOCKS','L','Molten gold blocks with a moving shine.',{t:'pn',p:'mirror',v:100});
I('effect','fxmirror','MIRROR SILVER TEXT','R','A silver shine sweeps across your name.',{t:'pn',p:'mirror',v:15});
I('effect','fxgangold','GAN GOLD TEXT','E','Gold letters with a moving shine.',{t:'pn',p:'mirror',v:60});
/* more titles */
I('title','t64','FIVE BY FIVE FAN','R','Twenty-five 5x5 solves.',{t:'pn',p:'555',v:25});
I('title','t65','SIX PACK','R','Fifteen 6x6 solves.',{t:'pn',p:'666',v:15});
I('title','t66','SEVEN WONDERS','E','Ten 7x7 solves.',{t:'pn',p:'777',v:10});
I('title','t67','THREE BY THREE FAN','C','One hundred 3x3 solves.',{t:'pn',p:'333',v:100});
I('title','t68','THREE BY THREE LOVER','R','Five hundred 3x3 solves.',{t:'pn',p:'333',v:500});
I('title','t69','POCKET ROCKET','R','One hundred 2x2 solves.',{t:'pn',p:'222',v:100});
I('title','t70','TRIANGLE TAMER','E','One hundred Pyraminx solves.',{t:'pn',p:'pyra',v:100});
I('title','t71','CORNER CRUSHER','E','One hundred Skewb solves.',{t:'pn',p:'skewb',v:100});
I('title','t72','TWELVE FACES','E','Fifty Megaminx solves.',{t:'pn',p:'mega',v:50});
I('title','t73','ACHIEVEMENT HUNTER','E','Thirty achievements unlocked.',{t:'ach',v:30});
I('title','t74','TROPHY CASE','L','Fifty achievements unlocked.',{t:'ach',v:50});
I('title','t75','COLLECTOR','R','Thirty shop items unlocked.',{t:'items',v:30});
I('title','t76','FIVE PUZZLES','R','Solve five different puzzles.',{t:'puz',v:5});
I('title','t77','FULL COLLECTION','L','Solve all ten puzzles.',{t:'puz',v:10});
I('title','t78','IRON HABIT','E','Sixty days in a row.',{t:'streak',v:60});
I('title','t79','CENTURY DAY','E','One hundred solves in one day.',{t:'day',v:100});
I('title','t80','SUB-12 STAR','E','Under twelve seconds.',{t:'sub',v:12000});
I('title','t81','SUB-10 ELITE','L','Under ten seconds.',{t:'sub',v:10000});
I('title','t82','CLEAN MACHINE','E','Fifty solves in a row without a DNF.',{t:'clean',v:50});
I('title','t83','TEN HOURS','R','Ten hours of solving.',{t:'time',v:36000});
I('border','coral','CORAL REEF','R','Warm coral and teal water around your avatar.',qn(130));
I('border','mirrorcube','CUBE MIRROR','E','Six cube-coloured blocks orbit a silver ring.',{t:'ach',v:20});
BD.coral={hc:'rgba(255,130,110,.5)',pulse:2.6,b:[{g:'conic-gradient(#ff7a6b,#ffc2a0 20%,#2fd0c0 45%,#0d7f8f 65%,#ff7a6b)',sp:8}],o:[{n:5,sz:1,sh:'D',cols:['#fff','#ffd9cf','#aef5ee'],sp:11,rev:1,tw:1}]};
BD.mirrorcube={hc:'rgba(200,215,245,.45)',b:[{g:'conic-gradient(#7d8798,#f2f5fb 20%,#9aa4b6 40%,#e3e8f2 60%,#7d8798 80%,#7d8798)',sp:12}],o:[{n:6,sz:1.55,sh:'Q',cols:CUBE6,sp:9,seq:1}]};
/* more banners and name effects */
I('banner','silverwave','SILVER WAVE','R','Slanted silver and steel stripes.',qn(200));
I('banner','midnightbn','MIDNIGHT','C','A deep blue night with a few stars.',qn(50));
I('banner','cubepop','CUBE POP','R','Big bright cube-coloured blocks.',{t:'puz',v:5});
I('effect','fxpearl','PEARL','R','Soft pink, blue and green pearl light in your name.',qn(280));

var BYID={};ITEMS.forEach(function(it){BYID[it.id+'|'+it.kind]=it});
function item(id,kind){return BYID[id+'|'+kind]||null}
function find(id){for(var i=0;i<ITEMS.length;i++)if(ITEMS[i].id===id)return ITEMS[i];return null}

/* ====================================================================== state */
function st(){
  var D=TCA.DB;if(!D)return{unlocked:{},eq:{},notified:{}};
  var S=D.shop;if(!S||typeof S!=='object'||Array.isArray(S))S=D.shop={};
  if(!S.unlocked||typeof S.unlocked!=='object')S.unlocked={};
  if(!S.eq||typeof S.eq!=='object')S.eq={};
  if(!S.notified||typeof S.notified!=='object')S.notified={};
  S.v=1;return S}
function ensureBase(){var S=st();if(!S.base)S.base=Date.now();if(!S.unlocked['border:bronze'])S.unlocked['border:bronze']=Date.now();TCA.persist();return S}
function isUnlocked(it){return !!st().unlocked[it.kind+':'+it.id]}
/* unlocked map keys are kind:id ; bronze free key handled above */
function markUnlocked(it){st().unlocked[it.kind+':'+it.id]=Date.now()}
function equippedId(kind){var e=st().eq[kind];var it=e&&item(e,kind);return it&&isUnlocked(it)?e:null}

/* ====================================================================== quest statistics (timer solves since the shop first opened) */
function dayNum(ts){var d=new Date(ts);return Math.floor(new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()/864e5+.5)}
function ao5of(v){var s=v.slice().sort(function(a,b){return a-b});if(s[3]===Infinity)return Infinity;return(s[1]+s[2]+s[3])/3}
function calc(){
  var S=st(),base=S.base||Infinity,X={n:0,maxDay:0,streak:0,best:null,ao5:null,puz:0,pc:{},clean:0,ms:0},days={},dc={},pz={};
  (TCA.DB.sessions||[]).forEach(function(ses){
    var L=(ses.solves||[]).filter(function(v){return !v.m&&v.ts&&v.ts>=base}),run=0,vals=[];
    L.forEach(function(v){
      var e=TCA.eff(v);X.n++;pz[ses.puzzle]=1;X.pc[ses.puzzle]=(X.pc[ses.puzzle]||0)+1;
      var dn=dayNum(v.ts);days[dn]=1;dc[dn]=(dc[dn]||0)+1;
      if(e===Infinity)run=0;else{run++;if(run>X.clean)X.clean=run;X.ms+=e;
        if(ses.puzzle==='333'&&(X.best===null||e<X.best))X.best=e}
      if(ses.puzzle==='333'){vals.push(e);if(vals.length>=5){var a=ao5of(vals.slice(-5));if(a!==Infinity&&(X.ao5===null||a<X.ao5))X.ao5=a}}});
  });
  X.puz=Object.keys(pz).length;
  Object.keys(dc).forEach(function(k){if(dc[k]>X.maxDay)X.maxDay=dc[k]});
  var nums=Object.keys(days).map(Number).sort(function(a,b){return a-b}),run2=0,pv=null;
  nums.forEach(function(d){run2=(pv!==null&&d===pv+1)?run2+1:1;pv=d;if(run2>X.streak)X.streak=run2});
  X.n+=(S.qb||0);X.items=unlockedCount()-(S.unlocked['border:bronze']?1:0);X.leg=ITEMS.filter(function(it){return it.kind==='legend'&&isUnlocked(it)}).length;
  try{X.tier=TCA.tier?TCA.tier().i:0}catch(e){X.tier=0}X.age=Math.max(0,Math.floor((Date.now()-((TCA.PROF&&TCA.PROF.since)||Date.now()))/864e5))+(S.ageBonus||0);
  X.ach=Object.keys((TCA.PROF&&TCA.PROF.ach)||{}).length;X.name=!!(TCA.PROF&&TCA.PROF.name);X.logo=!!(TCA.PROF&&TCA.PROF.logo);
  return X}
function PN(cur,tar,txt){var f=tar?Math.min(1,cur/tar):1;return{cur:cur,tar:tar,f:f,done:cur>=tar,txt:txt||(Math.min(cur,tar)+' / '+tar)}}
function PU(done,txt){return{cur:done?1:0,tar:1,f:done?1:0,done:done,txt:txt}}
function secs(ms){return (ms/1000)+'s'}
var PUZN={'222':'2x2','333':'3x3','444':'4x4','555':'5x5','666':'6x6','777':'7x7',pyra:'Pyraminx',mega:'Megaminx',skewb:'Skewb',mirror:'Mirror Cube'};
function prog(q,X){
  switch(q.t){
    case'free':return PU(true,'Free gift');
    case'n':return PN(X.n,q.v);
    case'day':return PN(X.maxDay,q.v);
    case'streak':return PN(X.streak,q.v);
    case'sub':{var done=X.best!==null&&X.best<q.v;return{cur:X.best||0,tar:q.v,f:done?1:(X.best?Math.min(.99,q.v/X.best):0),done:done,txt:X.best===null?'Best 3x3: --':'Best '+TCA.fmt(X.best)+' / under '+secs(q.v)}}
    case'ao5':{var d2=X.ao5!==null&&X.ao5<q.v;return{cur:X.ao5||0,tar:q.v,f:d2?1:(X.ao5?Math.min(.99,q.v/X.ao5):0),done:d2,txt:X.ao5===null?'Best ao5: --':'Best ao5 '+TCA.fmt(X.ao5,true)+' / under '+secs(q.v)}}
    case'puz':return PN(X.puz,q.v);
    case'pn':return PN(X.pc[q.p]||0,q.v);
    case'clean':return PN(X.clean,q.v);
    case'time':return PN(Math.floor(X.ms/1000),q.v,Math.floor(Math.min(X.ms/1000,q.v)/60)+' / '+Math.floor(q.v/60)+' min');
    case'ach':return PN(X.ach,q.v);
    case'items':return PN(X.items,q.v);
    case'legends':return PN(X.leg,q.v);
    case'age':return PN(X.age,q.v,Math.min(X.age,q.v)+' / '+q.v+' days');
    case'tier':{var tn=(TCA.badgesAll?TCA.badgesAll().tiers:[]);return PN(X.tier,q.v,'Tier: '+((tn[X.tier]||['?'])[0])+' / '+((tn[q.v]||['?'])[0]))}
    case'name':return PU(X.name,X.name?'Name set':'Name not set');
    case'logo':return PU(X.logo,X.logo?'Logo set':'Logo not set');
  }return PU(false,'?')}
function qtext(q){
  switch(q.t){
    case'free':return'Free starter gift';
    case'n':return'Solve '+q.v+' times';
    case'day':return'Solve '+q.v+' times in one day';
    case'streak':return'Solve on '+q.v+' days in a row';
    case'sub':return'Get a 3x3 solve under '+secs(q.v);
    case'ao5':return'Get a 3x3 ao5 under '+secs(q.v);
    case'puz':return'Solve '+q.v+' different puzzles';
    case'pn':return'Solve '+q.v+' times on '+(PUZN[q.p]||q.p);
    case'clean':return'Solve '+q.v+' in a row without a DNF';
    case'time':return'Spend '+Math.round(q.v/60)+' minutes solving';
    case'ach':return'Unlock '+q.v+' achievements';
    case'items':return'Unlock '+q.v+' shop items';
    case'legends':return'Unlock '+q.v+' legends';
    case'age':return'Have your profile for '+q.v+' days';
    case'tier':{var tn2=(TCA.badgesAll?TCA.badgesAll().tiers:[]);return'Reach '+((tn2[q.v]||['?'])[0])+' membership'}
    case'name':return'Set your profile name';
    case'logo':return'Add your own logo to your profile';
  }return''}

/* ====================================================================== avatar + border rendering */
var PLACE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg>';
function el(cls,css){var d=document.createElement('div');if(cls)d.className=cls;if(css)d.style.cssText=css;return d}
function buildRing(id){
  var d=BD[id];if(!d)return null;
  var ring=el('shRing');
  ring.appendChild(el('shHalo'+(d.pulse?' shPulse':'')+(d.flick?' shFlick':''),'--hc:'+d.hc+(d.pulse?';--pp:'+d.pulse+'s':'')));
  (d.b||[]).forEach(function(b){var e=el('shBand'+(b.rev?' shRev':'')+(b.st?' shSt':''),'background:'+b.g+';--sp:'+(b.sp||8)+'s'+(b.op?';opacity:'+b.op:''));ring.appendChild(e)});
  (d.o||[]).forEach(function(o){
    var g=el('shOrb'+(o.rev?' shRev':''),'--sp:'+o.sp+'s');
    for(var i=0;i<o.n;i++){
      var dot=el('shDot shp'+o.sh+(o.tw?'':' shNT'),'--r:'+Math.round(i*360/o.n)+'deg;--d:calc(var(--t)*'+o.sz+');--c:'+(o.seq?o.cols[i%o.cols.length]:o.cols[(i*7+1)%o.cols.length])+';--dl:'+(-(i*0.37)%2).toFixed(2)+'s;--tw:'+((o.tws||2.2)+(i%3)*0.3).toFixed(1)+'s');
      g.appendChild(dot)}
    ring.appendChild(g)});
  return ring}
var CROWN='<svg viewBox="0 0 40 30" width="100%" height="100%"><defs><linearGradient id="shcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset="1" stop-color="#e09a10"/></linearGradient></defs><path d="M3 26L1 8l10 8 9-14 9 14 10-8-2 18z" fill="url(#shcg)" stroke="#8a5a00" stroke-width="1.2" stroke-linejoin="round"/><circle cx="20" cy="4" r="2" fill="#ff4d6d"/><circle cx="2" cy="8" r="1.6" fill="#4da3ff"/><circle cx="38" cy="8" r="1.6" fill="#4da3ff"/></svg>';
function buildExtra(id){
  var e=el('shExt');
  if(id==='crown'){var c=el('shCrown');c.innerHTML=CROWN;e.appendChild(c)}
  else if(id==='angel')e.appendChild(el('shAngel'));
  else if(id==='wings'){e.appendChild(el('shWing l'));e.appendChild(el('shWing r'))}
  else if(id==='satellites'){var sa=el('shSat'),sc=['#e8283a','#1ed760','#1f6fff'];[0,120,240].forEach(function(r,i){var o=el('shSatO','--r:'+r+'deg'),q=document.createElement('i');q.style.setProperty('--c',sc[i]);o.appendChild(q);sa.appendChild(o)});e.appendChild(sa)}
  else if(id==='petals'){[8,26,44,62,80,94].forEach(function(l,i){e.appendChild(el('shPet','left:'+l+'%;animation-delay:'+(i*.7)+'s;animation-duration:'+(3.4+i%3*.6)+'s'))})}
  else if(id==='stormcloud')e.appendChild(el('shStorm'));
  else if(id==='flamecrown'){[[24,.9],[42,1.25],[60,1],[76,.8]].forEach(function(p,i){e.appendChild(el('shFl','left:'+p[0]+'%;height:calc(var(--s)*'+(.28*p[1]).toFixed(3)+');animation-delay:'+(i*.13)+'s'))})}
  else if(id==='sparkle'){[[-.08,.1,0],[.9,.02,.5],[1.02,.5,1.1],[.86,.94,.3],[.02,.88,.8],[-.1,.5,1.5]].forEach(function(p,i){e.appendChild(el('shSp','left:calc(var(--s)*'+p[0]+');top:calc(var(--s)*'+p[1]+');animation-delay:'+p[2]+'s;'+(i%2?'background:#ffe39a':'')))})}
  return e}
/* decorate an existing round element (the profile avatar) in place */
function decorate(av,borderId,extraId,sizeRem){
  if(!borderId&&!extraId)return;
  var pic=el('shPic');while(av.firstChild)pic.appendChild(av.firstChild);av.appendChild(pic);
  av.classList.add('shAv','shOn');av.style.setProperty('--s',sizeRem||'5.4rem');
  if(borderId){av.style.overflow='visible';av.style.border='0';av.style.boxShadow='none';av.style.background='none';var r=buildRing(borderId);if(r)av.appendChild(r)}
  else{av.style.overflow='visible'}
  if(extraId)av.appendChild(buildExtra(extraId))}
function makeAvatar(sizeRem,borderId,extraId){
  var a=el('shAv');a.style.setProperty('--s',(sizeRem||5.4)+'rem');
  var pic=el('shPic');
  if(TCA.PROF&&TCA.PROF.logo){var im=document.createElement('img');im.src=TCA.PROF.logo;im.alt='';pic.appendChild(im)}else pic.innerHTML=PLACE;
  a.appendChild(pic);
  if(borderId){var r=buildRing(borderId);if(r)a.appendChild(r)}
  if(extraId)a.appendChild(buildExtra(extraId));
  return a}

/* ====================================================================== profile hooks */
TCA.decorateAvatar=function(av){
  try{motion();decorate(av,equippedId('border'),equippedId('extra'),'5.4rem')}catch(e){}};
TCA.decorateProfile=function(pf){
  try{
    var head=pf.querySelector('.pfHead');if(!head)return;
    var bn=equippedId('banner'),fx=equippedId('effect'),tt=equippedId('title');
    if(bn){head.classList.add('shBnT','shbn-'+bn)}
    var nm=pf.querySelector('.pfName');
    if(fx&&nm)fxApply(nm,fx);
    var pl=equippedId('plate');if(pl&&nm)plateApply(nm,pl);
    if(tt){var it=item(tt,'title'),club=pf.querySelector('.pfClub');
      if(it&&club&&club.parentNode){var t=el('shTitle');t.textContent=it.name;club.parentNode.insertBefore(t,club.nextSibling)}}
    var lg=equippedId('legend');if(lg){var li=item(lg,'legend');if(li){var bar=el('lgBar');bar.appendChild(legendCard(li,true));head.parentNode.insertBefore(bar,head.nextSibling)}}
  }catch(e){}};

/* ====================================================================== shop UI */
var tab='border',scroll=0,io=null,rdyShown=false;
var TABS=[['border','BORDERS'],['effect','EFFECTS'],['plate','NAME BORDERS'],['banner','BANNERS'],['title','TITLES'],['extra','EXTRA'],['legend','LEGENDS'],['quest','QUESTS']];
function rr(it){return RAR[it.rar]||RAR.C}
function preview(it,size){
  var w=el('shPrev');
  if(it.kind==='border')w.appendChild(makeAvatar(size||3.4,it.id,null));
  else if(it.kind==='extra'){var a=makeAvatar(size||3.4,null,it.id);a.style.marginTop='.5rem';w.appendChild(a)}
  else if(it.kind==='effect'){var s=el('shSamp');s.textContent=(TCA.PROF&&TCA.PROF.name)||'CUBER';fxApply(s,it.id);w.appendChild(s)}
  else if(it.kind==='plate'){var ps=el('shSamp');ps.style.fontSize='.85rem';ps.textContent=((TCA.PROF&&TCA.PROF.name)||'CUBER').slice(0,14);plateApply(ps,it.id);w.appendChild(ps)}
  else if(it.kind==='legend')w.appendChild(legendCard(it))
  else if(it.kind==='banner'){var b=el('shSw shBnT shbn-'+it.id);b.textContent='BANNER';w.appendChild(b)}
  else{var t=el('shTitle');t.style.margin='0';t.textContent=it.name;w.appendChild(t)}
  return w}
function state(it,X){
  var P=prog(it.q,X),un=isUnlocked(it);
  return{p:P,un:un,rdy:!un&&P.done,eq:un&&equippedId(it.kind)===it.id}}
function setEq(it){var S=st(),on=S.eq[it.kind]===it.id;if(on)delete S.eq[it.kind];else S.eq[it.kind]=it.id;TCA.persist();toast2(on?'Removed: ':'Equipped: ',it.name);refresh();try{TCA.emit('shop')}catch(e){}}
function toast2(a,b){TCA.toast(a+b)}
function refresh(){var v=TCA.view&&TCA.view();if(v==='shop'||v==='profile'||document.documentElement.classList.contains('wide'))TCA.renderSide()}
function claim(it){
  var X=calc(),s=state(it,X);if(!s.rdy)return;
  markUnlocked(it);st().notified[it.id]=1;TCA.persist();
  TCA.beep(784,90);setTimeout(function(){TCA.beep(1046,90)},110);setTimeout(function(){TCA.beep(1568,160)},230);TCA.buzz(80);try{TCA.bgBurst()}catch(e){}
  celebrate(it);refresh();try{TCA.emit('shop')}catch(e){}}
function celebrate(it){
  var box=el('shDet shCel'),cols=['#ffc233','#3d8bff','#ff4d6d','#2bff88','#fff','#b46bff'];
  for(var i=0;i<18;i++){var c=el('shConf','--c:'+cols[i%6]+';--x:'+Math.round((Math.random()-.5)*300)+'px;--y:'+Math.round(-60+Math.random()*220)+'px;--rt:'+Math.round(Math.random()*720)+'deg;animation-delay:'+(i*0.03)+'s');box.appendChild(c)}
  var pv=preview(it,5.4);pv.className='shPrev';if(it.kind==='border')pv.firstChild.classList.add('shOn');
  box.appendChild(pv);
  box.appendChild(h('b',{text:it.name,style:'font-size:1.1rem;letter-spacing:.08em'}));
  box.appendChild(h('div',{cls:'shRar',text:rr(it).n,style:'--rr:'+rr(it).r}));
  box.appendChild(h('div',{cls:'setNote',text:'Unlocked! '+it.desc}));
  TCA.openSheet('🎁 ITEM UNLOCKED',[box],[h('button',{cls:'chip',text:'LATER',onclick:TCA.closeSheet}),h('button',{cls:'chip fill',text:'EQUIP NOW',onclick:function(){var S=st();S.eq[it.kind]=it.id;TCA.persist();TCA.closeSheet();refresh()}})]);
  watch(box)}
function watch(root){var a=root.querySelectorAll('.shAv');for(var i=0;i<a.length;i++)a[i].classList.add('shOn')}
function detail(it){
  var X=calc(),s=state(it,X),box=el('shDet');
  var pv=preview(it,5.4);box.appendChild(pv);
  box.appendChild(h('b',{text:it.name,style:'font-size:1.05rem;letter-spacing:.08em'}));
  box.appendChild(h('div',{cls:'shRar',text:rr(it).n+' · '+({border:'BORDER',effect:'NAME EFFECT',plate:'NAME BORDER',banner:'BANNER',title:'TITLE',extra:'EXTRA',legend:'LEGEND CARD'})[it.kind],style:'--rr:'+rr(it).r}));
  box.appendChild(h('div',{cls:'setNote',text:it.desc}));
  if(it.kind==='legend'&&LG[it.id]){var ls=LG[it.id][6];box.appendChild(h('div',{cls:'lgSt'},[h('span',{text:'SPEED '+ls[0]}),h('span',{text:'ACCURACY '+ls[1]}),h('span',{text:'MIND '+ls[2]})]))}
  if(!s.un){box.appendChild(h('div',{cls:'f',style:'width:100%'},[h('label',{text:'QUEST: '+qtext(it.q).toUpperCase()}),h('div',{cls:'pbar'},[h('b',{style:'width:'+Math.round(s.p.f*100)+'%'})]),h('div',{cls:'setNote',text:s.p.txt+(s.rdy?'  ·  COMPLETE!':'')})]))}
  var btns=[h('button',{cls:'chip',text:'CLOSE',onclick:TCA.closeSheet})];
  if(s.rdy)btns.push(h('button',{cls:'chip fill',text:'CLAIM',onclick:function(){TCA.closeSheet();claim(it)}}));
  else if(s.un)btns.push(h('button',{cls:'chip fill',text:s.eq?'REMOVE':'EQUIP',onclick:function(){TCA.closeSheet();setEq(it)}}));
  TCA.openSheet('SHOP ITEM',[box],btns);watch(box)}
function rarVar(it){return '--rr:'+rr(it).r}
function card(it,X){
  var s=state(it,X),c=el('shCard'+(s.eq?' eq':'')+(s.rdy?' rdy':'')+(!s.un&&!s.rdy?' lock':'')+(it.rar==='M'?' shMy':''),rarVar(it));
  c.appendChild(preview(it,3.4));
  if(!s.un)c.appendChild(h('div',{cls:'shLk',text:s.rdy?'🎁':'🔒'}));
  c.appendChild(h('div',{cls:'shNm',text:it.name}));
  c.appendChild(h('div',{cls:'shRar',text:rr(it).n}));
  var act;
  if(s.un){c.appendChild(h('div',{cls:'shQt',text:s.eq?'':'Unlocked'}));
    act=s.eq?h('span',{cls:'shBadge',text:'EQUIPPED'}):null;
    var b=h('button',{cls:'chip'+(s.eq?'':' fill'),text:s.eq?'REMOVE':'EQUIP',onclick:function(e){e.stopPropagation();setEq(it)}});c.appendChild(b);if(act)c.insertBefore(act,b)}
  else{
    c.appendChild(h('div',{cls:'shQt',text:qtext(it.q)}));
    c.appendChild(h('div',{cls:'pbar'},[h('b',{style:'width:'+Math.round(s.p.f*100)+'%'})]));
    c.appendChild(h('div',{cls:'shQt',text:s.p.txt,style:'min-height:0'}));
    if(s.rdy)c.appendChild(h('button',{cls:'chip fill shGo',text:'CLAIM',onclick:function(e){e.stopPropagation();claim(it)}}))}
  c.addEventListener('click',function(){detail(it)});
  return c}
function qrow(it,X){
  var s=state(it,X),r=el('shRow'+(s.rdy?' rdy':''),rarVar(it)),tx=el('shTx');
  r.appendChild(preview(it,2.6));
  tx.appendChild(h('b',{text:it.name+'  ·  '+rr(it).n}));
  tx.appendChild(h('small',{text:qtext(it.q)}));
  tx.appendChild(h('div',{cls:'pbar'},[h('b',{style:'width:'+Math.round(s.p.f*100)+'%'})]));
  tx.appendChild(h('small',{text:s.un?'UNLOCKED':s.p.txt}));
  r.appendChild(tx);
  if(s.rdy)r.appendChild(h('button',{cls:'chip fill shGo',text:'CLAIM',onclick:function(){claim(it)}}));
  else if(s.un)r.appendChild(h('span',{cls:'shBadge',text:'DONE'}));
  r.addEventListener('click',function(e){if(e.target.tagName!=='BUTTON')detail(it)});
  return r}
function unlockedCount(){var n=0;ITEMS.forEach(function(it){if(isUnlocked(it))n++});return n}
TCA.views.shop=function(body){
  ensureBase();motion();
  var list=h('div',{cls:'list'}),X=calc();
  var eq=st().eq;
  body.appendChild(h('div',{cls:'ph'},[h('span',{text:'SHOP'}),h('span',{cls:'sp'}),h('span',{cls:'chip on',text:'UNLOCKED '+unlockedCount()+'/'+ITEMS.length})]));
  /* top card */
  var av=makeAvatar(5.4,equippedId('border'),equippedId('extra'));av.classList.add('shOn');av.style.margin='.5rem .6rem .5rem .5rem';
  var tx=el('shTx');
  var nmB=h('b',{text:(TCA.PROF&&TCA.PROF.name)||'CUBER'}),fxE=equippedId('effect'),plE=equippedId('plate');if(fxE)fxApply(nmB,fxE);if(plE)plateApply(nmB,plE);tx.appendChild(nmB);
  tx.appendChild(h('small',{text:'Complete quests to unlock items. No payment needed. LEGENDS and MYTHIC items are the hardest. Quests count your timer solves from the day you first opened the shop.'}));
  var row=el('shEq');
  TABS.slice(0,7).forEach(function(t){var e=equippedId(t[0]);if(!e)return;var it=item(e,t[0]);
    row.appendChild(h('button',{cls:'chip',text:it.name+' ✕',onclick:function(){setEq(it)}}))});
  if(row.childNodes.length)tx.appendChild(row);
  var top=el('shTop');top.appendChild(av);top.appendChild(tx);list.appendChild(top);
  var ready=0;ITEMS.forEach(function(it){if(state(it,X).rdy)ready++});
  var tabs=el('shTabs');
  TABS.forEach(function(t){
    var n=t[0]==='quest'?ready:ITEMS.filter(function(it){return it.kind===t[0]&&state(it,X).rdy}).length;
    tabs.appendChild(h('button',{cls:'chip'+(tab===t[0]?' on':''),text:t[1]+(n?' 🎁'+n:''),onclick:function(){tab=t[0];scroll=0;TCA.renderSide()}}))});
  list.appendChild(tabs);
  if(tab==='quest'){
    var qs=ITEMS.filter(function(it){return it.q.t!=='free'}).map(function(it){var s=state(it,X);return{it:it,s:s,k:s.rdy?0:s.un?2:1}});
    qs.sort(function(a,b){return a.k-b.k||b.s.p.f-a.s.p.f});
    qs.forEach(function(o){list.appendChild(qrow(o.it,X))})}
  else{
    var g=el('shGrid');
    var RO={C:0,R:1,E:2,L:3,M:4};ITEMS.map(function(it,i){return{it:it,i:i}}).filter(function(o){return o.it.kind===tab}).sort(function(a,b){return(RO[a.it.rar]||0)-(RO[b.it.rar]||0)||a.i-b.i}).forEach(function(o){g.appendChild(card(o.it,X))});
    list.appendChild(g)}
  body.appendChild(list);
  list.addEventListener('scroll',function(){scroll=list.scrollTop},{passive:true});
  list.scrollTop=scroll;
  /* only animate what is on screen */
  if(io){io.disconnect();io=null}
  var avs=list.querySelectorAll('.shAv');
  if(window.IntersectionObserver){
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===av)return;e.target.classList.toggle('shOn',e.isIntersecting)})},{root:list,rootMargin:'30px'});
    for(var i=0;i<avs.length;i++)if(avs[i]!==av)io.observe(avs[i])}
  else for(var j=0;j<avs.length;j++)avs[j].classList.add('shOn')};

/* ====================================================================== quest completion notice after each solve */
function checkNew(){
  var S=st();if(!S.base)return;
  var X=calc(),found=null;
  ITEMS.forEach(function(it){if(S.notified[it.id]||isUnlocked(it))return;if(prog(it.q,X).done){S.notified[it.id]=1;if(!found)found=it}});
  if(!found)return;
  TCA.persist();
  TCA.toast('🎁 QUEST COMPLETE: '+found.name+' — claim it in the SHOP');
  TCA.beep(880,80);setTimeout(function(){TCA.beep(1175,120)},100);
  if(TCA.view&&TCA.view()==='shop')TCA.renderSide()}
TCA.on('solve',function(){checkNew()});

/* ====================================================================== testing API */
function stats(){var S=st(),by={},full={},leg=0,myth=0,eqk=0;ITEMS.forEach(function(it){by[it.kind]=(by[it.kind]||0);if(isUnlocked(it)){by[it.kind]++;if(it.kind==='legend'){leg++;if(it.rar==='M')myth++}}});
  ['border','effect','plate','banner','title','extra','legend'].forEach(function(k){var t=ITEMS.filter(function(it){return it.kind===k});full[k]=t.length>0&&t.every(isUnlocked);if(equippedId(k))eqk++});
  return{items:unlockedCount()-(S.unlocked['border:bronze']?1:0),legends:leg,mythic:myth,kinds:by,full:full,eqKinds:eqk,total:ITEMS.length}}
function cheatMark(it){var S=st();if(!S.cheatItems)S.cheatItems={};S.cheatItems[it.kind+':'+it.id]=1}
window.TCA_SHOP={preview:function(it,s){return preview(it,s)},stats:stats,find:function(id,kind){return kind?item(id,kind):find(id)},
  unlockItem:function(kind,id,gift){var it=item(id,kind);if(!it)return false;if(!isUnlocked(it))markUnlocked(it);st().notified[it.id]=1;TCA.persist();return true},
  unlockKind:function(kind,gift,cheat){ITEMS.forEach(function(it){if(it.kind===kind&&!isUnlocked(it)){markUnlocked(it);if(cheat)cheatMark(it)}st().notified[it.id]=1});TCA.persist();return true},
  unlockAll:function(cheat){ITEMS.forEach(function(it){if(!isUnlocked(it)){markUnlocked(it);if(cheat)cheatMark(it)}st().notified[it.id]=1});TCA.persist();return true},
  lockCheat:function(){var S=st(),c=S.cheatItems||{};Object.keys(c).forEach(function(k){delete S.unlocked[k]});S.cheatItems={};TCA.persist()},
  celebrateRandom:function(){var it=ITEMS[Math.floor(Math.random()*ITEMS.length)];celebrate(it)},
  items:ITEMS,borders:BD,calc:calc,questProgress:function(it){if(typeof it==='string')it=find(it);return prog(it.q,calc())},
  unlock:function(id){var it=find(id);if(!it)return false;markUnlocked(it);TCA.persist();return true},
  equip:function(id){var it=find(id);if(!it||!isUnlocked(it))return false;st().eq[it.kind]=it.id;TCA.persist();return true},
  state:st,makeAvatar:makeAvatar,checkNew:checkNew,ensureBase:ensureBase,isUnlocked:function(id){return isUnlocked(find(id))}};
})();
