db = "https://" + "glintchat-ea2c6-default-rtdb" + "." + "firebaseio" + ".com"

bridge = f"""
const _origFetch = window.fetch;
window.fetch = async function(url, opts={{}}) {{
  const DB = "{db}";
  const body = opts.body ? JSON.parse(opts.body) : {{}};
  let rawPath = String(url).split("?")[0]; const cleanUrl = rawPath.indexOf("/api/") !== -1 ? rawPath.slice(rawPath.indexOf("/api/")) : rawPath;

  if(cleanUrl === "/api/register") {{
    let u = (body.username || "").trim().replace(/^@+/, "").toLowerCase();
    let pw = String(body.password || "").trim();
    if(u.length < 3) return new Response(JSON.stringify({{status:"gagal", pesan:"Username minimal 3 huruf!"}}));
    if(pw.length < 8 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw) || !/[^A-Za-z0-9]/.test(pw)) {{
      return new Response(JSON.stringify({{status:"gagal", pesan:"Sandi min. 8 karakter & wajib kombinasi huruf, angka, dan simbol!"}}));
    }}
    let r = await _origFetch(`${{DB}}/users/${{u}}.json`).then(x=>x.json()).catch(()=>null);
    if(r !== null) return new Response(JSON.stringify({{status:"gagal", pesan:`Username @${{u}} sudah dipakai! Gunakan username lain.`}}));
    let acc = {{username:u, password_hash:btoa(pw), avatar:"", bio:""}};
    await _origFetch(`${{DB}}/users/${{u}}.json`, {{method:"PUT", body:JSON.stringify(acc)}});
    return new Response(JSON.stringify({{status:"sukses", username:u, avatar:""}}));
  }}
  if(cleanUrl === "/api/login") {{
    let u = (body.username || "").trim().replace(/^@+/, "").toLowerCase();
    let pw = String(body.password || "").trim();
    let r = await _origFetch(`${{DB}}/users/${{u}}.json`).then(x=>x.json()).catch(()=>null);
    if(!r) return new Response(JSON.stringify({{status:"gagal", pesan:`Akun @${{u}} belum terdaftar! Silakan daftar dulu.`}}));
    let saved = (typeof r === "object") ? (r.password_hash || "") : "";
    if(!saved) {{
      await _origFetch(`${{DB}}/users/${{u}}.json`, {{method:"PATCH", body:JSON.stringify({{password_hash:btoa(pw)}})}});
    }} else if(saved !== btoa(pw)) {{
      return new Response(JSON.stringify({{status:"gagal", pesan:"Kata sandi salah! Coba periksa kembali."}}));
    }}
    let av = (typeof r === "object") ? (r.avatar || "") : (typeof r === "string" ? r : "");
    return new Response(JSON.stringify({{status:"sukses", username:u, avatar:av}}));
  }}
  if(cleanUrl === "/api/social_auth") {{
    let em = (body.email || "").trim().toLowerCase();
    let u = (body.username || "").trim().replace(/^@+/, "").toLowerCase();
    let all = await _origFetch(`${{DB}}/users.json`).then(x=>x.json()).catch(()=>({{}})) || {{}};
    for(let [k, v] of Object.entries(all)) {{
      if(v && typeof v === "object" && (v.social_email || "").toLowerCase() === em) {{
        return new Response(JSON.stringify({{status:"sukses", username:k, avatar:v.avatar||""}}));
      }}
    }}
    if(u.length < 3) return new Response(JSON.stringify({{status:"gagal", pesan:"Buat username unik (min. 3 huruf) untuk akun baru ini!"}}));
    if(all[u]) return new Response(JSON.stringify({{status:"gagal", pesan:`Username @${{u}} sudah dipakai! Pilih username lain.`}}));
    let acc = {{username:u, social_provider:body.provider||"google", social_email:em, avatar:"", bio:""}};
    await _origFetch(`${{DB}}/users/${{u}}.json`, {{method:"PUT", body:JSON.stringify(acc)}});
    return new Response(JSON.stringify({{status:"sukses", username:u, avatar:""}}));
  }}
  if(cleanUrl === "/api/set_user") {{
    let u = (body.username || "").trim().toLowerCase();
    let r = await _origFetch(`${{DB}}/users/${{u}}.json`).then(x=>x.json()).catch(()=>null);
    let curAv = (typeof r === "string") ? r : ((r && r.avatar) || "");
    if(!r) await _origFetch(`${{DB}}/users/${{u}}.json`, {{method:"PUT", body:JSON.stringify({{username:u, avatar:"", bio:""}})}});
    return new Response(JSON.stringify({{status:"sukses", username:u, avatar:curAv}}));
  }}
  if(cleanUrl === "/api/set_avatar") {{
    let u = (body.username || "").trim().toLowerCase();
    await _origFetch(`${{DB}}/users/${{u}}.json`, {{method:"PATCH", body:JSON.stringify({{username:u, avatar:body.avatar}})}});
    return new Response(JSON.stringify({{status:"sukses"}}));
  }}
  if(cleanUrl === "/api/users") {{
    let r = await _origFetch(`${{DB}}/users.json`).then(x=>x.json()).catch(()=>({{}}));
    let out = {{}};
    if(r && typeof r === "object") Object.entries(r).forEach(([k, v]) => {{
      let un = k.trim().toLowerCase();
      if(un) out[un] = (typeof v === "string") ? v : ((v && v.avatar) || "");
    }});
    return new Response(JSON.stringify(out));
  }}
  if(cleanUrl === "/api/bio") {{
    if(opts.method === "POST") {{
      await _origFetch(`${{DB}}/users/${{body.username}}.json`, {{method:"PATCH", body:JSON.stringify({{bio:body.bio}})}});
      return new Response(JSON.stringify({{status:"sukses"}}));
    }}
    let r = await _origFetch(`${{DB}}/users.json`).then(x=>x.json()).catch(()=>({{}}));
    let bios = {{}};
    if(r) Object.entries(r).forEach(([k, v]) => {{ if(v && typeof v === "object" && v.bio !== undefined) bios[k] = v.bio; }});
    return new Response(JSON.stringify(bios));
  }}
  if(cleanUrl === "/api/online") {{
    let qs = new URLSearchParams(String(url).split("?")[1] || "");
    let me = (qs.get("me") || "").trim().toLowerCase(), off = qs.get("off") === "1";
    if(me) await _origFetch(`${{DB}}/presence/${{me}}.json`, {{method:"PUT", body:JSON.stringify({{ts:off?0:Date.now()/1000, jam:new Date().toTimeString().slice(0,5)}})}}).catch(()=>{{}});
    let r = await _origFetch(`${{DB}}/presence.json`).then(x=>x.json()).catch(()=>({{}}));
    let out = {{}}, now = Date.now()/1000;
    if(r) Object.entries(r).forEach(([k, v]) => {{ if(v && typeof v === "object") out[k] = {{on:(v.ts>0&&(now-v.ts)<15), jam:v.jam||""}}; }});
    return new Response(JSON.stringify(out));
  }}
  if(cleanUrl === "/api/typing") {{
    if(opts.method === "POST") {{
      await _origFetch(`${{DB}}/typing/${{encodeURIComponent(body.me+"->"+body.to)}}.json`, {{method:"PUT", body:JSON.stringify(body.typing?Date.now()/1000:0)}}).catch(()=>{{}});
      return new Response(JSON.stringify({{ok:true}}));
    }}
    let r = await _origFetch(`${{DB}}/typing.json`).then(x=>x.json()).catch(()=>({{}}));
    let out = {{}}, now = Date.now()/1000;
    if(r) Object.entries(r).forEach(([k, v]) => {{ if(now-Number(v||0)<5) out[decodeURIComponent(k)] = v; }});
    return new Response(JSON.stringify(out));
  }}
  if(cleanUrl === "/api/kirim") {{
    let id = String(Date.now());
    let msg = {{id:id, pengirim:body.pengirim, penerima:body.penerima, tipe:body.tipe||"teks", konten:body.konten, reply:body.reply||"", react:"", read:false, waktu:new Date().toTimeString().slice(0,5)}};
    await _origFetch(`${{DB}}/pesan/${{id}}.json`, {{method:"PUT", body:JSON.stringify(msg)}});
    return new Response(JSON.stringify({{status:"sukses"}}));
  }}
  if(cleanUrl === "/api/pesan") {{
    let r = await _origFetch(`${{DB}}/pesan.json`).then(x=>x.json()).catch(()=>({{}}));
    return new Response(JSON.stringify(r || {{}}));
  }}
  if(cleanUrl === "/api/react") {{
    await _origFetch(`${{DB}}/pesan/${{body.id}}.json`, {{method:"PATCH", body:JSON.stringify({{react:body.emoji}})}});
    return new Response(JSON.stringify({{ok:true}}));
  }}
  if(cleanUrl === "/api/delete_msg") {{
    await _origFetch(`${{DB}}/pesan/${{body.id}}.json`, {{method:"PATCH", body:JSON.stringify({{tipe:"deleted", konten:"", react:"", reply:""}})}});
    return new Response(JSON.stringify({{ok:true}}));
  }}
  if(cleanUrl === "/api/read") {{
    let r = await _origFetch(`${{DB}}/pesan.json`).then(x=>x.json()).catch(()=>({{}}));
    if(r) Object.entries(r).forEach(([k, m]) => {{ if(m && m.pengirim===body.peer && m.penerima===body.me && !m.read) _origFetch(`${{DB}}/pesan/${{k}}.json`, {{method:"PATCH", body:JSON.stringify({{read:true}})}}).catch(()=>{{}}); }});
    return new Response(JSON.stringify({{ok:true}}));
  }}
  if(cleanUrl === "/api/lokasi") {{
    return new Promise(res => navigator.geolocation.getCurrentPosition(p=>res(new Response(JSON.stringify({{status:"sukses", link:`https://google.com{{p.coords.latitude}},${{p.coords.longitude}}`}}))), ()=>res(new Response(JSON.stringify({{status:"gagal"}})))));
  }}
  if(cleanUrl === "/api/follows") {{
    let r = await _origFetch(`${{DB}}/follows.json`).then(x=>x.json()).catch(()=>({{}}));
    let out = {{}}; if(r) Object.entries(r).forEach(([k, v]) => out[decodeURIComponent(k)] = v);
    return new Response(JSON.stringify(out));
  }}
  if(cleanUrl === "/api/toggle_follow") {{
    let k = encodeURIComponent(`${{body.me}}->${{body.target}}`);
    let cur = await _origFetch(`${{DB}}/follows/${{k}}.json`).then(x=>x.json()).catch(()=>false);
    await _origFetch(`${{DB}}/follows/${{k}}.json`, {{method:"PUT", body:JSON.stringify(!cur)}});
    return new Response(JSON.stringify({{status:"sukses"}}));
  }}
  if(cleanUrl === "/api/status") {{
    if(opts.method === "POST") {{
      let sid = String(Date.now());
      let st = {{id:sid, user:body.user, tipe:body.tipe||"teks", konten:body.konten, waktu:new Date().toTimeString().slice(0,5), ts:Date.now()/1000, likes:{{}}, comments:{{}}}};
      await _origFetch(`${{DB}}/status/${{sid}}.json`, {{method:"PUT", body:JSON.stringify(st)}});
      return new Response(JSON.stringify({{status:"sukses"}}));
    }}
    let r = await _origFetch(`${{DB}}/status.json`).then(x=>x.json()).catch(()=>({{}}));
    return new Response(JSON.stringify(r || {{}}));
  }}
  if(cleanUrl.startsWith("/api/status/")) {{
    let pts = cleanUrl.split("/"), sid = pts[3];
    if(opts.method === "DELETE") {{ await _origFetch(`${{DB}}/status/${{sid}}.json`, {{method:"DELETE"}}); return new Response(JSON.stringify({{status:"sukses"}})); }}
    if(pts[4] === "like") {{
      let cur = await _origFetch(`${{DB}}/status/${{sid}}/likes/${{body.user}}.json`).then(x=>x.json()).catch(()=>false);

      await _origFetch(`${{DB}}/status/${{sid}}/likes/${{body.user}}.json`, {{method:"PUT", body:JSON.stringify(!cur)}});
      return new Response(JSON.stringify({{status:"sukses"}}));
    }}
    if(pts[4] === "comment") {{
      await _origFetch(`${{DB}}/status/${{sid}}/comments/${{Date.now()}}.json`, {{method:"PUT", body:JSON.stringify({{user:body.user, teks:body.teks}})}});
      return new Response(JSON.stringify({{status:"sukses"}}));
    }}
  }}
  if(cleanUrl === "/api/call") {{
    if(opts.method === "POST") {{
      if(body.id) {{ await _origFetch(`${{DB}}/calls/${{body.id}}.json`, {{method:"PATCH", body:JSON.stringify({{status:body.status}})}}); return new Response(JSON.stringify({{status:"sukses"}})); }}
      let cid = String(Date.now()), c = {{id:cid, caller:body.caller, callee:body.callee, mode:body.mode||"voice", status:"ringing", waktu:new Date().toTimeString().slice(0,5), ts:Date.now()/1000}};
      await _origFetch(`${{DB}}/calls/${{cid}}.json`, {{method:"PUT", body:JSON.stringify(c)}});
      return new Response(JSON.stringify({{status:"sukses", call:c}}));
    }}
    let r = await _origFetch(`${{DB}}/calls.json`).then(x=>x.json()).catch(()=>({{}}));
    return new Response(JSON.stringify(r || {{}}));
  }}
  return _origFetch(url, opts);
}};
"""

js = open("www/static/app.js").read()
open("www/static/app.js", "w").write(bridge + "\n" + js)
print("Potongan 2 Jembatan Firebase Lengkap OK!")
