
const _origFetch = window.fetch;
window.fetch = async function(url, opts={}) {
  const DB = "https://glintchat-ea2c6-default-rtdb.firebaseio.com";
  const body = opts.body ? JSON.parse(opts.body) : {};
  const cleanUrl = String(url).split("?")[0];

  if(cleanUrl === "/api/set_user") {
    let u = (body.username || "").trim().toLowerCase();
    let r = await _origFetch(`${DB}/users/${u}.json`).then(x=>x.json()).catch(()=>null);
    let curAv = (typeof r === "string") ? r : ((r && r.avatar) || "");
    if(!r) await _origFetch(`${DB}/users/${u}.json`, {method:"PUT", body:JSON.stringify({username:u, avatar:"", bio:""})});
    return new Response(JSON.stringify({status:"sukses", username:u, avatar:curAv}));
  }
  if(cleanUrl === "/api/set_avatar") {
    let u = (body.username || "").trim().toLowerCase();
    await _origFetch(`${DB}/users/${u}.json`, {method:"PATCH", body:JSON.stringify({username:u, avatar:body.avatar})});
    return new Response(JSON.stringify({status:"sukses"}));
  }
  if(cleanUrl === "/api/users") {
    let r = await _origFetch(`${DB}/users.json`).then(x=>x.json()).catch(()=>({}));
    let out = {};
    if(r && typeof r === "object") {
      Object.entries(r).forEach(([k, v]) => {
        let uname = k.trim().toLowerCase();
        if(!uname) return;
        if(typeof v === "string") out[uname] = v;
        else if(v && typeof v === "object") out[uname] = v.avatar || "";
        else out[uname] = "";
      });
    }
    return new Response(JSON.stringify(out));
  }
  if(cleanUrl === "/api/bio") {
    if(opts.method === "POST") {
      let u = (body.username || "").trim().toLowerCase();
      await _origFetch(`${DB}/users/${u}.json`, {method:"PATCH", body:JSON.stringify({bio:body.bio})});
      return new Response(JSON.stringify({status:"sukses"}));
    }
    let r = await _origFetch(`${DB}/users.json`).then(x=>x.json()).catch(()=>({}));
    let bios = {};
    if(r && typeof r === "object") Object.entries(r).forEach(([k, v]) => { if(v && typeof v === "object" && v.bio !== undefined) bios[k.trim().toLowerCase()] = v.bio; });
    return new Response(JSON.stringify(bios));
  }
  if(cleanUrl === "/api/online") {
    let qs = new URLSearchParams(String(url).split("?")[1] || "");
    let me = (qs.get("me") || "").trim().toLowerCase();
    let off = qs.get("off") === "1";
    if(me) {
      let pObj = {ts: off ? 0 : (Date.now()/1000), jam: new Date().toTimeString().slice(0,5)};
      await _origFetch(`${DB}/presence/${me}.json`, {method:"PUT", body:JSON.stringify(pObj)}).catch(()=>{});
    }
    let r = await _origFetch(`${DB}/presence.json`).then(x=>x.json()).catch(()=>({}));
    let out = {}, now = Date.now()/1000;
    if(r && typeof r === "object") Object.entries(r).forEach(([k, v]) => {
      if(v && typeof v === "object") out[k.trim().toLowerCase()] = {on: (v.ts > 0 && (now - v.ts) < 15), jam: v.jam || ""};
    });
    return new Response(JSON.stringify(out));
  }
  if(cleanUrl === "/api/typing") {
    if(opts.method === "POST") {
      let key = `${body.me}->${body.to}`;
      await _origFetch(`${DB}/typing/${encodeURIComponent(key)}.json`, {method:"PUT", body:JSON.stringify(body.typing ? Date.now()/1000 : 0)}).catch(()=>{});
      return new Response(JSON.stringify({ok:true}));
    }
    let r = await _origFetch(`${DB}/typing.json`).then(x=>x.json()).catch(()=>({}));
    let out = {}, now = Date.now()/1000;
    if(r && typeof r === "object") Object.entries(r).forEach(([k, v]) => { if(now - Number(v||0) < 5) out[decodeURIComponent(k)] = v; });
    return new Response(JSON.stringify(out));
  }
  if(cleanUrl === "/api/kirim") {
    let id = String(Date.now());
    let msg = {id:id, pengirim:body.pengirim, penerima:body.penerima, tipe:body.tipe||"teks", konten:body.konten, reply:body.reply||"", react:"", read:false, waktu:new Date().toTimeString().slice(0,5)};
    await _origFetch(`${DB}/pesan/${id}.json`, {method:"PUT", body:JSON.stringify(msg)});
    return new Response(JSON.stringify({status:"sukses"}));
  }
  if(cleanUrl === "/api/pesan") {
    let r = await _origFetch(`${DB}/pesan.json`).then(x=>x.json()).catch(()=>({}));
    return new Response(JSON.stringify(r || {}));
  }
  if(cleanUrl === "/api/react") {
    await _origFetch(`${DB}/pesan/${body.id}.json`, {method:"PATCH", body:JSON.stringify({react:body.emoji})});
    return new Response(JSON.stringify({ok:true}));
  }
  if(cleanUrl === "/api/delete_msg") {
    await _origFetch(`${DB}/pesan/${body.id}.json`, {method:"PATCH", body:JSON.stringify({tipe:"deleted", konten:"", react:"", reply:""})});
    return new Response(JSON.stringify({ok:true}));
  }
  if(cleanUrl === "/api/read") {
    let r = await _origFetch(`${DB}/pesan.json`).then(x=>x.json()).catch(()=>({}));
    if(r && typeof r === "object") Object.entries(r).forEach(([k, m]) => {
      if(m && m.pengirim === body.peer && m.penerima === body.me && !m.read) {
        _origFetch(`${DB}/pesan/${k}.json`, {method:"PATCH", body:JSON.stringify({read:true})}).catch(()=>{});
      }
    });
    return new Response(JSON.stringify({ok:true}));
  }
  if(cleanUrl === "/api/lokasi") {
    return new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
        pos => resolve(new Response(JSON.stringify({status:"sukses", link:`https://google.com{pos.coords.latitude},${pos.coords.longitude}`}))),
        () => resolve(new Response(JSON.stringify({status:"gagal"})))
      );
    });
  }
  if(cleanUrl === "/api/follows") {
    let r = await _origFetch(`${DB}/follows.json`).then(x=>x.json()).catch(()=>({}));
    let out = {};
    if(r && typeof r === "object") Object.entries(r).forEach(([k, v]) => out[decodeURIComponent(k)] = v);
    return new Response(JSON.stringify(out));
  }
  if(cleanUrl === "/api/toggle_follow") {
    let k = encodeURIComponent(`${body.me}->${body.target}`);
    let cur = await _origFetch(`${DB}/follows/${k}.json`).then(x=>x.json()).catch(()=>false);
    await _origFetch(`${DB}/follows/${k}.json`, {method:"PUT", body:JSON.stringify(!cur)});
    return new Response(JSON.stringify({status:"sukses"}));
  }
  if(cleanUrl === "/api/status") {
    if(opts.method === "POST") {
      let sid = String(Date.now());
      let st = {id:sid, user:body.user, tipe:body.tipe||"teks", konten:body.konten, waktu:new Date().toTimeString().slice(0,5), ts:Date.now()/1000, likes:{}, comments:{}};
      await _origFetch(`${DB}/status/${sid}.json`, {method:"PUT", body:JSON.stringify(st)});
      return new Response(JSON.stringify({status:"sukses"}));
    }
    let r = await _origFetch(`${DB}/status.json`).then(x=>x.json()).catch(()=>({}));
    return new Response(JSON.stringify(r || {}));
  }
  if(cleanUrl.startsWith("/api/status/")) {
    let parts = cleanUrl.split("/"), sid = parts[3];
    if(opts.method === "DELETE") {
      await _origFetch(`${DB}/status/${sid}.json`, {method:"DELETE"});
      return new Response(JSON.stringify({status:"sukses"}));
    }
    if(parts[4] === "like") {
      let cur = await _origFetch(`${DB}/status/${sid}/likes/${body.user}.json`).then(x=>x.json()).catch(()=>false);
      await _origFetch(`${DB}/status/${sid}/likes/${body.user}.json`, {method:"PUT", body:JSON.stringify(!cur)});
      return new Response(JSON.stringify({status:"sukses"}));
    }
    if(parts[4] === "comment") {
      let cid = String(Date.now());
      await _origFetch(`${DB}/status/${sid}/comments/${cid}.json`, {method:"PUT", body:JSON.stringify({user:body.user, teks:body.teks})});
      return new Response(JSON.stringify({status:"sukses"}));
    }
  }
  if(cleanUrl === "/api/call") {
    if(opts.method === "POST") {
      if(body.id) {
        await _origFetch(`${DB}/calls/${body.id}.json`, {method:"PATCH", body:JSON.stringify({status:body.status})});
        return new Response(JSON.stringify({status:"sukses"}));
      }
      let cid = String(Date.now());
      let c = {id:cid, caller:body.caller, callee:body.callee, mode:body.mode||"voice", status:"ringing", waktu:new Date().toTimeString().slice(0,5), ts:Date.now()/1000};
      await _origFetch(`${DB}/calls/${cid}.json`, {method:"PUT", body:JSON.stringify(c)});
      return new Response(JSON.stringify({status:"sukses", call:c}));
    }
    let r = await _origFetch(`${DB}/calls.json`).then(x=>x.json()).catch(()=>({}));
    return new Response(JSON.stringify(r || {}));
  }
  return _origFetch(url, opts);
};

let U = sessionStorage.getItem("lu") || "";
let USERS_MAP = {}, FOLLOWS_MAP = {}, ALL_STATUS = {}, BIOS_MAP = {};
let AC = "", CUR_TAB = "beranda", VIEW_U = "", ACTIVE_STORY_ID = "";
let CUR_REPLY = "", PICK_MSG_ID = "", PICK_MSG_TXT = "", LAST_TYPE = 0;
let LAST_MSG_HASH = "", LAST_THREADS_HASH = "";
let DELETED_SIDS = new Set();
let ACTIVE_CALL = null, CALL_SEC = 0, CALL_INT = null;
let MY_PEER = null, LOCAL_STREAM = null, CUR_VC = null, MIC_ON = true, CAM_ON = true;
let VN_RECORDER = null, VN_CHUNKS = [], VN_STREAM = null, VN_TIMER_INT = null, VN_SEC = 0, VN_CANCELLED = false;


const IOS_AV_COLORS = [
  "linear-gradient(180deg, #5AC8FA 0%, #007AFF 100%)",
  "linear-gradient(180deg, #34C759 0%, #248A3D 100%)",
  "linear-gradient(180deg, #FF6961 0%, #D70015 100%)",
  "linear-gradient(180deg, #FF9F0A 0%, #C93400 100%)",
  "linear-gradient(180deg, #BF5AF2 0%, #8944AB 100%)",
  "linear-gradient(180deg, #64D2FF 0%, #0071A4 100%)",
  "linear-gradient(180deg, #FF375F 0%, #BF0026 100%)",
  "linear-gradient(180deg, #5E5CE6 0%, #3634A3 100%)",
  "linear-gradient(180deg, #FFD60A 0%, #B25000 100%)",
  "linear-gradient(180deg, #8E8E93 0%, #48484A 100%)"
];

function getAvBg(u){
  if(!u) return IOS_AV_COLORS[0];
  let h = 0;
  for(let i = 0; i < u.length; i++) h = u.charCodeAt(i) + ((h << 5) - h);
  return IOS_AV_COLORS[Math.abs(h) % IOS_AV_COLORS.length];
}

function renderAv(el, u, img){
  if(!el) return;
  el.style.background = getAvBg(u);
  el.innerHTML = img ? `<img src="${img}">` : (u || "U").charAt(0).toUpperCase();
}

function init(){
  if(!U) return;
  document.getElementById("login").style.display = "none";
  document.getElementById("bu").innerText = "@" + U;
  document.getElementById("hu").innerText = "@" + U;
  document.getElementById("su2").innerText = "@" + U;
  renderAv(document.getElementById("hdr-av"), U, USERS_MAP[U]);
  renderAv(document.getElementById("home-av"), U, USERS_MAP[U]);
  renderAv(document.getElementById("set-av"), U, USERS_MAP[U]);
  fetch("/api/set_user", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({username:U})
  }).then(r=>r.json()).then(d=>{
    if(d.avatar) USERS_MAP[U] = d.avatar;
    loadU(); loadFollows(); cekStatusRealtime();
  }).catch(()=>{});
}

function su(){
  let inp = document.getElementById("iu");
  if(!inp) return;
  let v = inp.value.trim().replace(/^@+/,"").toLowerCase();
  if(!v) return alert("Isi username!");
  U = v; sessionStorage.setItem("lu", U); init();
}

function gu(){ sessionStorage.removeItem("lu"); location.reload(); }

function geserPil(tabEl){
  let sl = document.getElementById("pill-slider");
  if(!sl || !tabEl) return;
  sl.style.width = tabEl.offsetWidth + "px";
  sl.style.transform = `translateX(${tabEl.offsetLeft - 6}px)`;
}

function bt(n, e){
  CUR_TAB = n;
  document.querySelectorAll(".pg").forEach(p=>p.classList.remove("act"));
  document.getElementById("p-"+n).classList.add("act");
  document.querySelectorAll(".tab").forEach(i=>i.classList.remove("act"));
  if(e){ e.classList.add("act"); geserPil(e); }
  document.getElementById("ht").innerText = n.charAt(0).toUpperCase() + n.slice(1);
  let ic = document.getElementById("dock-right-icon");
  if(n === "chat"){
    if(ic) ic.innerHTML = `<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`;
    tutupChat(); loadU(); loadFollows();
  } else {
    if(ic) ic.innerHTML = `<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>`;
    if(n === "status") muatStatus();
    if(n === "telepon") pantauCall();
  }
}

function aksiTombolKanan(){
  if(CUR_TAB === "chat") bukaDaftarTeman();
  else { bt("chat", document.querySelectorAll(".tab")[1]); setTimeout(()=>document.getElementById("tu").focus(), 150); }
}

async function cekStatusRealtime(){
  if(!U) return;
  try{
    let offFlag = document.hidden ? "&off=1" : "";
    let data = await fetch("/api/online?me=" + encodeURIComponent(U) + offFlag).then(r=>r.json());
    if(AC){
      let el = document.getElementById("room-sub");
      if(el && el.innerText.indexOf("Sedang mengetik") === -1){
        let info = data[AC];
        if(info && info.on){
          el.innerHTML = "<span style='color:#4ade80;font-weight:800'>● Online</span>";
        } else if(info && info.jam){
          el.innerHTML = "<span style='color:rgba(255,255,255,0.68);font-weight:600'>Terakhir dilihat pukul " + info.jam + "</span>";
        } else {
          el.innerHTML = "<span style='color:rgba(255,255,255,0.55);font-weight:600'>Offline</span>";
        }
      }
    }
  }catch(e){}
}

function bukaChat(t){
  AC = t; LAST_MSG_HASH = "";
  let rv = document.getElementById("room-view");
  document.getElementById("room-name").innerText = "@" + t;
  renderAv(document.getElementById("room-av"), t, USERS_MAP[t]);
  rv.classList.remove("closing");
  rv.classList.add("opening");
  rv.style.display = "flex";
  document.getElementById("main-dock").style.display = "none";
  document.getElementById("main-hdr").style.display = "none";
  setTimeout(()=>{ if(AC) document.getElementById("list-view").style.display = "none"; }, 340);
  cekStatusRealtime();
  mp();
}

function tutupChat(){
  AC = ""; batalReply();
  let rv = document.getElementById("room-view");
  document.getElementById("list-view").style.display = "flex";
  document.getElementById("main-dock").style.display = "flex";
  document.getElementById("main-hdr").style.display = "flex";
  let actTab = document.querySelector(".tab.act");
  if(actTab) geserPil(actTab);
  rv.classList.remove("opening");
  rv.classList.add("closing");
  setTimeout(()=>{
    if(!AC){
      rv.style.display = "none";
      rv.classList.remove("closing");
    }
  }, 300);
  mp();
}
function cekInputChat(){
  let v = document.getElementById("ip").value.trim();
  let bc = document.getElementById("btn-cam"), bv = document.getElementById("btn-vn"), bs = document.getElementById("btn-send");
  if(bc) bc.style.display = v ? "none" : "flex";
  if(bv) bv.style.display = v ? "none" : "flex";
  if(bs) bs.style.display = v ? "flex" : "none";
}

function setReply(txt){
  CUR_REPLY = txt;
  document.getElementById("reply-text").innerText = txt;
  document.getElementById("reply-preview").style.display = "flex";
  document.getElementById("ip").focus();
}

function batalReply(){
  CUR_REPLY = "";
  let rp = document.getElementById("reply-preview");
  if(rp) rp.style.display = "none";
}

function laporKetik(){
  if(!AC || Date.now() - LAST_TYPE < 1800) return;
  LAST_TYPE = Date.now();
  fetch("/api/typing", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({me:U, to:AC, typing:true})}).catch(()=>{});
}

async function kt(){
  let i = document.getElementById("ip"), x = i.value.trim();
  if(!AC || !x) return;
  let rep = CUR_REPLY;
  i.value = ""; batalReply(); cekInputChat();
  fetch("/api/typing", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({me:U, to:AC, typing:false})}).catch(()=>{});
  await fetch("/api/kirim", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({pengirim:U, penerima:AC, tipe:"teks", konten:x, reply:rep})});
  LAST_MSG_HASH = ""; mp();
}

async function kl(){
  if(!AC) return;
  let r = await fetch("/api/lokasi").then(r=>r.json());
  if(r.status==="sukses"){
    await fetch("/api/kirim", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({pengirim:U, penerima:AC, tipe:"lokasi", konten:r.link})});
    LAST_MSG_HASH = ""; mp();
  } else alert("Gagal ambil GPS!");
}

function kompresGambar(f, mw, cb){
  const r = new FileReader();
  r.onload = e => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"), sc = Math.min(1, mw/img.width);
      c.width = img.width*sc; c.height = img.height*sc;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL("image/jpeg", 0.72));
    };
    img.src = e.target.result;
  };
  r.readAsDataURL(f);
}

function kirimFoto(e){
  const f = e.target.files[0]; if(!f || !AC) return;
  kompresGambar(f, 550, async d => {
    await fetch("/api/kirim", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({pengirim:U, penerima:AC, tipe:"foto", konten:d})});
    LAST_MSG_HASH = ""; mp();
  });
}

async function mulaiRekamVN(){
  if(!AC) return;
  try{
    VN_STREAM = await navigator.mediaDevices.getUserMedia({audio:true});
    VN_CHUNKS = []; VN_CANCELLED = false;
    VN_RECORDER = new MediaRecorder(VN_STREAM);
    VN_RECORDER.ondataavailable = e => { if(e.data && e.data.size > 0) VN_CHUNKS.push(e.data); };
    VN_RECORDER.onstop = () => {
      if(VN_STREAM){ VN_STREAM.getTracks().forEach(t=>t.stop()); VN_STREAM = null; }
      if(VN_CANCELLED || VN_CHUNKS.length === 0) return;
      let blob = new Blob(VN_CHUNKS, {type: VN_RECORDER.mimeType || "audio/webm"});
      let dur = document.getElementById("vn-timer").innerText || "00:01";
      let reader = new FileReader();
      reader.onload = async ev => {
        await fetch("/api/kirim", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({pengirim:U, penerima:AC, tipe:"vn", konten:ev.target.result, reply:dur})});
        LAST_MSG_HASH = ""; mp();
      };
      reader.readAsDataURL(blob);
    };
    VN_RECORDER.start();
    document.querySelectorAll(".cbar")[0].style.display = "none";
    document.getElementById("vn-recording-bar").style.display = "flex";
    VN_SEC = 0; document.getElementById("vn-timer").innerText = "00:00";
    clearInterval(VN_TIMER_INT);
    VN_TIMER_INT = setInterval(()=>{
      VN_SEC++;
      document.getElementById("vn-timer").innerText = String(Math.floor(VN_SEC/60)).padStart(2,"0") + ":" + String(VN_SEC%60).padStart(2,"0");
      if(VN_SEC >= 60) kirimRekamVN();
    }, 1000);
  }catch(err){ alert("Izinkan akses Mikrofon di browser untuk merekam Voice Note!"); }
}

function tutupBarVN(){
  clearInterval(VN_TIMER_INT);
  let vb = document.getElementById("vn-recording-bar"); if(vb) vb.style.display = "none";
  let cb = document.querySelectorAll(".cbar")[0]; if(cb) cb.style.display = "flex";
}
function batalRekamVN(){ VN_CANCELLED = true; tutupBarVN(); if(VN_RECORDER && VN_RECORDER.state !== "inactive") VN_RECORDER.stop(); }
function kirimRekamVN(){ VN_CANCELLED = false; tutupBarVN(); if(VN_RECORDER && VN_RECORDER.state !== "inactive") VN_RECORDER.stop(); }

function playVNAudio(btn, src){
  let aud = btn._audio;
  if(!aud){ aud = new Audio(src); btn._audio = aud; aud.onended = () => { btn.innerHTML = "▶"; }; }
  if(aud.paused){ aud.play(); btn.innerHTML = "❚❚"; } else { aud.pause(); btn.innerHTML = "▶"; }
}
async function mp(){
  if(!U) return;
  try{
    if(AC){
      fetch("/api/read", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({me:U, peer:AC})}).catch(()=>{});
      let tp = await fetch("/api/typing").then(r=>r.json()).catch(()=>({}));
      let sub = document.getElementById("room-sub");
      if(sub && tp && tp[AC + "->" + U]){
        sub.innerHTML = "<span style='color:#38bdf8;font-weight:800'>Sedang mengetik...</span>";
      } else {
        cekStatusRealtime();
      }
    }
    let d = await fetch("/api/pesan").then(r=>r.json());
    if(!d || typeof d !== "object") return;
    let b = document.getElementById("cbox"), th = document.getElementById("threads"), rl = document.getElementById("rl"), rk = {}, items = [];
    Object.entries(d).forEach(([k, m]) => {
      if(!m || typeof m !== "object" || k === "_presence") return;
      let mid = m.id || k, lw = m.pengirim === U ? m.penerima : (m.penerima === U ? m.pengirim : null);
      if(lw){
        let pr = m.tipe === "call_log" ? (m.konten.split("|")[0] + " " + m.konten.split("|")[1]) : (m.tipe === "deleted" ? "🚫 Pesan dihapus" : (m.tipe === "vn" ? "🎙️ Voice Note" : (m.tipe === "lokasi" ? "📍 Lokasi GPS" : (m.tipe === "foto" ? "📷 Foto" : m.konten))));
        rk[lw] = {teks:pr, waktu:m.waktu};
      }
      if(AC && ((m.pengirim === U && m.penerima === AC) || (m.pengirim === AC && m.penerima === U))) items.push([mid, m]);
    });

    let cHash = AC + "|" + JSON.stringify(items.map(([id, m]) => [id, m.tipe, m.konten, m.react, m.read, m.reply]));
    if(AC && b && cHash !== LAST_MSG_HASH){
      let first = (LAST_MSG_HASH === ""); LAST_MSG_HASH = cHash; b.innerHTML = "";
      items.forEach(([mid, m], idx) => {
        let isMe = m.pengirim === U, v = document.createElement("div");
        v.className = "bbl " + (isMe ? "me" : "ot"); v.style.position = "relative"; v.style.cursor = "pointer"; v.dataset.mid = mid;
        if(!first && idx === items.length - 1) v.style.animation = "iosBubblePop 0.28s var(--ios-bounce) forwards";
        let tk = isMe ? (m.read ? " <span style='color:#38bdf8;font-weight:900'>✓✓</span>" : " <span style='opacity:.65'>✓✓</span>") : "";
        let rb = m.react ? `<div style="position:absolute;bottom:-11px;${isMe ? "left:10px" : "right:10px"};background:rgba(20,22,30,0.95);border:1px solid rgba(255,255,255,0.32);border-radius:14px;padding:1px 6px;font-size:12px">${m.react}</div>` : "";
        if(m.tipe === "call_log"){
          let parts = (m.konten || "📞|Panggilan|ok").split("|");
          let ic = parts[0], label = parts[1], st = parts[2];
          let isMiss = (st === "miss");
          v.dataset.mtxt = label;
          v.innerHTML = `<div style="display:flex;align-items:center;gap:10px;padding:2px 4px"><div style="width:34px;height:34px;border-radius:50%;background:${isMiss ? "rgba(255,69,58,0.22)" : "rgba(48,209,88,0.22)"};display:flex;align-items:center;justify-content:center;font-size:15px">${ic}</div><div><div style="font-size:13.5px;font-weight:800;color:${isMiss ? "#ff6961" : "#ffffff"}">${label}</div><div style="font-size:10.5px;opacity:.65;font-weight:600">${m.waktu}</div></div></div>`;
        } else if(m.tipe === "deleted"){
          v.dataset.deleted = "1"; v.style.opacity = "0.72";
          v.innerHTML = `<div style="font-style:italic;font-size:13.5px;color:rgba(255,255,255,0.68)">🚫 ${isMe ? "Anda menghapus pesan ini" : "Pesan ini telah dihapus"}</div><div class="mt">${m.waktu}</div>`;
        } else if(m.tipe === "vn"){
          v.dataset.mtxt = "🎙️ Voice Note (" + (m.reply || "00:01") + ")";
          v.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:170px"><button data-src="${m.konten}" onclick="event.stopPropagation();playVNAudio(this,this.dataset.src)" style="width:34px;height:34px;border-radius:50%;border:none;background:rgba(255,255,255,0.22);color:#fff;font-size:12px">▶</button><div style="flex:1;display:flex;align-items:center;gap:2.5px;height:22px"><span style="width:3px;height:10px;background:#fff;border-radius:2px"></span><span style="width:3px;height:18px;background:#fff;border-radius:2px"></span><span style="width:3px;height:12px;background:#fff;border-radius:2px"></span><span style="width:3px;height:20px;background:#fff;border-radius:2px"></span><span style="width:3px;height:14px;background:#fff;border-radius:2px"></span><span style="width:3px;height:9px;background:#fff;border-radius:2px"></span></div><span style="font-size:10.5px;opacity:.75">${m.reply || ""}</span></div><div class="mt">${m.waktu}${tk}</div>${rb}`;
        } else {
          v.dataset.mtxt = m.tipe === "foto" ? "📷 Foto" : (m.tipe === "lokasi" ? "📍 Lokasi GPS" : m.konten);
          let rh = m.reply ? `<div style="width:100%;background:rgba(0,0,0,0.28);padding:5px 10px;border-radius:12px;font-size:11.5px;opacity:.9;margin-bottom:4px;border-left:3px solid #93c5fd">↩ ${m.reply}</div>` : "";
          let isi = m.tipe === "lokasi" ? `<a href="${m.konten}" target="_blank" onclick="event.stopPropagation()" style="color:#60a5fa">📍 Buka Lokasi</a>` : (m.tipe === "foto" ? `<img src="${m.konten}" style="max-width:100%;border-radius:14px">` : m.konten);
          v.innerHTML = `${rh}<div>${isi}</div><div class="mt">${m.waktu}${tk}</div>${rb}`;
        }
        if(m.react) v.style.marginBottom = "10px";
        b.appendChild(v);
      });
      b.scrollTop = b.scrollHeight;
    }

    let tHash = JSON.stringify(rk) + "|" + Object.keys(USERS_MAP).length;
    if(tHash !== LAST_THREADS_HASH && th && rl){
      LAST_THREADS_HASH = tHash; let dt = Object.keys(rk);
      if(dt.length > 0){
        th.innerHTML = ""; rl.innerHTML = "";
        dt.forEach(t => {
          let inf = rk[t], av = USERS_MAP[t] ? `<img src="${USERS_MAP[t]}">` : t.charAt(0).toUpperCase();
          let c = document.createElement("div"); c.className = "crd";
          c.style.cssText = "padding:12px 16px;margin-bottom:0;cursor:pointer;display:flex;align-items:center;gap:12px";
          c.innerHTML = `<div class="av" style="width:44px;height:44px;font-size:18px;background:${getAvBg(t)}">${av}</div><div style="flex:1;overflow:hidden"><div style="font-size:15px;font-weight:800">@${t}</div><div style="font-size:13px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${inf.teks}</div></div><div style="font-size:11px;opacity:.55">${inf.waktu}</div>`;
          c.onclick = () => bukaChat(t); th.appendChild(c);
          let it = document.createElement("div"); it.style.cssText = "padding:10px 0;border-bottom:1px solid rgba(255,255,255,.1);cursor:pointer;display:flex;align-items:center;gap:10px";
          it.innerHTML = `<div class="av" style="width:32px;height:32px;font-size:14px">${av}</div><span style="flex:1">@${t}</span><span style="opacity:.6;font-size:12px">${inf.waktu}</span>`;
          it.onclick = () => { bt("chat", document.querySelectorAll(".tab")[1]); bukaChat(t); }; rl.appendChild(it);
        });
      }
    }
  }catch(e){}
}
async function loadU(){try{let r=await fetch("/api/users").then(r=>r.json());if(r&&typeof r==="object")USERS_MAP=r;if(U){renderAv(document.getElementById("hdr-av"),U,USERS_MAP[U]);renderAv(document.getElementById("home-av"),U,USERS_MAP[U]);renderAv(document.getElementById("set-av"),U,USERS_MAP[U])}if(AC)renderAv(document.getElementById("room-av"),AC,USERS_MAP[AC]);cariUser()}catch(e){}}
function cariUser(){ if(Object.keys(USERS_MAP||{}).length <= 1) loadU();let inp=document.getElementById("tu"),sl=document.getElementById("slist");if(!inp||!sl)return;let q=inp.value.trim().replace(/^@+/,"").toLowerCase();sl.innerHTML="";if(!q)return;let df=Object.keys(USERS_MAP||{}).filter(u=>u&&u!==U&&u.includes(q));df.forEach(u=>{let r=document.createElement("div");r.className="crd";r.style.cssText="padding:12px 16px;margin-bottom:0;cursor:pointer;display:flex;align-items:center;gap:12px";let av=USERS_MAP[u]?`<img src="${USERS_MAP[u]}">`:u.charAt(0).toUpperCase();r.innerHTML=`<div class="av" style="width:38px;height:38px;font-size:15px;background:${getAvBg(u)}">${av}</div><div style="flex:1"><div style="font-size:15px">@${u}</div></div><span>💬</span>`;r.onclick=()=>{inp.value="";sl.innerHTML="";bukaChat(u)};sl.appendChild(r)});if(q!==U&&!df.includes(q)){let rn=document.createElement("div");rn.className="crd";rn.style.cssText="padding:12px 16px;margin-bottom:0;cursor:pointer;display:flex;align-items:center;gap:12px";rn.innerHTML=`<div class="av" style="width:38px;height:38px;font-size:15px">${q.charAt(0).toUpperCase()}</div><div style="flex:1"><div style="font-size:15px">Chat dengan @${q}</div></div><span>➤</span>`;rn.onclick=()=>{inp.value="";sl.innerHTML="";bukaChat(q)};sl.appendChild(rn)}}
function bukaDariSearch(){let inp=document.getElementById("tu");if(!inp)return;let q=inp.value.trim().replace(/^@+/,"").toLowerCase();if(!q||q===U)return;inp.value="";document.getElementById("slist").innerHTML="";bukaChat(q)}

async function loadFollows(){try{FOLLOWS_MAP=await fetch("/api/follows").then(r=>r.json());if(VIEW_U&&document.getElementById("profile-modal").style.display==="flex")bukaProfil(VIEW_U)}catch(e){}}
function bukaProfil(t){let tg=t||AC;if(!tg)return;VIEW_U=tg;document.getElementById("pm-name").innerText="@"+tg;renderAv(document.getElementById("pm-av"),tg,USERS_MAP[tg]);let pb=document.getElementById("pm-bio");if(pb)pb.innerText=BIOS_MAP[tg]||"Available on GlintChat";let f1=0,f2=0;Object.keys(FOLLOWS_MAP||{}).forEach(k=>{let p=k.split("->");if(p[1]===tg)f1++;if(p[0]===tg)f2++});document.getElementById("pm-followers").innerText=f1;document.getElementById("pm-following").innerText=f2;let a=!!FOLLOWS_MAP[U+"->"+tg],b=!!FOLLOWS_MAP[tg+"->"+U];document.getElementById("pm-rel-badge").innerText=(a&&b)?"Berteman (Mutual)":(a?"Kamu mengikuti @"+tg:(b?"Mengikuti kamu":"Pengguna GlintChat"));let btn=document.getElementById("pm-follow-btn");btn.innerText=(a&&b)?"Saling Mengikuti":(a?"Mengikuti":(b?"Follback":"Follow"));btn.style.background=a?"rgba(255,255,255,.15)":"var(--accent-color,#0A84FF)";document.getElementById("profile-modal").style.display="flex"}
async function klikFollowProfil(){if(!VIEW_U)return;let k=U+"->"+VIEW_U;FOLLOWS_MAP[k]=!FOLLOWS_MAP[k];bukaProfil(VIEW_U);await fetch("/api/toggle_follow",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({me:U,target:VIEW_U})});loadFollows()}
async function bukaDaftarTeman(){let md=document.getElementById("friends-modal"),bx=document.getElementById("friends-modal-list");if(!md||!bx)return;md.style.display="flex";bx.innerHTML="";let tl=Object.keys(USERS_MAP||{}).filter(u=>u&&u!==U);if(!tl.length){bx.innerHTML="<div style='text-align:center;opacity:.6;margin-top:30px'>Belum ada pengguna lain.</div>";return}tl.forEach(t=>{let av=USERS_MAP[t]?`<img src="${USERS_MAP[t]}">`:t.charAt(0).toUpperCase(),a=!!FOLLOWS_MAP[U+"->"+t],b=!!FOLLOWS_MAP[t+"->"+U],lbl=(a&&b)?"Saling Mengikuti":(a?"Mengikuti":(b?"Follback":"Follow")),c=document.createElement("div");c.className="crd";c.style.cssText="padding:12px 16px;margin-bottom:0;display:flex;align-items:center;gap:12px";c.innerHTML=`<div class="av fm-p" style="width:46px;height:46px;font-size:18px;cursor:pointer;background:${getAvBg(t)}">${av}</div><div class="fm-p" style="flex:1;cursor:pointer"><div style="font-size:15px">@${t}</div></div><button class="fm-f" style="padding:8px 14px;border-radius:20px;border:none;font-size:12px;color:#fff;background:${a?'rgba(255,255,255,.15)':'var(--accent-color,#0A84FF)'}">${lbl}</button>`;c.querySelectorAll(".fm-p").forEach(e=>e.onclick=()=>{md.style.display="none";bukaProfil(t)});c.querySelector(".fm-f").onclick=async()=>{FOLLOWS_MAP[U+"->"+t]=!FOLLOWS_MAP[U+"->"+t];bukaDaftarTeman();await fetch("/api/toggle_follow",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({me:U,target:t})});loadFollows()};bx.appendChild(c)})}

function uploadAvatar(e){const f=e.target.files[0];if(!f)return;kompresGambar(f,150,async d=>{USERS_MAP[U]=d;init();await fetch("/api/set_avatar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:U,avatar:d})})})}
async function hapusAvatar(){USERS_MAP[U]="";init();await fetch("/api/set_avatar",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:U,avatar:""})})}
function terapkanWallpaper(){let wp=localStorage.getItem("glint_chat_wp")||"",rv=document.getElementById("room-view");if(rv){if(wp){rv.style.setProperty("background-image",`url(${wp})`,"important");rv.style.setProperty("--chat-wp-dim","1")}else{rv.style.setProperty("background-image","none","important");rv.style.setProperty("--chat-wp-dim","0")}}}
function gantiWallpaper(e){const f=e.target.files[0];if(!f)return;kompresGambar(f,900,d=>{localStorage.setItem("glint_chat_wp",d);terapkanWallpaper()})}
function hapusWallpaper(){localStorage.removeItem("glint_chat_wp");terapkanWallpaper()}
const GLASS_THEMES = {
  blue:    { accent: "#0A84FF", meBg: "#0058B8" },
  emerald: { accent: "#10B981", meBg: "#005C4B" },
  purple:  { accent: "#A855F7", meBg: "#5B21B6" },
  rose:    { accent: "#F43F5E", meBg: "#9F1239" },
  clear:   { accent: "#4B5563", meBg: "#2C353D" }
};
function pilihTema(n){const t=GLASS_THEMES[n]||GLASS_THEMES.blue;localStorage.setItem("glint_theme",n);document.documentElement.style.setProperty("--accent-color",t.accent);document.documentElement.style.setProperty("--me-bubble-bg",t.meBg);document.documentElement.style.setProperty("--me-bubble-border",t.meBorder)}
async function muatBio(){try{let r=await fetch("/api/bio").then(r=>r.json());if(r&&typeof r==="object")BIOS_MAP=r;if(U){let hb=document.getElementById("home-bio"),ib=document.getElementById("inp-bio");if(hb)hb.innerText=BIOS_MAP[U]||"Available on GlintChat";if(ib&&document.activeElement!==ib&&BIOS_MAP[U]!==undefined)ib.value=BIOS_MAP[U]}}catch(e){}}
async function simpanBio(){let ib=document.getElementById("inp-bio");if(!ib||!U)return;let v=ib.value.trim();BIOS_MAP[U]=v;await fetch("/api/bio",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:U,bio:v})});alert("Bio diperbarui!")}

async function postStatusTeks(){let i=document.getElementById("inp-status");if(!i)return;let x=i.value.trim();if(!x)return;i.value="";let id=String(Date.now());ALL_STATUS[id]={id:id,user:U,tipe:"teks",konten:x,waktu:"Baru saja",likes:{},comments:{}};renderDaftarStatus();await fetch("/api/status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({user:U,tipe:"teks",konten:x})});muatStatus()}
function uploadStatusFoto(e){let f=e.target.files[0];if(!f)return;kompresGambar(f,650,async d=>{let id=String(Date.now());ALL_STATUS[id]={id:id,user:U,tipe:"foto",konten:d,waktu:"Baru saja",likes:{},comments:{}};renderDaftarStatus();await fetch("/api/status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({user:U,tipe:"foto",konten:d})});muatStatus()})}
function tutupStory(){ACTIVE_STORY_ID="";document.getElementById("story-modal").style.display="none"}
function bukaStory(id){ACTIVE_STORY_ID=id;renderStoryModal();document.getElementById("story-modal").style.display="flex"}
function renderStoryModal(){let st=ALL_STATUS[ACTIVE_STORY_ID];if(!st)return tutupStory();document.getElementById("story-user").innerText="@"+st.user;document.getElementById("story-time").innerText=st.waktu||"";document.getElementById("story-content").innerHTML=st.tipe==="foto"?`<img src="${st.konten}" style="max-width:100%;max-height:58vh;border-radius:20px">`:st.konten;document.getElementById("story-del-btn").style.display=st.user===U?"flex":"none";let lk=st.likes||{},il=!!lk[U],lc=Object.values(lk).filter(Boolean).length,lb=document.getElementById("story-like-btn");lb.innerHTML=il?"❤️":"🤍";let cb=document.getElementById("story-comments-box");cb.innerHTML=lc>0?`<div style="font-size:11px;color:#fca5a5;padding:2px 8px">❤️ Disukai ${lc} orang</div>`:"";Object.values(st.comments||{}).forEach(c=>{cb.innerHTML+=`<div style="background:rgba(255,255,255,.12);padding:7px 12px;border-radius:16px;font-size:12px;align-self:flex-start"><span style="color:#60a5fa">@${c.user}:</span> ${c.teks}</div>`})}
async function hapusStoryAktif(){if(!ACTIVE_STORY_ID)return;let id=String(ACTIVE_STORY_ID);DELETED_SIDS.add(id);delete ALL_STATUS[id];tutupStory();renderDaftarStatus();await fetch("/api/status/"+id,{method:"DELETE"})}
async function hapusStoryItem(ev,id){ev.stopPropagation();id=String(id);DELETED_SIDS.add(id);delete ALL_STATUS[id];renderDaftarStatus();await fetch("/api/status/"+id,{method:"DELETE"})}

async function toggleLikeStory(){if(!ACTIVE_STORY_ID||!ALL_STATUS[ACTIVE_STORY_ID])return;let st=ALL_STATUS[ACTIVE_STORY_ID];st.likes=st.likes||{};st.likes[U]=!st.likes[U];renderStoryModal();renderDaftarStatus();await fetch("/api/status/"+ACTIVE_STORY_ID+"/like",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({user:U})})}
async function kirimKomenStory(){let i=document.getElementById("story-reply-inp"),x=i.value.trim();if(!x||!ACTIVE_STORY_ID)return;i.value="";let st=ALL_STATUS[ACTIVE_STORY_ID];st.comments=st.comments||{};st.comments[Date.now()]={user:U,teks:x};renderStoryModal();await fetch("/api/status/"+ACTIVE_STORY_ID+"/comment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({user:U,teks:x})})}
function renderDaftarStatus(){let box=document.getElementById("status-list");if(!box)return;let en=Object.entries(ALL_STATUS||{}).reverse();if(!en.length){box.innerHTML="Belum ada status terbaru.";return}box.innerHTML="";en.forEach(([k,st])=>{if(!st||!st.user)return;let sid=st.id||k;st.id=sid;let av=USERS_MAP[st.user]?`<img src="${USERS_MAP[st.user]}">`:st.user.charAt(0).toUpperCase(),lc=st.likes?Object.values(st.likes).filter(Boolean).length:0,kc=st.comments?Object.keys(st.comments).length:0,db=st.user===U?`<button data-sid="${sid}" onclick="hapusStoryItem(event,this.dataset.sid)" style="background:rgba(255,255,255,.14);border:none;color:#fff;width:34px;height:34px;border-radius:50%;margin-left:6px">🗑️</button>`:"";let c=document.createElement("div");c.className="crd";c.style.cssText="padding:14px 16px;margin-bottom:0;cursor:pointer;display:flex;align-items:center;gap:12px";c.innerHTML=`<div style="padding:2px;border-radius:50%;background:linear-gradient(135deg,#38bdf8,#a855f7)"><div class="av" style="width:44px;height:44px;font-size:18px;border:2px solid #080a0f;background:${getAvBg(st.user)}">${av}</div></div><div style="flex:1;overflow:hidden"><div style="font-size:15px">@${st.user}</div><div style="font-size:12px;opacity:.65">${st.tipe==="foto"?"📷 Foto":"💬 "+st.konten}</div><div style="font-size:10px;opacity:.55">❤️ ${lc} • 💬 ${kc}</div></div><div style="font-size:11px;opacity:.55">${st.waktu||""}</div>${db}`;c.onclick=()=>bukaStory(sid);box.appendChild(c)})}
async function muatStatus(){try{let r=await fetch("/api/status").then(r=>r.json());if(r&&typeof r==="object"){DELETED_SIDS.forEach(d=>delete r[d]);ALL_STATUS=r}if(ACTIVE_STORY_ID&&document.getElementById("story-modal").style.display==="flex")renderStoryModal();renderDaftarStatus()}catch(e){}}
function initPeer(){if(!U||MY_PEER)return;try{MY_PEER=new Peer("glint_"+U);MY_PEER.on("call",async inc=>{let iv=ACTIVE_CALL&&ACTIVE_CALL.mode==="video";if(!LOCAL_STREAM){try{LOCAL_STREAM=await navigator.mediaDevices.getUserMedia({video:iv,audio:true});if(iv){let lv=document.getElementById("local-video");lv.srcObject=LOCAL_STREAM;lv.style.display="block"}}catch(e){}}inc.answer(LOCAL_STREAM||undefined);CUR_VC=inc;inc.on("stream",rs=>{let rv=document.getElementById("remote-video");rv.srcObject=rs;if(rs.getVideoTracks().length>0){rv.style.display="block";document.getElementById("call-av").style.display="none"}})})}catch(e){}}
async function prepMedia(m){let iv=m==="video";document.getElementById("btn-toggle-cam").style.display=iv?"block":"none";document.getElementById("call-av").style.display="flex";document.getElementById("remote-video").style.display="none";document.getElementById("local-video").style.display="none";MIC_ON=true;CAM_ON=true;try{LOCAL_STREAM=await navigator.mediaDevices.getUserMedia({video:iv,audio:true});if(iv){let lv=document.getElementById("local-video");lv.srcObject=LOCAL_STREAM;lv.style.display="block"}}catch(e){}}
function stopMedia(){if(CUR_VC){try{CUR_VC.close()}catch(e){}CUR_VC=null}if(LOCAL_STREAM){LOCAL_STREAM.getTracks().forEach(t=>t.stop());LOCAL_STREAM=null}}
function toggleMic(){if(!LOCAL_STREAM)return;MIC_ON=!MIC_ON;LOCAL_STREAM.getAudioTracks().forEach(t=>t.enabled=MIC_ON);document.getElementById("btn-mute-mic").style.background=MIC_ON?"rgba(255,255,255,.15)":"#ef4444"}
function toggleCam(){if(!LOCAL_STREAM)return;CAM_ON=!CAM_ON;LOCAL_STREAM.getVideoTracks().forEach(t=>t.enabled=CAM_ON);document.getElementById("btn-toggle-cam").style.background=CAM_ON?"rgba(255,255,255,.15)":"#ef4444"}
async function mulaiPanggilan(t, m="voice"){
  if(!t) return;
  showCall(t, m==="video" ? "Video Call..." : "Memanggil...", false);
  try{
    let r = await fetch("/api/call", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({caller:U, callee:t, mode:m, status:"ringing"})
    }).then(res=>res.json());
    if(r && r.call) ACTIVE_CALL = r.call;
  }catch(e){}
  initPeer();
  prepMedia(m);
}

function showCall(p, st, inc){
  document.getElementById("call-peer-name").innerText = "@" + p;
  document.getElementById("call-status-label").innerText = st;
  renderAv(document.getElementById("call-av"), p, USERS_MAP[p]);
  let b = document.getElementById("btn-answer-call");
  if(b){
    b.style.display = inc ? "flex" : "none";
    b.style.alignItems = "center";
    b.style.justifyContent = "center";
  }
  document.getElementById("call-screen").style.display = "flex";
}

async function terimaPanggilan(){
  if(!ACTIVE_CALL) return;
  let cid = ACTIVE_CALL.id, cn = ACTIVE_CALL.caller, md = ACTIVE_CALL.mode || "voice";
  ACTIVE_CALL.status = "accepted";
  document.getElementById("btn-answer-call").style.display = "none";
  document.getElementById("call-status-label").innerText = "Terhubung";
  startTimer();
  await fetch("/api/call", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({id:cid, status:"accepted"})
  });
  initPeer();
  await prepMedia(md);
  if(MY_PEER && LOCAL_STREAM){
    let c = MY_PEER.call("glint_" + cn, LOCAL_STREAM);
    CUR_VC = c;
    c.on("stream", rs => {
      let rv = document.getElementById("remote-video");
      rv.srcObject = rs;
      if(rs.getVideoTracks().length > 0){
        rv.style.display = "block";
        document.getElementById("call-av").style.display = "none";
      }
    });
  }
}

async function akhiriPanggilan(){
  let callCopy = ACTIVE_CALL ? Object.assign({}, ACTIVE_CALL) : null;
  let wasConnected = (document.getElementById("call-status-label").innerText === "Terhubung");
  let durStr = document.getElementById("call-timer").innerText || "00:00";

  stopMedia();
  clearInterval(CALL_INT);
  document.getElementById("call-timer").innerText = "GlintChat Call";
  document.getElementById("call-screen").style.display = "none";
  ACTIVE_CALL = null;

  if(callCopy){
    IGNORED_CALL_IDS.add(String(callCopy.id));
    let isReceiver = (callCopy.callee === U);
    let finalStatus = wasConnected ? "ended" : (isReceiver ? "rejected" : "missed");
    await fetch("/api/call", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({id: callCopy.id, status: finalStatus})
    });

    // Kirim gelembung notifikasi log panggilan ke dalam ruang obrolan
    let peer = isReceiver ? callCopy.caller : callCopy.callee;
    let jenis = (callCopy.mode === "video") ? "Video call" : "Panggilan suara";
    let ket = wasConnected ? `${jenis} • ${durStr}` : (isReceiver ? `${jenis} ditolak` : `${jenis} tak terjawab`);
    let ikon = wasConnected ? (callCopy.mode === "video" ? "📹" : "📞") : "📵";

    await fetch("/api/kirim", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        pengirim: callCopy.caller,
        penerima: callCopy.callee,
        tipe: "call_log",
        konten: `${ikon}|${ket}|${wasConnected ? "ok" : "miss"}`
      })
    });
    LAST_MSG_HASH = "";
    mp();
    pantauCall();
  }
}

function startTimer(){
  clearInterval(CALL_INT); CALL_SEC = 0;
  CALL_INT = setInterval(()=>{
    CALL_SEC++;
    document.getElementById("call-timer").innerText = String(Math.floor(CALL_SEC/60)).padStart(2,"0") + ":" + String(CALL_SEC%60).padStart(2,"0");
  }, 1000);
}

let IGNORED_CALL_IDS = new Set();

async function pantauCall(){
  if(!U) return;
  try{
    let d = await fetch("/api/call").then(r=>r.json());
    if(!d || typeof d !== "object") return;
    let l = Object.values(d).filter(c => c && typeof c === "object").sort((a,b) => Number(b.id||0) - Number(a.id||0));
    let qb = document.getElementById("quick-call-users");
    let hb = document.getElementById("call-history-list");

    if(qb){
      qb.innerHTML = "";
      Object.keys(USERS_MAP || {}).filter(u => u && u !== U).forEach(u => {
        let av = USERS_MAP[u] ? "<img src=\""+USERS_MAP[u]+"\">" : u.charAt(0).toUpperCase();
        let b = document.createElement("div");
        b.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;min-width:60px";
        b.innerHTML = "<div class=\"av\" style=\"width:44px;height:44px;font-size:16px\">"+av+"</div><span style=\"font-size:11px\">@"+u+"</span>";
        b.onclick = () => mulaiPanggilan(u, "video");
        qb.appendChild(b);
      });
    }

    if(hb){
      let mc = l.filter(c => c.caller===U || c.callee===U);
      hb.innerHTML = mc.length ? "" : "<div style=\"font-size:13px;opacity:.5;padding:8px\">Belum ada riwayat panggilan.</div>";
      mc.forEach(c => {
        let out = c.caller===U, pr = out ? c.callee : c.caller;
        let av = USERS_MAP[pr] ? "<img src=\""+USERS_MAP[pr]+"\">" : pr.charAt(0).toUpperCase();
        let r = document.createElement("div"); r.className = "crd";
        r.style.cssText = "padding:12px 16px;margin-bottom:0;display:flex;align-items:center;gap:12px";
        r.innerHTML = "<div class=\"av\" style=\"width:42px;height:42px;font-size:16px\">"+av+"</div><div style=\"flex:1\"><div style=\"font-size:15px\">@"+pr+"</div><div style=\"font-size:11px;opacity:.65\">"+(c.mode==="video"?"📹 Video":"📞 Suara")+" • "+(out?"Keluar":"Masuk")+" • "+(c.waktu||"")+"</div></div><button class=\"call-btn-hist\" style=\"background:rgba(255,255,255,.12);border:none;color:#fff;width:36px;height:36px;border-radius:50%\">📹</button>";
        r.querySelector(".call-btn-hist").onclick = () => mulaiPanggilan(pr, "video");
        hb.appendChild(r);
      });
    }

    // Cek panggilan masuk terbaru untuk U
    let incoming = l.find(c => c.callee === U && c.status === "ringing" && !IGNORED_CALL_IDS.has(String(c.id)));
    if(incoming && (!ACTIVE_CALL || String(ACTIVE_CALL.id) !== String(incoming.id))){
      ACTIVE_CALL = incoming;
      showCall(incoming.caller, incoming.mode==="video" ? "Video Call Masuk..." : "Panggilan Masuk...", true);
    }

    // Pantau status panggilan yang sedang aktif
    if(ACTIVE_CALL){
      let cur = d[String(ACTIVE_CALL.id)];
      if(cur){
        if(cur.status === "accepted" && document.getElementById("call-status-label").innerText !== "Terhubung"){
          document.getElementById("call-status-label").innerText = "Terhubung";
          startTimer();
        } else if(cur.status === "ended" || cur.status === "rejected" || cur.status === "missed"){
          IGNORED_CALL_IDS.add(String(ACTIVE_CALL.id));
          if(cur.status === "rejected"){
            document.getElementById("call-status-label").innerText = "Panggilan Ditolak";
            document.getElementById("call-status-label").style.color = "#ff453a";
          }
          setTimeout(() => {
            document.getElementById("call-status-label").style.color = "#4ade80";
            stopMedia(); ACTIVE_CALL = null; clearInterval(CALL_INT);
            document.getElementById("call-screen").style.display = "none";
            LAST_MSG_HASH = ""; mp();
          }, cur.status === "rejected" ? 1300 : 100);
        }
      }
    }
  }catch(e){}
}

function tutupContextMenu(){let ov=document.getElementById("ios-context-overlay");if(ov)ov.style.display="none"}
function bukaContextMenu(bbl){if(!bbl||bbl.dataset.deleted==="1")return;PICK_MSG_ID=bbl.dataset.mid||"";PICK_MSG_TXT=bbl.dataset.mtxt||"Pesan";let isMe=bbl.classList.contains("me"),prev=document.getElementById("ctx-msg-preview");if(prev){prev.innerText=PICK_MSG_TXT;prev.style.background=isMe?"var(--me-bubble-bg,rgba(10,132,255,.75))":"rgba(34,37,48,.92)"}let db=document.getElementById("ctx-btn-delete");if(db)db.style.display=isMe?"flex":"none";let ov=document.getElementById("ios-context-overlay");if(ov)ov.style.display="flex"}
let LP_TIMER=null,SWIPE_BBL=null,START_X=0,START_Y=0,CUR_DX=0,IS_LP=false;
document.addEventListener("touchstart",ev=>{let bbl=ev.target.closest(".bbl");if(!bbl||ev.target.closest("a")||ev.target.closest("button"))return;let t=ev.touches[0];START_X=t.clientX;START_Y=t.clientY;CUR_DX=0;SWIPE_BBL=bbl;IS_LP=false;bbl.style.transition="none";clearTimeout(LP_TIMER);LP_TIMER=setTimeout(()=>{IS_LP=true;SWIPE_BBL=null;bukaContextMenu(bbl)},400)},{passive:true});
document.addEventListener("touchmove",ev=>{if(!SWIPE_BBL||IS_LP)return;let t=ev.touches[0],dx=t.clientX-START_X,dy=Math.abs(t.clientY-START_Y);if(Math.abs(dx)>10||dy>10)clearTimeout(LP_TIMER);if(dx>8&&dy<35){CUR_DX=Math.min(dx*0.75,75);SWIPE_BBL.style.transform=`translateX(${CUR_DX}px)`}},{passive:true});
document.addEventListener("touchend",()=>{clearTimeout(LP_TIMER);if(SWIPE_BBL){SWIPE_BBL.style.transition="transform 0.3s cubic-bezier(0.32,0.72,0,1)";SWIPE_BBL.style.transform="translateX(0px)";if(CUR_DX>=48&&!IS_LP)setReply(SWIPE_BBL.dataset.mtxt||"Pesan");SWIPE_BBL=null;CUR_DX=0}});
document.addEventListener("click",ev=>{if(ev.target.closest("#room-header")&&!ev.target.closest("button")){bukaProfil(AC);return}let em=ev.target.closest(".em-opt");if(em){tutupContextMenu();if(PICK_MSG_ID)fetch("/api/react",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:PICK_MSG_ID,emoji:em.dataset.em})}).then(()=>{LAST_MSG_HASH="";mp()});return}if(ev.target.closest("#ctx-btn-reply")){tutupContextMenu();if(PICK_MSG_TXT)setReply(PICK_MSG_TXT);return}if(ev.target.closest("#ctx-btn-copy")){tutupContextMenu();if(PICK_MSG_TXT&&navigator.clipboard)navigator.clipboard.writeText(PICK_MSG_TXT);return}if(ev.target.closest("#ctx-btn-delete")){tutupContextMenu();if(PICK_MSG_ID)fetch("/api/delete_msg",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:PICK_MSG_ID})}).then(()=>{LAST_MSG_HASH="";mp()});return}},true);
document.addEventListener("visibilitychange",()=>{if(!U)return;if(document.hidden)fetch("/api/online?me="+encodeURIComponent(U)+"&off=1",{keepalive:true}).catch(()=>{});else cekStatusRealtime()});
window.addEventListener("pagehide",()=>{if(U)fetch("/api/online?me="+encodeURIComponent(U)+"&off=1",{keepalive:true}).catch(()=>{})});

document.getElementById("ip").addEventListener("keypress",e=>{if(e.key==="Enter")kt()});
pilihTema(localStorage.getItem("glint_theme")||"blue");
terapkanWallpaper();
init();
setTimeout(()=>{let a=document.querySelector(".tab.act");if(a)geserPil(a)},120);
setInterval(()=>{mp();loadU();loadFollows();muatStatus();pantauCall();muatBio();cekStatusRealtime()},2000);

// ================= SISTEM NOTIFIKASI WHATSAPP iOS (DALAM & LUAR APLIKASI) =================
let NOTIF_READY = false, KNOWN_MSG_STATE = {}, KNOWN_CALL_STATE = {}, NOTIF_PEER = "", NOTIF_HIDE_TIMER = null;

if("serviceWorker" in navigator){
  navigator.serviceWorker.register("/static/sw.js").catch(()=>{});
}

function mintaIzinNotifikasi(){
  if("Notification" in window && Notification.permission === "default"){
    Notification.requestPermission().catch(()=>{});
  }
}
document.addEventListener("click", mintaIzinNotifikasi, {once: true});

function bunyiTingIOS(){
  try{
    let ctx = new (window.AudioContext || window.webkitAudioContext)();
    let osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.25);
  }catch(e){}
}

function klikNotifBanner(){
  let bn = document.getElementById("ios-notif-banner");
  if(bn) bn.style.transform = "translate3d(-50%, -130%, 0)";
  if(NOTIF_PEER){
    bt("chat", document.querySelectorAll(".tab")[1]);
    bukaChat(NOTIF_PEER);
  }
}

function tampilkanNotifikasiIOS(peer, judul, isi, isUrgent=false){
  NOTIF_PEER = peer;
  bunyiTingIOS();
  if(navigator.vibrate) try{ navigator.vibrate(isUrgent ? [200, 100, 200] : 40); }catch(e){}

  // 1. Jika sedang di luar aplikasi / tab tersembunyi -> Tampilkan Notifikasi Sistem Android
  if(document.hidden && "Notification" in window && Notification.permission === "granted"){
    let opts = {
      body: isi,
      tag: "glint_" + peer + "_" + Date.now(),
      renotify: true,
      vibrate: isUrgent ? [250, 100, 250] : [100]
    };
    if(navigator.serviceWorker && navigator.serviceWorker.controller){
      navigator.serviceWorker.ready.then(reg => reg.showNotification(judul, opts)).catch(()=>{});
    } else {
      try{ new Notification(judul, opts); }catch(e){}
    }
    return;
  }

  // 2. Jika sedang di dalam aplikasi -> Tampilkan Banner Kaca Melayang ala iPhone
  let bn = document.getElementById("ios-notif-banner");
  if(!bn) return;
  document.getElementById("notif-title").innerText = judul;
  document.getElementById("notif-body").innerText = isi;
  renderAv(document.getElementById("notif-av"), peer, USERS_MAP[peer]);
  bn.style.display = "flex";
  requestAnimationFrame(() => {
    bn.style.transform = "translate3d(-50%, 0, 0)";
  });
  clearTimeout(NOTIF_HIDE_TIMER);
  NOTIF_HIDE_TIMER = setTimeout(() => {
    bn.style.transform = "translate3d(-50%, -130%, 0)";
  }, isUrgent ? 5000 : 3400);
}

async function pantauNotifikasi(){
  if(!U) return;
  try{
    let [msgs, calls] = await Promise.all([
      fetch("/api/pesan").then(r=>r.json()).catch(()=>({})),
      fetch("/api/call").then(r=>r.json()).catch(()=>({}))
    ]);

    // Inisialisasi awal agar pesan lama tidak membanjiri notifikasi saat baru login
    if(!NOTIF_READY){
      Object.entries(msgs || {}).forEach(([k, m]) => {
        if(m && typeof m === "object") KNOWN_MSG_STATE[m.id || k] = {react: m.react || "", tipe: m.tipe || ""};
      });
      Object.entries(calls || {}).forEach(([k, c]) => {
        if(c && typeof c === "object") KNOWN_CALL_STATE[c.id || k] = c.status || "";
      });
      NOTIF_READY = true;
      return;
    }

    // A. Cek Pesan Baru & Reaksi Emoji Baru
    Object.entries(msgs || {}).forEach(([k, m]) => {
      if(!m || typeof m !== "object" || k === "_presence") return;
      let id = String(m.id || k);
      let prev = KNOWN_MSG_STATE[id];

      // 1. Pesan baru masuk untuk U
      if(!prev){
        KNOWN_MSG_STATE[id] = {react: m.react || "", tipe: m.tipe || ""};
        if(m.penerima === U && m.pengirim !== U && m.tipe !== "call_log"){
          let sedangBukaChatIni = (!document.hidden && AC === m.pengirim);
          if(!sedangBukaChatIni){
            let preview = m.tipe === "foto" ? "📷 Mengirim foto"
              : (m.tipe === "vn" ? "🎙️ Mengirim pesan suara"
              : (m.tipe === "lokasi" ? "📍 Membagikan lokasi" : m.konten));
            tampilkanNotifikasiIOS(m.pengirim, "@" + m.pengirim, preview, false);
          }
        }
      }
      // 2. Lawan bicara memberi/mengubah Reaksi Emoji pada pesan milik U
      else if((m.react || "") !== prev.react){
        let oldR = prev.react;
        prev.react = m.react || "";
        if(m.pengirim === U && m.react && m.react !== oldR){
          let sedangBukaChatIni = (!document.hidden && AC === m.penerima);
          if(!sedangBukaChatIni){
            let teksAsli = m.tipe === "vn" ? "pesan suara" : (m.tipe === "foto" ? "foto" : `"${m.konten}"`);
            tampilkanNotifikasiIOS(m.penerima, "@" + m.penerima, `Bereaksi ${m.react} ke ${teksAsli}`, false);
          }
        }
      }
    });

    // B. Cek Panggilan Masuk & Panggilan Tidak Terjawab
    Object.entries(calls || {}).forEach(([k, c]) => {
      if(!c || typeof c !== "object") return;
      let cid = String(c.id || k);
      let prevSt = KNOWN_CALL_STATE[cid];
      let curSt = c.status || "";

      if(prevSt !== curSt){
        KNOWN_CALL_STATE[cid] = curSt;
        let jenis = (c.mode === "video") ? "Video Call" : "Panggilan Suara";

        // 1. Panggilan masuk saat di luar aplikasi / tab tersembunyi
        if(c.callee === U && curSt === "ringing" && document.hidden){
          tampilkanNotifikasiIOS(c.caller, `${jenis} Masuk`, `@${c.caller} memanggil Anda...`, true);
        }
        // 2. Panggilan tidak terjawab / dibatalkan untuk penerima (U)
        else if(c.callee === U && (curSt === "missed" || (prevSt === "ringing" && curSt === "ended"))){
          tampilkanNotifikasiIOS(c.caller, `${jenis} Tidak Terjawab`, `Dari @${c.caller} • Ketuk untuk membalas`, true);
        }
      }
    });
  }catch(e){}
}

setInterval(pantauNotifikasi, 1800);


// ================= INTERACTIVE PROPORTIONAL iOS LIQUID PILL =================
;(function(){
  const pill = document.querySelector(".pill");
  const slider = document.getElementById("pill-slider");
  if(!pill || !slider) return;

  const tabNames = ["beranda", "chat", "telepon", "status", "pengaturan"];
  let isDragging = false, startX = 0, startLeft = 0, curLeft = 0;

  function getTabs(){
    return Array.from(pill.querySelectorAll(".tab"));
  }

  pill.addEventListener("touchstart", function(ev){
    let t = ev.touches[0];
    isDragging = true;
    startX = t.clientX;
    let actTab = pill.querySelector(".tab.act") || getTabs()[0];
    startLeft = actTab ? (actTab.offsetLeft - 5) : 0;
    curLeft = startLeft;
    slider.classList.add("dragging");
    slider.style.width = actTab.offsetWidth + "px";
    slider.style.transform = `translate3d(${curLeft}px, 0, 0)`;
  }, {passive: true});

  pill.addEventListener("touchmove", function(ev){
    if(!isDragging) return;
    let t = ev.touches[0];
    let dx = t.clientX - startX;
    let maxLeft = pill.clientWidth - slider.offsetWidth - 10;
    curLeft = Math.max(0, Math.min(maxLeft, startLeft + dx));
    slider.style.transform = `translate3d(${curLeft}px, 0, 0)`;

    let centerX = curLeft + 5 + (slider.offsetWidth / 2);
    let tabs = getTabs();
    tabs.forEach(tb => {
      let tbCenter = tb.offsetLeft + (tb.offsetWidth / 2);
      if(Math.abs(centerX - tbCenter) < tb.offsetWidth * 0.55){
        tb.classList.add("under-lens");
      } else {
        tb.classList.remove("under-lens");
      }
    });
  }, {passive: true});

  pill.addEventListener("touchend", function(){
    if(!isDragging) return;
    isDragging = false;
    slider.classList.remove("dragging");

    let centerX = curLeft + 5 + (slider.offsetWidth / 2);
    let tabs = getTabs();
    let closestIdx = 0, minDist = 99999;
    tabs.forEach((tb, idx) => {
      let tbCenter = tb.offsetLeft + (tb.offsetWidth / 2);
      let dist = Math.abs(centerX - tbCenter);
      if(dist < minDist){ minDist = dist; closestIdx = idx; }
    });

    tabs.forEach(tb => tb.classList.remove("under-lens"));
    let targetTab = tabs[closestIdx];
    let targetName = tabNames[closestIdx] || "beranda";
    if(navigator.vibrate) try{ navigator.vibrate(14); }catch(e){}
    bt(targetName, targetTab);
  });
})();

// ================= LOGIKA MENU TITIK TIGA (⋮) RUANG OBROLAN =================
let MUTED_PEERS = JSON.parse(localStorage.getItem("glint_muted") || "{}");
let TEMP_PEERS = JSON.parse(localStorage.getItem("glint_temp") || "{}");
let BLOCKED_PEERS = JSON.parse(localStorage.getItem("glint_blocked") || "{}");
let CLEARED_AT = JSON.parse(localStorage.getItem("glint_cleared") || "{}");

function toggleRoomMenu(){
  let ov = document.getElementById("room-menu-overlay");
  if(!ov) return;
  document.getElementById("rm-page-1").style.display = "block";
  document.getElementById("rm-page-2").style.display = "none";
  document.getElementById("rm-mute-lbl").innerText = MUTED_PEERS[AC] ? "Bunyikan notifikasi" : "Senyapkan notifikasi";
  document.getElementById("rm-temp-lbl").innerText = TEMP_PEERS[AC] ? "Matikan pesan sementara" : "Pesan sementara (24j)";
  document.getElementById("rm-block-lbl").innerText = BLOCKED_PEERS[AC] ? "Buka blokir" : "Blokir @" + AC;
  ov.style.display = (ov.style.display === "block") ? "none" : "block";
}

function tutupRoomMenu(){
  let ov = document.getElementById("room-menu-overlay");
  if(ov) ov.style.display = "none";
}

function bukaSubMenuLainnya(){
  document.getElementById("rm-page-1").style.display = "none";
  document.getElementById("rm-page-2").style.display = "block";
}

function kembaliMenuUtama(){
  document.getElementById("rm-page-2").style.display = "none";
  document.getElementById("rm-page-1").style.display = "block";
}

function tutupCariChat(){
  document.getElementById("in-chat-search").style.display = "none";
  document.getElementById("inp-in-chat-q").value = "";
  filterPesanLokal();
}

function filterPesanLokal(){
  let q = (document.getElementById("inp-in-chat-q").value || "").toLowerCase().trim();
  let b = document.getElementById("cbox");
  if(!b) return;
  b.querySelectorAll(".bbl").forEach(el => {
    let txt = (el.innerText || "").toLowerCase();
    el.style.display = (!q || txt.includes(q)) ? "inline-flex" : "none";
  });
}

async function aksiMenuChat(aksi){
  tutupRoomMenu();
  if(!AC) return;

  if(aksi === "kontak"){
    bukaProfil(AC);
  } else if(aksi === "cari"){
    let box = document.getElementById("in-chat-search");
    box.style.display = "flex";
    document.getElementById("inp-in-chat-q").focus();
  } else if(aksi === "media"){
    let md = document.getElementById("media-modal");
    let gr = document.getElementById("media-grid");
    md.style.display = "flex";
    gr.innerHTML = "<div style='grid-column:1/-1;text-align:center;opacity:.6;margin-top:30px'>Memuat media...</div>";
    let d = await fetch("/api/pesan").then(r=>r.json()).catch(()=>({}));
    let fotos = Object.values(d || {}).filter(m => m && m.tipe === "foto" && ((m.pengirim===U && m.penerima===AC) || (m.pengirim===AC && m.penerima===U)));
    gr.innerHTML = fotos.length ? "" : "<div style='grid-column:1/-1;text-align:center;opacity:.6;margin-top:30px'>Belum ada foto di obrolan ini.</div>";
    fotos.forEach(f => {
      let im = document.createElement("img");
      im.src = f.konten;
      im.style.cssText = "width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:14px;border:1px solid rgba(255,255,255,0.2)";
      gr.appendChild(im);
    });
  } else if(aksi === "mute"){
    MUTED_PEERS[AC] = !MUTED_PEERS[AC];
    localStorage.setItem("glint_muted", JSON.stringify(MUTED_PEERS));
    alert(MUTED_PEERS[AC] ? `Notifikasi dari @${AC} disenyapkan.` : `Notifikasi dari @${AC} diaktifkan kembali.`);
  } else if(aksi === "temp"){
    TEMP_PEERS[AC] = !TEMP_PEERS[AC];
    localStorage.setItem("glint_temp", JSON.stringify(TEMP_PEERS));
    alert(TEMP_PEERS[AC] ? "Pesan sementara (24 jam) diaktifkan untuk obrolan ini." : "Pesan sementara dimatikan.");
  } else if(aksi === "tema"){
    document.getElementById("file-wp").click();
  } else if(aksi === "bersihkan"){
    if(confirm(`Bersihkan semua pesan dengan @${AC}?`)){
      CLEARED_AT[AC] = Date.now();
      localStorage.setItem("glint_cleared", JSON.stringify(CLEARED_AT));
      LAST_MSG_HASH = "";
      mp();
    }
  } else if(aksi === "ekspor"){
    let b = document.getElementById("cbox");
    let lines = [];
    if(b) b.querySelectorAll(".bbl").forEach(el => {
      let who = el.classList.contains("me") ? `@${U}` : `@${AC}`;
      lines.push(`${who}: ${el.innerText.replace(/\n/g, " ")}`);
    });
    let blob = new Blob([lines.join("\n") || "Belum ada pesan."], {type: "text/plain"});
    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Chat_${U}_${AC}.txt`;
    a.click();
  } else if(aksi === "blokir"){
    BLOCKED_PEERS[AC] = !BLOCKED_PEERS[AC];
    localStorage.setItem("glint_blocked", JSON.stringify(BLOCKED_PEERS));
    alert(BLOCKED_PEERS[AC] ? `@${AC} telah diblokir.` : `Blokir @${AC} telah dibuka.`);
  }
}

// Hormati pengaturan Senyapkan Notifikasi & Blokir pada sistem notifikasi
const _origTampilNotif = window.tampilkanNotifikasiIOS;
if(typeof _origTampilNotif === "function"){
  window.tampilkanNotifikasiIOS = function(peer, judul, isi, isUrgent){
    if(MUTED_PEERS[peer] || BLOCKED_PEERS[peer]) return;
    _origTampilNotif(peer, judul, isi, isUrgent);
  };
}

function togglePlusMenu(){
  let pm = document.getElementById("plus-menu-overlay");
  if(pm) pm.style.display = (pm.style.display === "block") ? "none" : "block";
}
function sisipEmojiCepat(){
  let inp = document.getElementById("ip");
  if(!inp) return;
  inp.value += " 😊";
  inp.focus();
  cekInputChat();
}
