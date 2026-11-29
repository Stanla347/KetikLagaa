"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const KUNCI = "ketiklaga-v1";
const awal = () => ({posisi:1, bintang:{}, bab:0, xp:0, riwayat:[], sulit:{}, gagal:{}, lencana:[], hari:"", beruntun:0, harian:0, ketat:true, suara:true, bantuan:true});
let S = awal();
try { S = Object.assign(awal(), JSON.parse(localStorage.getItem(KUNCI)) || {}); } catch(e){}
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch(e){} };
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const tanggal = (d=new Date()) => `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;

const LENCANA = [
 ["awal","Langkah Pertama","Menangkan 1 duel"],
 ["tepat","Tanpa Cela","Menang tanpa satu kata pun salah"],
 ["kombo","Raja Kombo","Capai kombo 15"],
 ["kilat","Jari Kilat","Capai 70 KPM"],
 ["cerita","Pahlawan Aksara","Tamatkan mode cerita"],
 ["rajin","Rajin Latihan","Bermain 3 hari berturut-turut"]
];
const PANGKAT = ["Pemula","Perintis","Pendekar","Jawara","Maestro","Legenda"];

/* ---------- suara ---------- */
let AC;
function nada(f, d=.06, type="square", v=.035){
  if(!S.suara) return;
  try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume();
    const o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime; o.type=type; o.frequency.value=f;
    g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t+d);
  }catch(e){}
}

/* ---------- halaman ---------- */
let halaman = "";
function buka(nama){
  halaman = nama;
  document.body.classList.toggle("sedang-main", nama==="game"); $("#beranda").hidden = nama!=="beranda"; $("#game").hidden = nama!=="game";
  if(nama==="beranda"){ berhenti(); renderBeranda(); }
}
function ke(id){ buka("beranda"); const el=document.getElementById(id); if(el) el.scrollIntoView({behavior:"smooth"}); }

function renderBeranda(){
  const rank = Math.min(PANGKAT.length-1, Math.floor(S.xp/600));
  $("#pangkat").textContent = PANGKAT[rank]; $("#xp").textContent = S.xp; 
  $("#xpbar").style.width = (rank===PANGKAT.length-1?100:(S.xp%600)/6)+"%";
  $("#beruntun").textContent = S.beruntun;
  const h = S.hari===tanggal()? Math.min(3,S.harian):0;
  $("#harian").textContent = h>=3 ? "Misi hari ini selesai!" : `Misi harian: menangkan 3 duel (${h}/3)`;
  $("#posisi").textContent = S.posisi; $("#targetKini").textContent = LEVEL[S.posisi-1].kpm;
  slot = Math.max(0, Math.min(LEVEL.length-slotN(), slot));
  renderSlot(); renderPeta(); renderCerita(); renderCatatan();
  $$("[data-set]").forEach(c => c.checked = S[c.dataset.set]);
}
const slotN = () => innerWidth<560 ? 2 : 4;
let slot = 0;
function renderSlot(){
  $("#slot").innerHTML = LEVEL.slice(slot, slot+slotN()).map((l,i)=>{ const n=slot+i+1, buka=n<=S.posisi, b=S.bintang[n]||0;
    return `<div class="slot"><b>Level ${n}</b><span>${l.kpm} KPM · ${l.kata} kata</span><span class="bintang" aria-label="${b} dari 3 bintang">${"★".repeat(b)}${"☆".repeat(3-b)}</span>
    <button class="pil" data-level="${n}" ${buka?"":"disabled"}>${buka?(n===S.posisi?"Lawan sekarang":"Ulangi"):"Terkunci"}</button></div>`; }).join("");
}
function renderPeta(){
  $("#peta").innerHTML = LEVEL.map((l,i)=>{const n=i+1, k=n<S.posisi?"lewat":n===S.posisi?"kini":"kunci";
    return `<li class="${k}"><button data-level="${n}" ${n<=S.posisi?"":"disabled"} aria-label="Level ${n}, ${l.kpm} KPM"><b>${n}</b><small>${l.kpm}</small></button></li>`;}).join("");
}
function renderCerita(){
  $("#bab").innerHTML = CERITA.map((c,i)=>`<li><div><b>Bab ${i+1}. ${c.judul}</b><span>Lawan ${c.lawan} · ${c.kpm} KPM</span></div>
    <button class="pil gelap" data-bab="${i}" ${i<=S.bab?"":"disabled"}>${i<S.bab?"Baca ulang":i===S.bab?"Mainkan":"Terkunci"}</button></li>`).join("");
}
let tabAktif = "riwayat";
function renderCatatan(){
  $$("[data-tab]").forEach(b=>b.setAttribute("aria-selected", b.dataset.tab===tabAktif));
  let h = "";
  if(tabAktif==="riwayat") h = S.riwayat.length ? S.riwayat.slice(0,6).map(r=>`<li><span>${esc(r.nama)}</span><b>${r.kpm} KPM</b><span>${r.akurasi}%</span><em>${r.hasil}</em></li>`).join("") : `<li class="kosong">Belum ada duel. Mainkan Level 1, hasilnya akan tercatat di sini.</li>`;
  if(tabAktif==="lencana") h = LENCANA.map(([id,n,d])=>`<li class="${S.lencana.includes(id)?"":"redup"}"><span><b>${n}</b></span><span>${d}</span><em>${S.lencana.includes(id)?"Diraih":"Belum"}</em></li>`).join("");
  if(tabAktif==="sulit"){ const w=Object.entries(S.sulit).sort((a,b)=>b[1]-a[1]).slice(0,8);
    h = w.length ? w.map(([k,n])=>`<li><span><b>${esc(k)}</b></span><em>salah ${n}x</em></li>`).join("") + `<li><button class="pil gelap" data-mulai="sulit">Latih kata ini</button></li>` : `<li class="kosong">Kata yang sering salah akan muncul di sini untuk dilatih.</li>`; }
  $("#catatan").innerHTML = h;
}

/* ---------- mesin permainan ---------- */
let G = null, jam = null;
const acak = a => a[Math.floor(Math.random()*a.length)];
function kataAcak(n, porsiSulit){ const out=[]; while(out.length<n){ const w = acak(Math.random()<porsiSulit?KATA_LANJUT:KATA_DASAR); if(w!==out[out.length-1]) out.push(w);} return out; }
const pecah = t => t.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[–—]/g,"-").replace(/…/g,"...").trim().split(/\s+/).filter(Boolean);

function siapkan(opsi){
  berhenti();
  const o = Object.assign({jenis:"level", latihan:false}, opsi);
  let c = {nyawa:Infinity, batas:0, target:0, lawan:"Boneka Latih", warna:"#e8552f", judul:"", kata:[], tema:0};
  if(o.jenis==="level"){
    const L = LEVEL[o.n-1];
    c.kata = kataAcak(L.kata, Math.min(.7,(o.n-1)*.09)); c.target = L.kpm; c.lawan = L.lawan; c.warna = L.warna; c.tema = o.n-1;
    c.judul = (o.latihan?"Latihan ":"")+`Level ${o.n}`; if(!o.latihan) c.nyawa = S.ketat?1:3;
  } else if(o.jenis==="cerita"){
    const B = CERITA[o.n]; Object.assign(c,{kata:pecah(B.teks), target:B.kpm, lawan:B.lawan, warna:B.warna, judul:`Bab ${o.n+1}. ${B.judul}`, tema:o.n, nyawa:5});
  } else if(o.jenis==="teks"){
    Object.assign(c,{kata:pecah(o.teks), judul:o.judul, lawan:"Naga Paragraf", warna:"#7048e8", tema:1});
  } else if(o.jenis==="tes"){
    const sulit = o.sulit ? .75 : 0;
    Object.assign(c,{kata:kataAcak(80,sulit), judul:`Tes ${o.detik} detik`, batas:o.detik, lawan:"Si Waktu", warna:"#0b7285", tema:2});
  } else if(o.jenis==="sulit"){
    const w = Object.keys(S.sulit).sort((a,b)=>S.sulit[b]-S.sulit[a]).slice(0,8);
    const list=[]; for(let i=0;i<24;i++) list.push(w.length?w[i%w.length]:acak(KATA_DASAR));
    Object.assign(c,{kata:list, judul:"Latihan kata sulit"});
  }
  if(c.target && !o.latihan) c.batas = c.kata.join(" ").length/5/c.target*60;
  G = Object.assign(c,{o, i:0, benar:0, salah:0, huruf:0, ketuk:0, tepat:0, kombo:0, komboMax:0, mulai:0, usai:false, hasil:[], sisa:c.nyawa, terakhir:0, jeda:0});

  buka("game"); window.scrollTo(0,0);
  Arena.reset(G.lawan, G.warna, G.tema);
  $("#hasil").hidden = true; $("#tirai").hidden = true;
  $("#judulGame").textContent = G.judul;
  $("#aturan").textContent = o.jenis==="level" ? (o.latihan ? "Tanpa waktu dan tanpa hukuman. Perhatikan jari yang disarankan."
      : `Capai ${G.target} KPM. ${S.ketat?"Satu kata salah":"Tiga kata salah"} atau waktu habis, ${o.n>1?"kamu turun ke level "+(o.n-1):"level 1 diulang"}. Keluar atau mengulang di tengah duel juga dihitung kalah.`)
    : o.jenis==="cerita" ? `Capai ${G.target} KPM sebelum waktu habis. Kamu punya 5 nyawa.`
    : o.jenis==="tes" ? "Ketik sebanyak mungkin sebelum waktu habis." : "Selesaikan seluruh teks. Ketepatan lebih penting daripada cepat.";
  $("#tesOpsi").hidden = o.jenis!=="tes";
  if(o.jenis==="tes"){ $("#detik").value=o.detik; $("#sulit").value=o.sulit?"1":""; }
  /* scaffolding memudar: panduan penuh di level awal, kembali bila gagal 2x */
  const gagal = o.jenis==="level" ? (S.gagal[o.n]||0) : 0;
  G.panduan = o.latihan || o.jenis==="sulit" || (S.bantuan && (o.jenis!=="level" || o.n<=3 || gagal>=2));
  G.bayang = !!c.target && !o.latihan && (o.jenis!=="level" || o.n<=6 || gagal>=2) && S.bantuan;
  $("#keyboard").hidden = $("#jari").hidden = !G.panduan;
  $("#pelatih").textContent = o.latihan ? "Komo: Pelan saja. Mata ke layar, bukan ke keyboard."
    : gagal>=2 ? "Komo: Bantuan aku nyalakan lagi. Ikuti garis biru, itu kecepatan targetmu."
    : G.bayang ? "Komo: Garis biru menunjukkan kata yang harus kamu capai agar tepat waktu."
    : o.jenis==="level" ? "Komo: Kamu sudah mahir. Roda bantu dilepas!" : "Komo: Mulai mengetik kapan pun kamu siap.";
  $("#kata").innerHTML = G.kata.map(w=>`<span>${esc(w)}</span>`).join(" ");
  const inp=$("#ketik"); inp.value=""; inp.disabled=false; inp.focus({preventScroll:true});
  tandai(); hud();
  jam = setInterval(detak, 80);
}
function berhenti(){ clearInterval(jam); jam=null; if(G) G.usai=true; }
const lewat = () => G.mulai ? (performance.now()-G.mulai-G.jeda)/1000 : 0;
const kpm = () => { const t=lewat(); return t<1 ? 0 : Math.round(G.huruf/5/(t/60)); };
const akurasi = () => G.ketuk ? Math.round(G.tepat/G.ketuk*100) : 100;

function hud(){
  $("#hKpm").textContent = kpm(); $("#hTarget").textContent = G.target || "-";
  $("#hAk").textContent = akurasi()+"%"; $("#hKombo").textContent = G.kombo;
  const t = G.batas ? Math.max(0,G.batas-lewat()) : lewat();
  $("#hWaktu").textContent = `${String(Math.floor(t/60)).padStart(2,"0")}:${String(Math.floor(t%60)).padStart(2,"0")}`;
  $("#hNyawa").textContent = G.sisa===Infinity ? "∞" : "♥".repeat(Math.max(0,G.sisa)) || "0";
  const p = G.batas ? Math.min(1,lewat()/G.batas) : G.i/G.kata.length;
  $("#waktuBar").style.width = (G.batas ? (1-p) : p)*100+"%";
}
function detak(){
  if(!G || G.usai) return;
  if(G.mulai && !$("#tirai").hidden) return;
  if(G.mulai && G.batas){ Arena.pressure(lewat()/G.batas); if(lewat()>=G.batas) return selesai(G.o.jenis==="tes" ? true : false, "Waktu habis"); }
  if(G.o.jenis==="tes" && G.mulai && performance.now()-G.terakhir>6000){ G.o.diam=true; return siapkan(G.o); }
  if(G.bayang && G.mulai){
    const total = G.kata.join(" ").length * Math.min(1,lewat()/G.batas); let n=0, j=0;
    while(j<G.kata.length-1 && n+G.kata[j].length+1<=total){ n+=G.kata[j].length+1; j++; }
    $$("#kata span").forEach((s,i)=>s.classList.toggle("bayang", i===j));
  }
  hud();
}
function tandai(){
  const els = $$("#kata span"), el = els[G.i], v = $("#ketik").value;
  els.forEach((s,i)=>{ s.classList.toggle("kini", i===G.i); });
  if(!el) return;
  el.classList.toggle("keliru", !G.kata[G.i].startsWith(v));
  const box=$("#kata"); box.scrollTop = Math.max(0, el.offsetTop - els[0].offsetTop - el.offsetHeight*0.2);
  petunjuk(v);
}
const BARIS = ["qwertyuiop","asdfghjkl;","zxcvbnm,./"];
const JARI = {q:0,a:0,z:0,w:1,s:1,x:1,e:2,d:2,c:2,r:3,f:3,v:3,t:3,g:3,b:3,y:6,h:6,n:6,u:6,j:6,m:6,i:7,k:7,",":7,o:8,l:8,".":8,p:9,";":9,"/":9};
const NAMA = {0:"kelingking kiri",1:"jari manis kiri",2:"jari tengah kiri",3:"telunjuk kiri",6:"telunjuk kanan",7:"jari tengah kanan",8:"jari manis kanan",9:"kelingking kanan"};
function petunjuk(v){
  if(!G.panduan) return;
  const w=G.kata[G.i]||"", ok=w.startsWith(v);
  const c = !ok ? "hapus" : v.length<w.length ? w[v.length] : " ";
  const k = c.length===1 ? c.toLowerCase() : c;
  $$("#keyboard [data-k]").forEach(e=>e.classList.toggle("tuju", e.dataset.k===k || (e.dataset.k==="shift" && c.length===1 && c!==c.toLowerCase())));
  $("#jari").textContent = c==="hapus" ? "Ada huruf keliru. Tekan Backspace untuk memperbaiki." : c===" " ? "Tekan Spasi dengan ibu jari." :
    `Huruf berikutnya: ${c}` + (k in JARI ? ` (${NAMA[JARI[k]]}${c!==k?" + Shift":""})` : "");
}
function masuk(){
  if(!G || G.usai) return;
  const inp=$("#ketik"); let v=inp.value;
  const now=performance.now();
  if(!G.mulai && v.trim()){ G.mulai=now; }
  G.terakhir=now;
  /* satu atau beberapa kata sekaligus (keyboard ponsel) */
  while(/\s/.test(v)){
    const m = v.match(/^(\S*)\s+([\s\S]*)$/);
    v = m[2]; if(m[1]) kirim(m[1]); if(G.usai) return;
  }
  inp.value = v;
  if(G.i===G.kata.length-1 && v===G.kata[G.i]){ kirim(v); inp.value=""; return; }
  tandai(); hud();
}
function ketukan(e){
  if(!G || G.usai || e.inputType && !e.inputType.startsWith("insert")) return;
  const d=e.data; if(!d || d===" ") return;
  const v=$("#ketik").value, w=G.kata[G.i]||"";
  G.ketuk++; if(w.startsWith(v)){ G.tepat++; Arena.key(); nada(380+Math.min(G.kombo,20)*18,.04); } else nada(130,.09,"sawtooth");
}
function kirim(t){
  const w=G.kata[G.i], el=$$("#kata span")[G.i], ok = t===w;
  el.classList.remove("kini","keliru","bayang"); el.classList.add(ok?"benar":"salah");
  G.i++;
  if(ok){ G.benar++; G.huruf+=w.length+(G.i<G.kata.length?1:0); G.kombo++; G.komboMax=Math.max(G.komboMax,G.kombo);
    if(S.sulit[w] && G.o.jenis==="sulit" && --S.sulit[w]<=0) delete S.sulit[w];
    Arena.hit(G.kombo, G.o.jenis==="tes" ? 1-lewat()/G.batas : 1-G.benar/G.kata.length); nada(660,.08,"triangle",.05);
  } else { G.salah++; G.kombo=0; G.sisa--; const k=w.toLowerCase().replace(/[^a-z-]/g,""); if(k) S.sulit[k]=(S.sulit[k]||0)+1;
    Arena.hurt(G.sisa===Infinity ? Math.max(.12,1-G.salah*.08) : G.sisa/G.nyawa); nada(90,.22,"sawtooth",.07);
    if(G.sisa<=0){ simpan(); return selesai(false, `Salah ketik pada kata “${w}”`); }
  }
  if(G.o.jenis==="tes" && G.kata.length-G.i<30){ const more=kataAcak(40,G.o.sulit?.75:0); G.kata.push(...more); $("#kata").insertAdjacentHTML("beforeend"," "+more.map(x=>`<span>${x}</span>`).join(" ")); }
  if(G.i>=G.kata.length){
    const cukup = !G.target || G.o.latihan || (kpm()>=G.target && lewat()<=G.batas);
    return selesai(cukup, cukup?"":`Kecepatan belum mencapai ${G.target} KPM`);
  }
  tandai(); hud();
}
function raih(id, baru){ if(!S.lencana.includes(id)){ S.lencana.push(id); baru.push(LENCANA.find(l=>l[0]===id)[1]); } }

function selesai(menang, alasan){
  const speed=kpm(), ak=akurasi(), o=G.o; hud();
  G.usai=true; clearInterval(jam); $("#ketik").disabled=true;
  Arena.finish(menang); (menang?[523,659,784,1046]:[330,247,165]).forEach((f,i)=>setTimeout(()=>nada(f,.18,"triangle",.07),i*130));
  const baru=[]; let bintang=0, xp=0, judul = menang?"Menang!":"Kalah", pesan=alasan, lanjut=null;
  const dinilai = !o.latihan && o.jenis!=="sulit";
  if(menang) xp = Math.round(G.benar*(dinilai?4:1) + G.komboMax*2);
  if(o.jenis==="level" && dinilai){
    if(menang){
      bintang = 1 + (speed>=G.target*1.1) + (G.salah===0);
      S.bintang[o.n]=Math.max(S.bintang[o.n]||0,bintang); S.gagal[o.n]=0;
      if(o.n===S.posisi && o.n<LEVEL.length) S.posisi++;
      if(o.n<LEVEL.length){ pesan=`Level ${o.n+1} terbuka. Target naik menjadi ${LEVEL[o.n].kpm} KPM.`; lanjut={teks:`Lanjut ke Level ${o.n+1}`, o:{jenis:"level",n:o.n+1}}; }
      else pesan="Kamu menaklukkan semua level. Raja Ketik sejati!";
    } else {
      S.gagal[o.n]=(S.gagal[o.n]||0)+1;
      const turun=Math.max(1,o.n-1); S.posisi=Math.min(S.posisi,turun);
      pesan = `${alasan}. ` + (o.n>1?`Kamu kembali ke Level ${turun}.`:"Level 1 diulang.");
      lanjut={teks: o.n>1?`Bangkit di Level ${turun}`:"Coba lagi", o:{jenis:"level",n:turun}};
    }
  } else if(o.jenis==="cerita"){
    if(menang){ S.bab=Math.max(S.bab,o.n+1); pesan=CERITA[o.n].akhir;
      if(o.n+1<CERITA.length) lanjut={teks:"Bab berikutnya", bab:o.n+1}; else raih("cerita",baru);
    } else lanjut={teks:"Ulangi bab ini", o};
  } else if(o.jenis==="tes"){ judul="Waktu habis"; pesan=`${G.benar} kata benar, ${G.salah} kata salah.`; lanjut={teks:"Tes lagi", o}; }
  else { judul = "Selesai"; pesan = o.latihan ? "Latihan beres. Sekarang coba tantangannya." : `${G.benar} kata benar, ${G.salah} kata salah.`;
    lanjut = o.latihan ? {teks:"Mulai tantangan", o:{jenis:"level",n:o.n}} : {teks:"Ulangi", o}; }

  if(menang && dinilai){
    raih("awal",baru); if(G.salah===0) raih("tepat",baru);
  }
  if(G.komboMax>=15) raih("kombo",baru);
  if(speed>=70 && G.benar>=10) raih("kilat",baru);
  const h=tanggal();
  if(S.hari!==h){ const k=new Date(); k.setDate(k.getDate()-1); S.beruntun = S.hari===tanggal(k)?S.beruntun+1:1; S.hari=h; S.harian=0; }
  if(menang && dinilai){ S.harian++; if(S.harian===3){ xp+=100; baru.push("Misi harian +100 XP"); } }
  if(S.beruntun>=3) raih("rajin",baru);
  S.xp+=xp; S.riwayat.unshift({nama:G.judul, kpm:speed, akurasi:ak, hasil: o.jenis==="tes"||!dinilai?"Selesai":menang?"Menang":"Kalah"}); S.riwayat=S.riwayat.slice(0,20); simpan();

  const latihanBtn = o.jenis==="level" && !menang && !o.latihan;
  G.lanjut = lanjut;
  setTimeout(()=>{ if(!G || !G.usai || halaman!=="game") return;
    $("#rJudul").textContent=judul; $("#rJudul").className=menang?"menang":"kalah";
    $("#rBintang").textContent = bintang ? "★".repeat(bintang)+"☆".repeat(3-bintang) : ""; $("#rBintang").hidden=!bintang;
    $("#rPesan").textContent=pesan;
    $("#rAngka").innerHTML=`<div><b>${speed}</b><span>KPM</span></div><div><b>${ak}%</b><span>akurasi</span></div><div><b>${G.komboMax}</b><span>kombo</span></div><div><b>+${xp}</b><span>XP</span></div>`;
    $("#rLencana").textContent = baru.length ? "Hadiah baru: "+baru.join(", ") : "";
    $("#rLanjut").hidden=!lanjut; if(lanjut) $("#rLanjut").textContent=lanjut.teks;
    $("#rLatih").hidden=!latihanBtn; $("#hasil").hidden=false; (lanjut?$("#rLanjut"):$("#rKeluar")).focus();
  }, 1100);
}

/* ---------- dialog ---------- */
function dialog(html){ $("#isiDialog").innerHTML=html; $("#dialog").hidden=false; const b=$("#isiDialog button, #isiDialog textarea"); if(b) b.focus(); }
const tutup = () => $("#dialog").hidden = true;
function mulaiLevel(n){
  const L=LEVEL[n-1];
  dialog(`<h3>Level ${n}: lawan ${L.lawan}</h3><p>Ketik ${L.kata} kata dengan kecepatan minimal <b>${L.kpm} KPM</b>. ${S.ketat?"Satu kata salah":"Tiga kata salah"} berarti kalah${n>1?" dan turun satu level":""}.</p>
   <p class="kecil">Salah huruf masih bisa dihapus sebelum menekan Spasi.</p>
   <div class="aksi"><button class="tombol" data-go="${n}">Mulai duel</button><button class="tombol putih" data-latih="${n}">Latihan dulu</button></div>`);
}
function mulaiBab(i){ const B=CERITA[i]; dialog(`<h3>Bab ${i+1}. ${B.judul}</h3><p>${B.intro}</p><div class="aksi"><button class="tombol" data-gobab="${i}">Hadapi ${B.lawan}</button></div>`); }
function modeTeks(){
  dialog(`<h3>Mode teks</h3><p>Pilih bacaan atau tempel teksmu sendiri.</p><div class="daftar">${TEKS.map((t,i)=>`<button class="pil gelap" data-teks="${i}">${t.judul}</button>`).join("")}</div>
   <label for="sendiri">Teks sendiri (maksimal 2000 karakter)</label><textarea id="sendiri" rows="4" maxlength="2000" placeholder="Tempel paragraf di sini"></textarea><p id="galat" class="galat" role="alert"></p>
   <div class="aksi"><button class="tombol" data-sendiri>Ketik teks ini</button></div>`);
}

/* ---------- kejadian ---------- */
document.addEventListener("click", e=>{
  const b=e.target.closest("button, a[data-ke]"); if(!b) return; const d=b.dataset;
  if(d.ke){ e.preventDefault(); tutup(); ke(d.ke); $("#menu").classList.remove("buka"); }
  else if(d.level) mulaiLevel(+d.level);
  else if(d.go){ tutup(); siapkan({jenis:"level",n:+d.go}); }
  else if(d.latih){ tutup(); siapkan({jenis:"level",n:+d.latih,latihan:true}); }
  else if(d.bab) mulaiBab(+d.bab);
  else if(d.gobab){ tutup(); siapkan({jenis:"cerita",n:+d.gobab}); }
  else if(d.teks){ const t=TEKS[+d.teks]; tutup(); siapkan({jenis:"teks",teks:t.teks,judul:t.judul}); }
  else if("sendiri" in d){ const v=$("#sendiri").value.trim(); if(pecah(v).length<3){ $("#galat").textContent="Tulis minimal 3 kata."; return; } tutup(); siapkan({jenis:"teks",teks:v,judul:"Teks pilihanmu"}); }
  else if(d.mulai){ const m=d.mulai; if(m==="petualangan") mulaiLevel(S.posisi); if(m==="cerita") mulaiBab(Math.min(S.bab,CERITA.length-1)); if(m==="teks") modeTeks(); if(m==="tes") siapkan({jenis:"tes",detik:60}); if(m==="sulit") siapkan({jenis:"sulit"}); }
  else if(d.tab){ tabAktif=d.tab; renderCatatan(); }
});
$("#prev").onclick=()=>{ slot-=slotN(); renderBeranda(); };
$("#next").onclick=()=>{ slot+=slotN(); renderBeranda(); };
$("#tombolMenu").onclick=()=>$("#menu").classList.toggle("buka");
$("#tutupDialog").onclick=tutup;
$("#atas").onclick=()=>scrollTo({top:0,behavior:"smooth"});
$$("[data-set]").forEach(c=>c.onchange=()=>{ S[c.dataset.set]=c.checked; simpan(); });
$("#hapus").onclick=e=>{ const b=e.currentTarget; if(b.dataset.yakin){ S=awal(); slot=0; simpan(); renderBeranda(); delete b.dataset.yakin; b.textContent="Hapus progres"; } else { b.dataset.yakin=1; b.textContent="Klik sekali lagi untuk menghapus"; } };
const inp=$("#ketik");
inp.addEventListener("input", e=>{ ketukan(e); masuk(); });
["paste","drop"].forEach(n=>inp.addEventListener(n,e=>e.preventDefault()));
inp.addEventListener("blur", ()=>{ if(G && !G.usai && G.mulai && G.o.jenis!=="tes"){ G.jedaMulai=performance.now(); $("#tirai").hidden=false; } });
inp.addEventListener("focus", ()=>{ if(G && G.jedaMulai){ G.jeda+=performance.now()-G.jedaMulai; G.jedaMulai=0; } $("#tirai").hidden=true; });
$("#tirai").onclick=()=>inp.focus();
$("#ulang").onclick=()=>{ if(!G) return; if(G.o.jenis==="level" && !G.o.latihan && G.mulai && !G.usai) return selesai(false,"Duel diulang di tengah jalan"); siapkan(G.o); };
$("#keluar").onclick=()=>{ if(G && G.o.jenis==="level" && !G.o.latihan && G.mulai && !G.usai){ S.posisi=Math.min(S.posisi,Math.max(1,G.o.n-1)); simpan(); } buka("beranda"); scrollTo(0,0); };
$("#rKeluar").onclick=()=>{ buka("beranda"); scrollTo(0,0); };
$("#rLanjut").onclick=()=>{ const l=G.lanjut; if(l.bab!==undefined){ buka("beranda"); mulaiBab(l.bab); } else siapkan(l.o); };
$("#rLatih").onclick=()=>siapkan({jenis:"level",n:G.o.n,latihan:true});
const ubahTes=()=>siapkan({jenis:"tes",detik:+$("#detik").value,sulit:!!$("#sulit").value});
$("#detik").onchange=ubahTes; $("#sulit").onchange=ubahTes;
document.addEventListener("keydown", e=>{ if(e.key==="Escape"){ if(!$("#dialog").hidden) tutup(); else if(halaman==="game") $("#ulang").click(); } });

$("#keyboard").innerHTML = BARIS.map((r,i)=>`<div>${i===2?'<kbd data-k="shift" class="lebar">Shift</kbd>':""}${[...r].map(c=>`<kbd data-k="${c}" class="j${JARI[c]}">${c}</kbd>`).join("")}${i===0?'<kbd data-k="hapus" class="lebar">⌫</kbd>':""}</div>`).join("")+'<div><kbd data-k=" " class="spasi">Spasi</kbd></div>';
Arena.init($("#arena"));
buka("beranda");
