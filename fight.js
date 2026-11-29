"use strict";
/* Arena duel stickman. Koordinat pose: kaki di y=0, menghadap kanan. */
const Arena = (() => {
  const P = (hx,hy,nx,ny,px,py,e1x,e1y,h1x,h1y,e2x,e2y,h2x,h2y,k1x,k1y,f1x,f1y,k2x,k2y,f2x,f2y) =>
    [hx,hy,nx,ny,px,py,e1x,e1y,h1x,h1y,e2x,e2y,h2x,h2y,k1x,k1y,f1x,f1y,k2x,k2y,f2x,f2y];
  const POSE = {
    siap:   P(4,-104, 0,-90, -4,-50, -12,-70, 10,-80, 16,-68, 28,-86, -18,-26, -24,0, 14,-26, 22,0),
    jab:    P(16,-102, 10,-89, -2,-50, -10,-72, 6,-82, 36,-86, 62,-88, -18,-26, -32,0, 20,-26, 28,0),
    hook:   P(18,-100, 10,-87, -2,-49, 34,-84, 60,-78, -4,-68, 12,-80, -18,-24, -30,0, 20,-26, 30,0),
    tendang:P(-14,-101, -12,-87, -2,-50, -30,-72, -20,-90, 10,-70, 20,-90, 28,-56, 62,-64, -8,-26, -12,0),
    terbang:P(-18,-104, -14,-91, 0,-60, -32,-80, -44,-92, -4,-74, 14,-92, 32,-60, 66,-56, -14,-40, -32,-26),
    jurus:  P(12,-98, 6,-86, -6,-48, 24,-72, 44,-70, 26,-66, 46,-64, -26,-26, -38,0, 20,-26, 30,0),
    sakit:  P(-26,-96, -18,-84, -4,-48, -32,-66, -44,-80, -2,-62, -14,-48, -16,-24, -20,0, 12,-24, 14,0),
    ko:     P(-70,-8, -56,-9, -18,-10, -58,-2, -80,-2, -40,-22, -26,-4, 4,-22, 24,-2, 10,-6, 40,-4),
    menang: P(0,-108, 0,-93, 0,-52, -22,-102, -26,-128, 22,-102, 26,-128, -12,-26, -18,0, 12,-26, 18,0)
  };
  let cv, ctx, W = 800, H = 240, last = 0, shake = 0, flash = 0;
  let bits = [], texts = [], balls = [];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mk = (dir, color) => ({dir, color, pose:POSE.siap.slice(), target:"siap", hold:0, lunge:0, lungeT:0, hp:1, ko:false, y:0});
  let hero = mk(1,"#14324a"), foe = mk(-1,"#e8552f"), pressure = 0, names = ["Kamu","Lawan"], sky = 0;

  function resize(){
    if(!cv) return;
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio||1, 2);
    if(!r.width) return;
    W = r.width; H = r.height; cv.width = W*d; cv.height = H*d; ctx.setTransform(d,0,0,d,0,0);
  }
  const scale = () => Math.min(1.25, Math.max(.62, Math.min(W/620, H/200)));
  const baseX = f => f.dir === 1 ? W*0.27 : W*0.73 - pressure*(W*0.46 - 90*scale());
  const act = (f, name, time, lunge) => { if(f.ko) return; f.target = name; f.hold = time; f.lungeT = lunge; };
  function burst(x,y,color,n){
    for(let i=0;i<n;i++){const a=Math.random()*6.283, v=60+Math.random()*220;
      bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.5,color});}
  }
  function say(text,x,y,color){ texts = []; texts.push({text,x,y,l:.9,color}); }
  /* jarak lunge supaya pukulan benar-benar mengenai lawan */
  const reach = () => Math.max(0, Math.abs(baseX(foe)-baseX(hero)) - 78*scale());
  let jabSide = 0;

  return {
    init(canvas){ cv = canvas; ctx = cv.getContext("2d"); addEventListener("resize", resize);
      if(window.ResizeObserver) new ResizeObserver(resize).observe(cv); requestAnimationFrame(loop); },
    reset(foeName, color, theme=0){
      hero = mk(1,"#14324a"); foe = mk(-1,color); names = ["Kamu", foeName]; pressure = 0; sky = theme%3;
      bits = []; texts = []; balls = []; shake = 0; resize();
    },
    key(){ jabSide ^= 1; act(hero, jabSide ? "jab" : "hook", .12, 14*scale()); },
    hit(combo, remaining){
      foe.hp = Math.max(0, remaining);
      if(combo && combo % 10 === 0){
        act(hero,"jurus",.45,0); balls.push({x:baseX(hero)+50*scale(), y:H-34-68*scale()}); say("JURUS KILAT!", W/2, 54, "#e67700"); return;
      }
      const m = combo % 5 === 0 ? "terbang" : (combo % 2 ? "tendang" : "jab");
      act(hero, m, .24, reach()); act(foe,"sakit",.24,-14);
      const x = baseX(foe)-6, y = H-34-(m==="jab"?86:60)*scale();
      burst(x,y,"#ffb703", m==="terbang"?22:10); shake = m==="terbang"?7:3;
      if(combo>=3) say(combo+"x KOMBO", W/2, 76, "#087f5b");
    },
    hurt(hp){
      hero.hp = Math.max(0,hp); act(foe,"tendang",.3,reach()); act(hero,"sakit",.4,-26);
      burst(baseX(hero)+8, H-34-70*scale(), "#e03131", 16); shake = 9; flash = .25;
      say("AWAS, SALAH!", W/2, 76, "#c92a2a");
    },
    pressure(v){ pressure = Math.max(0, Math.min(1, v)); },
    finish(won){
      const w = won?hero:foe, l = won?foe:hero;
      if(!won){ act(foe,"terbang",.4,reach()); shake = 12; burst(baseX(hero),H-34-60*scale(),"#e03131",26); }
      else { burst(baseX(foe),H-34-60*scale(),"#ffb703",34); shake = 10; }
      l.hp = 0; l.ko = true; l.target = "ko"; l.lungeT = -30;
      setTimeout(()=>{ if(l.ko){ w.target="menang"; w.hold=99; w.lungeT=0; } }, 420);
      say(won?"MENANG!":"K.O.", W/2, 70, won?"#087f5b":"#c92a2a");
    }
  };

  function drawMan(f, t){
    const s = scale(), x = baseX(f) + f.lunge*f.dir, y = H-34;
    const bob = (f.target==="siap" && !calm) ? Math.sin(t/190 + (f.dir>0?0:2))*2.5 : 0;
    const p = f.pose, q = i => [x + p[i]*s*f.dir, y + (p[i+1] + (i<16||i===18?bob:0))*s];
    ctx.fillStyle="rgba(0,0,0,.14)"; ctx.beginPath(); ctx.ellipse(x,y+3,38*s,6*s,0,0,6.283); ctx.fill();
    ctx.strokeStyle = f.color; ctx.lineWidth = 7*s; ctx.lineCap = ctx.lineJoin = "round";
    const line = (...ids) => { ctx.beginPath(); ids.forEach((i,n)=>{const [a,b]=q(i); n?ctx.lineTo(a,b):ctx.moveTo(a,b);}); ctx.stroke(); };
    line(2,4); line(2,6,8); line(2,10,12); line(4,14,16); line(4,18,20);
    const [hx,hy] = q(0); ctx.fillStyle=f.color; ctx.beginPath(); ctx.arc(hx,hy,14*s,0,6.283); ctx.fill();
    /* ikat kepala */
    ctx.strokeStyle = f.dir===1 ? "#ffc300" : "#fff"; ctx.lineWidth = 4*s;
    ctx.beginPath(); ctx.moveTo(hx-13*s,hy-4*s); ctx.lineTo(hx+13*s,hy-4*s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx-13*s*f.dir,hy-4*s); ctx.lineTo(hx-27*s*f.dir,hy+(Math.sin(t/90)*4-1)*s); ctx.stroke();
    ctx.fillStyle="#fff"; ctx.fillRect(hx+4*s*f.dir-2*s, hy+1*s, 4*s, (f.ko?1.5:4)*s);
  }
  function hpBar(x,w,v,name,right,color){
    ctx.fillStyle="rgba(255,255,255,.85)"; ctx.fillRect(x,14,w,12);
    ctx.fillStyle=color; ctx.fillRect(right?x+w*(1-v):x,14,w*v,12);
    ctx.strokeStyle="#14324a"; ctx.lineWidth=2; ctx.strokeRect(x,14,w,12);
    ctx.fillStyle="#14324a"; ctx.font="800 13px 'Baloo 2', sans-serif"; ctx.textAlign=right?"right":"left";
    ctx.fillText(name, right?x+w:x, 43);
  }
  function scenery(t){
    const g = [["#cdefff","#f2fbff","#8fd18a","#5fb96f"],["#ffe3c2","#fff6e8","#7ccaa6","#3fa585"],["#d9d4ff","#f4f2ff","#7fb8c9","#4c8fa8"]][sky];
    const gr = ctx.createLinearGradient(0,0,0,H); gr.addColorStop(0,g[0]); gr.addColorStop(1,g[1]);
    ctx.fillStyle=gr; ctx.fillRect(-20,-20,W+40,H+40);
    ctx.fillStyle="#fff";
    for(let i=0;i<3;i++){const x=((i*0.37*W + (calm?0:t*0.006*(i+1)))%(W+120))-60, y=56+i*18;
      [[0,0,14],[16,-7,17],[34,0,13]].forEach(c=>{ctx.beginPath();ctx.arc(x+c[0],y+c[1],c[2],0,6.283);ctx.fill();});}
    const hill=(color,h,off,n)=>{ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-20,H);
      for(let x=-20;x<=W+20;x+=10) ctx.lineTo(x,H-h-Math.sin(x/W*n+off)*26);ctx.lineTo(W+20,H);ctx.fill();};
    hill(g[2],68,1,7); hill(g[3],42,3.4,10);
    ctx.fillStyle="#e9c46a"; ctx.fillRect(-20,H-36,W+40,56);
    ctx.fillStyle="#d4a94e"; ctx.fillRect(-20,H-36,W+40,4);
  }
  function loop(t){
    requestAnimationFrame(loop);
    const dt = Math.min(.05,(t-last)/1000 || .016); last = t;
    if(!cv.offsetParent) return;
    ctx.save();
    if(shake>0.3 && !calm){ ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake); } shake *= Math.pow(.002,dt);
    scenery(t);
    for(const f of [hero,foe]){
      if(f.hold>0){ f.hold-=dt; if(f.hold<=0 && !f.ko){ f.target="siap"; f.lungeT=0; } }
      const k = 1-Math.pow(.000001,dt);
      f.pose = f.pose.map((v,i)=>v+(POSE[f.target][i]-v)*k); f.lunge += (f.lungeT-f.lunge)*k;
      drawMan(f,t);
    }
    balls = balls.filter(b=>{ b.x += W*1.5*dt;
      ctx.fillStyle="rgba(255,183,3,.45)";ctx.beginPath();ctx.arc(b.x,b.y,22*scale(),0,6.283);ctx.fill();
      ctx.fillStyle="#fff3bf";ctx.beginPath();ctx.arc(b.x,b.y,12*scale(),0,6.283);ctx.fill();
      if(b.x>=baseX(foe)){ burst(b.x,b.y,"#ffb703",30); shake=10; act(foe,"sakit",.45,-34); return false;} return true; });
    bits = bits.filter(b=>{ b.l-=dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.vy+=420*dt; ctx.fillStyle=b.color; ctx.fillRect(b.x-2.5,b.y-2.5,5,5); return b.l>0; });
    texts = texts.filter(o=>{ o.l-=dt; o.y-=26*dt; ctx.globalAlpha=Math.max(0,Math.min(1,o.l*2)); ctx.font="800 20px 'Baloo 2', sans-serif"; ctx.textAlign="center";
      ctx.lineWidth=5; ctx.strokeStyle="#fff"; const x=Math.max(70,Math.min(W-70,o.x)); ctx.strokeText(o.text,x,o.y); ctx.fillStyle=o.color; ctx.fillText(o.text,x,o.y); ctx.globalAlpha=1; return o.l>0; });
    ctx.restore();
    const bw = Math.min(250, W*.38);
    hpBar(14,bw,hero.hp,names[0],false,"#12b886"); hpBar(W-14-bw,bw,foe.hp,names[1],true,"#fa5252");
    if(flash>0){ flash-=dt; ctx.fillStyle=`rgba(224,49,49,${Math.max(0,flash)})`; ctx.fillRect(0,0,W,H); }
  }
})();
