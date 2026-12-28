window.togglePlusMenu = function(){
  var pm = document.getElementById("plus-menu-overlay");
  if(pm) pm.style.setProperty("display", pm.style.display === "block" ? "none" : "block", "important");
};
window.sisipEmojiCepat = function(){
  var i = document.getElementById("ip");
  if(i){ i.value += " 😊"; i.focus(); if(typeof cekInputChat === "function") cekInputChat(); }
};
window.tutupCariChat = function(){
  var b = document.getElementById("in-chat-search");
  if(b) b.style.setProperty("display", "none", "important");
  var q = document.getElementById("inp-in-chat-q");
  if(q) q.value = "";
  if(typeof filterPesanLokal === "function") filterPesanLokal();
};
window.filterPesanLokal = function(){
  var q = (document.getElementById("inp-in-chat-q").value || "").toLowerCase().trim();
  var b = document.getElementById("cbox"); if(!b) return;
  b.querySelectorAll(".bbl").forEach(function(el){ el.style.display = (!q || el.innerText.toLowerCase().indexOf(q) !== -1) ? "inline-flex" : "none"; });
};
window.toggleRoomMenu = function(){
  var ov = document.getElementById("room-menu-overlay"); if(!ov) return;
  var show = (ov.style.display !== "block");
  if(show){ document.getElementById("rm-page-1").style.display = "block"; document.getElementById("rm-page-2").style.display = "none"; }
  ov.style.setProperty("display", show ? "block" : "none", "important");
};
window.tutupRoomMenu = function(){ var ov = document.getElementById("room-menu-overlay"); if(ov) ov.style.setProperty("display", "none", "important"); };
window.bukaSubMenuLainnya = function(){ document.getElementById("rm-page-1").style.display = "none"; document.getElementById("rm-page-2").style.display = "block"; };
window.kembaliMenuUtama = function(){ document.getElementById("rm-page-2").style.display = "none"; document.getElementById("rm-page-1").style.display = "block"; };
var _cs = null, _uf = false, _cu = "", _cm = "chat";
async function _sc(){
  if(_cs){ _cs.getTracks().forEach(function(t){ t.stop(); }); _cs = null; }
  var v = document.getElementById("ios-cam-video"); if(!v) return;
  try{ _cs = await navigator.mediaDevices.getUserMedia({video:{facingMode:_uf?"user":"environment"},audio:false}); }
  catch(e){ try{ _cs = await navigator.mediaDevices.getUserMedia({video:true,audio:false}); }catch(e2){ alert("Izin kamera ditolak."); return; } }
  v.srcObject = _cs; v.style.transform = _uf ? "scaleX(-1)" : "none"; v.play().catch(function(){});
}
window.bukaKameraIOS = function(m){
  _cm = (m === "status") ? "status" : "chat"; _cu = "";
  var b = document.getElementById("cam-mode-badge"); if(b) b.innerText = (_cm === "status") ? "STATUS 24 JAM" : "KAMERA";
  document.getElementById("cam-live-wrap").style.display = "flex"; document.getElementById("cam-live-controls").style.display = "flex";
  document.getElementById("cam-preview-wrap").style.display = "none"; document.getElementById("cam-preview-controls").style.display = "none";
  document.getElementById("ios-cam-modal").style.setProperty("display", "flex", "important"); _sc();
};
window.tutupKameraIOS = function(){ if(_cs){ _cs.getTracks().forEach(function(t){ t.stop(); }); _cs = null; } document.getElementById("ios-cam-modal").style.setProperty("display", "none", "important"); };
window.putarKameraIOS = function(){ _uf = !_uf; _sc(); };
window.pilihDariGaleriDalamKamera = function(){ var m = _cm; window.tutupKameraIOS(); var i = document.getElementById(m === "status" ? "file-status" : "file-chat"); if(i) i.click(); };
window.jepretKameraIOS = function(){
  var v = document.getElementById("ios-cam-video"); if(!v || !v.videoWidth) return;
  var c = document.createElement("canvas"), s = Math.min(1, 720 / v.videoWidth); c.width = v.videoWidth * s; c.height = v.videoHeight * s;
  var g = c.getContext("2d"); if(_uf){ g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(v, 0, 0, c.width, c.height);
  _cu = c.toDataURL("image/jpeg", 0.78); document.getElementById("ios-cam-img").src = _cu;
  document.getElementById("cam-live-wrap").style.display = "none"; document.getElementById("cam-live-controls").style.display = "none";
  document.getElementById("cam-preview-wrap").style.display = "flex"; document.getElementById("cam-preview-controls").style.display = "flex";
};
window.ulangJepretKamera = function(){ _cu = ""; document.getElementById("cam-preview-wrap").style.display = "none"; document.getElementById("cam-preview-controls").style.display = "none"; document.getElementById("cam-live-wrap").style.display = "flex"; document.getElementById("cam-live-controls").style.display = "flex"; };
window.kirimHasilKameraIOS = async function(){
  if(!_cu) return; var img = _cu, cap = (document.getElementById("cam-caption-inp").value || "").trim(), m = _cm; window.tutupKameraIOS();
  if(m === "status"){ await fetch("/api/status", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({user:U, tipe:"foto", konten:img})}); if(typeof muatStatus === "function") muatStatus(); }
  else if(typeof AC !== "undefined" && AC){ await fetch("/api/kirim", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({pengirim:U, penerima:AC, tipe:"foto", konten:img, reply:cap})}); if(typeof LAST_MSG_HASH !== "undefined") LAST_MSG_HASH = ""; if(typeof mp === "function") mp(); }
};
document.addEventListener("click", function(ev){
  var t = ev.target;
  if(t.closest("#in-chat-search button")){ ev.stopPropagation(); window.tutupCariChat(); return; }
  if(t.closest("#btn-cam")){ ev.stopPropagation(); window.bukaKameraIOS("chat"); return; }
  if(t.closest("#btn-status-cam") || t.closest("#p-status label")){ ev.stopPropagation(); ev.preventDefault(); window.bukaKameraIOS("status"); return; }
  if(t.closest("#btn-room-dots")){ ev.stopPropagation(); window.toggleRoomMenu(); return; }
}, true);
var _cs = null, _uf = false, _cu = "", _cm = "chat";
async function _sc(){
  if(_cs){ _cs.getTracks().forEach(function(t){ t.stop(); }); _cs = null; }
  var v = document.getElementById("ios-cam-video"); if(!v) return;
  try{ _cs = await navigator.mediaDevices.getUserMedia({video:{facingMode:_uf?"user":"environment"},audio:false}); }
  catch(e){ try{ _cs = await navigator.mediaDevices.getUserMedia({video:true,audio:false}); }catch(e2){ alert("Izin kamera ditolak."); return; } }
  v.srcObject = _cs; v.style.transform = _uf ? "scaleX(-1)" : "none"; v.play().catch(function(){});
}
window.bukaKameraIOS = function(m){
  _cm = (m === "status") ? "status" : "chat"; _cu = "";
  var b = document.getElementById("cam-mode-badge"); if(b) b.innerText = (_cm === "status") ? "STATUS 24 JAM" : "KAMERA";
  document.getElementById("cam-live-wrap").style.display = "flex"; document.getElementById("cam-live-controls").style.display = "flex";
  document.getElementById("cam-preview-wrap").style.display = "none"; document.getElementById("cam-preview-controls").style.display = "none";
  document.getElementById("ios-cam-modal").style.setProperty("display", "flex", "important"); _sc();
};
window.tutupKameraIOS = function(){ if(_cs){ _cs.getTracks().forEach(function(t){ t.stop(); }); _cs = null; } document.getElementById("ios-cam-modal").style.setProperty("display", "none", "important"); };
window.putarKameraIOS = function(){ _uf = !_uf; _sc(); };
window.pilihDariGaleriDalamKamera = function(){ var m = _cm; window.tutupKameraIOS(); var i = document.getElementById(m === "status" ? "file-status" : "file-chat"); if(i) i.click(); };
window.jepretKameraIOS = function(){
  var v = document.getElementById("ios-cam-video"); if(!v || !v.videoWidth) return;
  var c = document.createElement("canvas"), s = Math.min(1, 720 / v.videoWidth); c.width = v.videoWidth * s; c.height = v.videoHeight * s;
  var g = c.getContext("2d"); if(_uf){ g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(v, 0, 0, c.width, c.height);
  _cu = c.toDataURL("image/jpeg", 0.78); document.getElementById("ios-cam-img").src = _cu;
  document.getElementById("cam-live-wrap").style.display = "none"; document.getElementById("cam-live-controls").style.display = "none";
  document.getElementById("cam-preview-wrap").style.display = "flex"; document.getElementById("cam-preview-controls").style.display = "flex";
};
window.ulangJepretKamera = function(){ _cu = ""; document.getElementById("cam-preview-wrap").style.display = "none"; document.getElementById("cam-preview-controls").style.display = "none"; document.getElementById("cam-live-wrap").style.display = "flex"; document.getElementById("cam-live-controls").style.display = "flex"; };
window.kirimHasilKameraIOS = async function(){
  if(!_cu) return; var img = _cu, cap = (document.getElementById("cam-caption-inp").value || "").trim(), m = _cm; window.tutupKameraIOS();
  if(m === "status"){ await fetch("/api/status", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({user:U, tipe:"foto", konten:img})}); if(typeof muatStatus === "function") muatStatus(); }
  else if(typeof AC !== "undefined" && AC){ await fetch("/api/kirim", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({pengirim:U, penerima:AC, tipe:"foto", konten:img, reply:cap})}); if(typeof LAST_MSG_HASH !== "undefined") LAST_MSG_HASH = ""; if(typeof mp === "function") mp(); }
};
document.addEventListener("click", function(ev){
  var t = ev.target;
  if(t.closest("#in-chat-search button")){ ev.stopPropagation(); window.tutupCariChat(); return; }
  if(t.closest("#btn-cam")){ ev.stopPropagation(); window.bukaKameraIOS("chat"); return; }
  if(t.closest("#btn-status-cam") || t.closest("#p-status label")){ ev.stopPropagation(); ev.preventDefault(); window.bukaKameraIOS("status"); return; }
  if(t.closest("#btn-room-dots")){ ev.stopPropagation(); window.toggleRoomMenu(); return; }
}, true);

window.aksiMenuChat = async function(aksi){
  window.tutupRoomMenu();
  if(typeof AC === "undefined" || !AC) return;
  if(aksi === "kontak" && typeof bukaProfil === "function"){ bukaProfil(AC); }
  else if(aksi === "cari"){
    var b = document.getElementById("in-chat-search");
    if(b){ b.style.setProperty("display", "flex", "important"); document.getElementById("inp-in-chat-q").focus(); }
  }
  else if(aksi === "media"){
    var md = document.getElementById("media-modal"), gr = document.getElementById("media-grid");
    if(md && gr){
      md.style.setProperty("display", "flex", "important"); gr.innerHTML = "";
      var d = await fetch("/api/pesan").then(function(r){ return r.json(); }).catch(function(){ return {}; });
      Object.values(d || {}).filter(function(m){ return m && m.tipe === "foto" && ((m.pengirim===U&&m.penerima===AC)||(m.pengirim===AC&&m.penerima===U)); }).forEach(function(f){
        var im = document.createElement("img"); im.src = f.konten; im.style.cssText = "width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:14px"; gr.appendChild(im);
      });
    }
  }
  else if(aksi === "mute"){ alert("Pengaturan notifikasi @" + AC + " diperbarui."); }
  else if(aksi === "temp"){ alert("Pengaturan pesan sementara diperbarui."); }
  else if(aksi === "tema"){ var fw = document.getElementById("file-wp"); if(fw) fw.click(); }
  else if(aksi === "bersihkan"){ if(confirm("Bersihkan tampilan chat?")){ var cb = document.getElementById("cbox"); if(cb) cb.innerHTML = ""; } }
  else if(aksi === "ekspor"){
    var lines = Array.from(document.querySelectorAll("#cbox .bbl")).map(function(e){ return e.innerText.replace(/\n/g, " "); });
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\n")], {type: "text/plain"})); a.download = "Chat_" + AC + ".txt"; a.click();
  }
  else if(aksi === "blokir"){ alert("Status blokir @" + AC + " diperbarui."); }
};

window.terapkanWallpaper = function(){
  var wp = localStorage.getItem("glint_chat_wp") || "";
  var bg = document.getElementById("chat-parallax-bg");
  if(!bg) return;
  if(wp){
    bg.style.setProperty("background-image", "url(" + wp + ")", "important");
    bg.style.setProperty("background-size", "cover", "important");
    bg.style.setProperty("background-repeat", "no-repeat", "important");
  } else {
    var c = document.createElement("canvas"); c.width = 300; c.height = 300;
    var g = c.getContext("2d"); g.fillStyle = "#0B141A"; g.fillRect(0, 0, 300, 300);
    g.strokeStyle = "rgba(233,237,239,0.1)"; g.lineWidth = 2;
    g.strokeRect(30, 30, 40, 30); g.beginPath(); g.arc(150, 60, 18, 0, 6.28); g.stroke();
    g.beginPath(); g.arc(70, 180, 16, 0, 6.28); g.stroke(); g.strokeRect(180, 170, 45, 32);
    bg.style.setProperty("background-image", "url(" + c.toDataURL("image/png") + ")", "important");
    bg.style.setProperty("background-size", "200px 200px", "important");
    bg.style.setProperty("background-repeat", "repeat", "important");
  }
};
window.terapkanWallpaper();

// Pastikan tombol kamera di tab Status terdeteksi dari elemen anak SVG-nya juga
document.addEventListener("click", function(ev){
  var pSt = ev.target.closest("#p-status");
  if(pSt && (ev.target.closest("label") || ev.target.closest(".rbtn"))){
    var btn = ev.target.closest("button");
    if(!btn || (btn.getAttribute("onclick") || "").indexOf("kirimStatus") === -1){
      ev.stopImmediatePropagation(); ev.preventDefault();
      window.bukaKameraIOS("status");
    }
  }
}, true);

(function(){
  var bG = null, bB = null, tx = 0, ty = 0, cx = 0, cy = 0;
  window.addEventListener("deviceorientation", function(ev){
    if(ev.gamma === null || ev.beta === null) return;
    if(bG === null) bG = ev.gamma; if(bB === null) bB = ev.beta;
    var dg = ev.gamma - bG, db = ev.beta - bB;
    bG += dg * 0.015; bB += db * 0.015;
    tx = Math.max(-26, Math.min(26, dg * 1.15));
    ty = Math.max(-26, Math.min(26, db * 1.15));
  }, true);
  document.addEventListener("touchmove", function(ev){
    if(typeof AC !== "undefined" && AC && ev.touches && ev.touches[0]){
      tx = ((ev.touches[0].clientX / window.innerWidth) - 0.5) * -26;
      ty = ((ev.touches[0].clientY / window.innerHeight) - 0.5) * -26;
    }
  }, {passive: true});
  function loop3D(){
    var bg = document.getElementById("chat-parallax-bg");
    if(bg && typeof AC !== "undefined" && AC){
      cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
      bg.style.setProperty("transition", "none", "important");
      bg.style.setProperty("transform", "translate3d(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px,0) scale(1.16)", "important");
    }
    requestAnimationFrame(loop3D);
  }
  requestAnimationFrame(loop3D);
})();

// ================= REAL-TIME LIVE USER SEARCH (SYNC 2 HP) =================
(function(){
  var searchTimer = null;

  window.cariUser = function(){
    var inp = document.getElementById("tu");
    var sl = document.getElementById("slist");
    if(!inp || !sl) return;

    var q = inp.value.trim().replace(/^@+/, "").toLowerCase();
    if(!q){
      sl.innerHTML = "";
      return;
    }

    // 1. Tampilkan hasil instan dari cache + opsi langsung mulai chat
    function renderHasilSearch(mapObj){
      sl.innerHTML = "";
      var names = Object.keys(mapObj || {}).filter(function(u){
        return u && u !== U && u.toLowerCase().indexOf(q) !== -1;
      });

      names.forEach(function(u){
        var r = document.createElement("div");
        r.className = "crd";
        r.style.cssText = "padding:12px 16px;margin-bottom:8px;cursor:pointer;display:flex;align-items:center;gap:12px";
        var avHtml = mapObj[u] ? ("<img src=\"" + mapObj[u] + "\">") : u.charAt(0).toUpperCase();
        var bgCol = (typeof getAvBg === "function") ? getAvBg(u) : "var(--accent-color, #0A84FF)";
        r.innerHTML = "<div class=\"av\" style=\"width:40px;height:40px;font-size:16px;background:" + bgCol + "\">" + avHtml + "</div><div style=\"flex:1\"><div style=\"font-size:15px\">@" + u + "</div><div style=\"font-size:11px;opacity:.6\">Pengguna GlintChat</div></div><span>💬</span>";
        r.onclick = function(){ inp.value = ""; sl.innerHTML = ""; bukaChat(u); };
        sl.appendChild(r);
      });

      // Jika username persis belum muncul di daftar, tetap sediakan tombol langsung chat
      if(q !== U && names.indexOf(q) === -1){
        var rn = document.createElement("div");
        rn.className = "crd";
        rn.style.cssText = "padding:12px 16px;margin-bottom:8px;cursor:pointer;display:flex;align-items:center;gap:12px";
        var bgQ = (typeof getAvBg === "function") ? getAvBg(q) : "var(--accent-color, #0A84FF)";
        rn.innerHTML = "<div class=\"av\" style=\"width:40px;height:40px;font-size:16px;background:" + bgQ + "\">" + q.charAt(0).toUpperCase() + "</div><div style=\"flex:1\"><div style=\"font-size:15px\">Chat dengan @" + q + "</div><div style=\"font-size:11px;opacity:.6\">Ketuk untuk memulai obrolan</div></div><span>➤</span>";
        rn.onclick = function(){ inp.value = ""; sl.innerHTML = ""; bukaChat(q); };
        sl.appendChild(rn);
      }
    }

    renderHasilSearch(typeof USERS_MAP !== "undefined" ? USERS_MAP : {});

    // 2. Tarik daftar akun terbaru langsung dari Firebase agar akun baru dari HP ke-2 langsung muncul
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async function(){
      try{
        var fresh = await fetch("/api/users?t=" + Date.now()).then(function(r){ return r.json(); });
        if(fresh && typeof fresh === "object"){
          if(typeof USERS_MAP !== "undefined") Object.assign(USERS_MAP, fresh);
          renderHasilSearch(fresh);
        }
      }catch(e){}
    }, 220);
  };
})();

// ================= RESTORE LONG-PRESS REACTION & THREE-DOTS MENU =================
(function(){
  var lpTimer = null, lpActive = false;

  window.bukaContextMenu = function(bbl){
    if(!bbl || bbl.dataset.deleted === "1") return;
    window.PICK_MSG_ID = bbl.dataset.mid || "";
    window.PICK_MSG_TXT = bbl.dataset.mtxt || bbl.innerText.replace(/\d{2}:\d{2}.*$/, "").trim();
    var isMe = bbl.classList.contains("me");
    var prev = document.getElementById("ctx-msg-preview");
    if(prev){
      prev.innerText = window.PICK_MSG_TXT;
      prev.style.background = isMe ? "var(--me-bubble-bg, #0058B8)" : "#202C33";
    }
    var db = document.getElementById("ctx-btn-delete");
    if(db) db.style.display = isMe ? "flex" : "none";
    if(navigator.vibrate) try{ navigator.vibrate(25); }catch(e){}
    var ov = document.getElementById("ios-context-overlay");
    if(ov) ov.style.setProperty("display", "flex", "important");
  };

  window.tutupContextMenu = function(){
    var ov = document.getElementById("ios-context-overlay");
    if(ov) ov.style.setProperty("display", "none", "important");
  };

  document.addEventListener("touchstart", function(ev){
    var bbl = ev.target.closest(".bbl");
    if(!bbl || ev.target.closest("a") || ev.target.closest("button")) return;
    lpActive = false;
    clearTimeout(lpTimer);
    lpTimer = setTimeout(function(){
      lpActive = true;
      window.bukaContextMenu(bbl);
    }, 360);
  }, {passive: true});

  document.addEventListener("touchmove", function(){ clearTimeout(lpTimer); }, {passive: true});
  document.addEventListener("touchend", function(){ clearTimeout(lpTimer); }, {passive: true});

  document.addEventListener("contextmenu", function(ev){
    var bbl = ev.target.closest(".bbl");
    if(bbl){ ev.preventDefault(); window.bukaContextMenu(bbl); }
  }, true);

  document.addEventListener("click", function(ev){
    var t = ev.target;
    if(t.closest("#btn-room-dots")){
      ev.stopImmediatePropagation();
      ev.preventDefault();
      if(typeof window.toggleRoomMenu === "function") window.toggleRoomMenu();
      return;
    }
    var em = t.closest(".em-opt");
    if(em){
      window.tutupContextMenu();
      if(window.PICK_MSG_ID){
        fetch("/api/react", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({id: window.PICK_MSG_ID, emoji: em.dataset.em})
        }).then(function(){
          if(typeof LAST_MSG_HASH !== "undefined") LAST_MSG_HASH = "";
          if(typeof mp === "function") mp();
        });
      }
      return;
    }
    if(t.closest("#ctx-btn-reply")){
      window.tutupContextMenu();
      if(window.PICK_MSG_TXT && typeof setReply === "function") setReply(window.PICK_MSG_TXT);
      return;
    }
    if(t.closest("#ctx-btn-copy")){
      window.tutupContextMenu();
      if(window.PICK_MSG_TXT && navigator.clipboard) navigator.clipboard.writeText(window.PICK_MSG_TXT);
      return;
    }
    if(t.closest("#ctx-btn-delete")){
      window.tutupContextMenu();
      if(window.PICK_MSG_ID){
        fetch("/api/delete_msg", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({id: window.PICK_MSG_ID})
        }).then(function(){
          if(typeof LAST_MSG_HASH !== "undefined") LAST_MSG_HASH = "";
          if(typeof mp === "function") mp();
        });
      }
      return;
    }
  }, true);
})();

// ================= KEEP KEYBOARD OPEN ON SEND & ANDROID HARDWARE BACK BUTTON =================
(function(){
  // 1. Pertahankan fokus & keyboard tetap terbuka saat tombol Kirim (#btn-send) ditekan
  var sendBtn = document.getElementById("btn-send");
  if(sendBtn){
    sendBtn.addEventListener("touchstart", function(ev){
      ev.preventDefault();
      if(typeof kt === "function") kt();
      var inp = document.getElementById("ip");
      if(inp) inp.focus();
    }, {passive: false});
  }

  // Bungkus fungsi kt() agar selalu mengembalikan fokus ke input #ip
  var origKt = window.kt;
  if(typeof origKt === "function"){
    window.kt = async function(){
      await origKt();
      var inp = document.getElementById("ip");
      if(inp) setTimeout(function(){ inp.focus(); }, 10);
    };
  }

  // 2. Tangani Tombol Kembali (Back) Bawaan HP Android secara bertahap
  function tanganiTombolKembaliHP(){
    // Cek Kamera iOS
    var cam = document.getElementById("ios-cam-modal");
    if(cam && cam.style.display === "flex"){
      if(typeof window.tutupKameraIOS === "function") window.tutupKameraIOS();
      return true;
    }
    // Cek Context Menu Long-Press
    var ctx = document.getElementById("ios-context-overlay");
    if(ctx && ctx.style.display === "flex"){
      if(typeof window.tutupContextMenu === "function") window.tutupContextMenu();
      return true;
    }
    // Cek Menu Titik Tiga & Menu (+)
    var rm = document.getElementById("room-menu-overlay");
    if(rm && rm.style.display === "block"){
      if(typeof window.tutupRoomMenu === "function") window.tutupRoomMenu();
      return true;
    }
    var pm = document.getElementById("plus-menu-overlay");
    if(pm && pm.style.display === "block"){
      pm.style.setProperty("display", "none", "important");
      return true;
    }
    // Cek Modal Profil / Story / Media / Teman / Social
    var modals = ["profile-modal", "story-modal", "media-modal", "friends-modal", "social-modal"];
    for(var i = 0; i < modals.length; i++){
      var m = document.getElementById(modals[i]);
      if(m && m.style.display === "flex"){
        m.style.setProperty("display", "none", "important");
        return true;
      }
    }
    // Cek Search Bar di dalam Chat
    var srch = document.getElementById("in-chat-search");
    if(srch && srch.style.display === "flex"){
      if(typeof window.tutupCariChat === "function") window.tutupCariChat();
      return true;
    }
    // Cek Ruang Obrolan (Kembali ke daftar chat)
    var room = document.getElementById("room-view");
    if(room && room.style.display === "flex"){
      if(typeof tutupChat === "function") tutupChat();
      return true;
    }
    // Cek Tab Aktif (Jika bukan Beranda, kembali ke Beranda)
    var beranda = document.getElementById("p-beranda");
    if(beranda && !beranda.classList.contains("act")){
      var firstTab = document.querySelector(".pill .tab");
      if(typeof bt === "function" && firstTab) bt("beranda", firstTab);
      return true;
    }
    return false;
  }

  // Dorong state history agar tombol Back Android memicu popstate (bukan langsung keluar APK)
  try{ history.pushState({glint: 1}, ""); }catch(e){}
  window.addEventListener("popstate", function(){
    if(tanganiTombolKembaliHP()){
      try{ history.pushState({glint: 1}, ""); }catch(e){}
    }
  });
  document.addEventListener("backbutton", function(ev){
    if(tanganiTombolKembaliHP()){
      ev.preventDefault();
    }
  }, false);
})();

// ================= ANDROID GESTURE NAVIGATION (EDGE SWIPE BACK & SYSTEM GESTURE) =================
(function(){
  // 1. Pastikan riwayat navigasi selalu siap menangkap gestur geser pinggir sistem Android
  function jagaHistoryGestur(){
    try{
      if(!history.state || !history.state.glint){
        history.pushState({glint: 1}, "");
      }
    }catch(e){}
  }
  jagaHistoryGestur();
  document.addEventListener("click", jagaHistoryGestur, true);
  document.addEventListener("touchend", jagaHistoryGestur, {passive: true});

  // 2. Interaktif Edge-Swipe Back (Usap dari tepi kiri layar untuk kembali dari Ruang Chat & Modal)
  var edgeStartX = 0, edgeStartY = 0, isEdgeSwiping = false, activeRoom = null;

  document.addEventListener("touchstart", function(ev){
    if(!ev.touches || !ev.touches[0]) return;
    var x = ev.touches[0].clientX;
    var y = ev.touches[0].clientY;
    // Deteksi usapan dari tepi kiri layar (<= 38px)
    if(x <= 38){
      var room = document.getElementById("room-view");
      if(room && room.style.display === "flex"){
        isEdgeSwiping = true;
        activeRoom = room;
        edgeStartX = x;
        edgeStartY = y;
        activeRoom.style.transition = "none";
      }
    }
  }, {passive: true});

  document.addEventListener("touchmove", function(ev){
    if(!isEdgeSwiping || !activeRoom || !ev.touches || !ev.touches[0]) return;
    var dx = ev.touches[0].clientX - edgeStartX;
    var dy = Math.abs(ev.touches[0].clientY - edgeStartY);
    if(dy > 60 && dx < 30){
      isEdgeSwiping = false;
      activeRoom.style.transform = "translate3d(0,0,0)";
      activeRoom = null;
      return;
    }
    if(dx > 0){
      activeRoom.style.transform = "translate3d(" + dx + "px, 0, 0)";
    }
  }, {passive: true});

  document.addEventListener("touchend", function(ev){
    if(!isEdgeSwiping || !activeRoom) return;
    var endX = (ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0].clientX : edgeStartX;
    var dx = endX - edgeStartX;
    var roomRef = activeRoom;
    isEdgeSwiping = false;
    activeRoom = null;

    roomRef.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)";
    if(dx > window.innerWidth * 0.28){
      roomRef.style.transform = "translate3d(100%, 0, 0)";
      setTimeout(function(){
        roomRef.style.transition = "none";
        roomRef.style.transform = "translate3d(0, 0, 0)";
        if(typeof tutupChat === "function") tutupChat();
      }, 260);
    } else {
      roomRef.style.transform = "translate3d(0, 0, 0)";
    }
  }, {passive: true});
})();

// ================= KEMBALI LANGSUNG KE BERANDA DARI RUANG CHAT (GESTURE & BUTTON) =================
(function(){
  function tutupChatLangsungKeBeranda(){
    if(typeof tutupChat === "function") tutupChat();
    var firstTab = document.querySelector(".pill .tab");
    if(typeof bt === "function" && firstTab){
      bt("beranda", firstTab);
    }
  }

  // 1. Dorong state history setiap kali ruang chat dibuka agar gestur geser Android langsung tertangkap
  var origBukaChat = window.bukaChat;
  if(typeof origBukaChat === "function"){
    window.bukaChat = function(peer){
      try{ history.pushState({glintRoom: peer}, ""); }catch(e){}
      return origBukaChat.apply(this, arguments);
    };
  }

  // 2. Tangkap Gestur Geser Sistem Android (popstate) & Tombol Back Bawaan HP (backbutton)
  window.addEventListener("popstate", function(){
    var room = document.getElementById("room-view");
    if(room && room.style.display === "flex"){
      tutupChatLangsungKeBeranda();
    }
  });

  document.addEventListener("backbutton", function(ev){
    var room = document.getElementById("room-view");
    if(room && room.style.display === "flex"){
      ev.preventDefault();
      tutupChatLangsungKeBeranda();
    }
  }, true);

  // 3. Perbarui Edge-Swipe Kiri agar saat dilepas langsung mendarat di Beranda
  var sx = 0, swiping = false;
  document.addEventListener("touchstart", function(ev){
    if(ev.touches && ev.touches[0] && ev.touches[0].clientX <= 42){
      var room = document.getElementById("room-view");
      if(room && room.style.display === "flex"){
        sx = ev.touches[0].clientX;
        swiping = true;
      }
    }
  }, {passive: true});

  document.addEventListener("touchend", function(ev){
    if(!swiping) return;
    swiping = false;
    var ex = (ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0].clientX : sx;
    if(ex - sx > window.innerWidth * 0.25){
      setTimeout(tutupChatLangsungKeBeranda, 250);
    }
  }, {passive: true});
})();


// ================= iOS 26 NEW MESSAGE BUBBLE POP OBSERVER =================
(function(){
  var animatedIds = {};
  var initialScanDone = false;

  function pantauGelembungBaru(){
    var cbox = document.getElementById("cbox");
    if(!cbox) return;

    var obs = new MutationObserver(function(){
      var bubbles = cbox.querySelectorAll(".bbl");
      if(!bubbles.length){
        initialScanDone = false;
        return;
      }
      bubbles.forEach(function(el, idx){
        var mid = el.dataset.mid || ("idx_" + idx + "_" + el.innerText.slice(0, 12));
        if(!animatedIds[mid]){
          animatedIds[mid] = true;
          // Animasi hanya untuk pesan yang baru masuk/dikirim setelah ruang chat terbuka
          if(initialScanDone){
            el.classList.add("anim-pop");
            setTimeout(function(){ el.classList.remove("anim-pop"); }, 450);
          }
        }
      });
      initialScanDone = true;
    });

    obs.observe(cbox, { childList: true, subtree: true });
  }

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", pantauGelembungBaru);
  } else {
    pantauGelembungBaru();
  }
})();


// ================= ZERO-LATENCY OPTIMISTIC SEND & SMOOTH ROOM OPEN =================
(function(){
  // 1. Pastikan bukaChat memicu kelas animasi ringan .opening tanpa lag
  var prevBuka = window.bukaChat;
  if(typeof prevBuka === "function"){
    window.bukaChat = function(peer){
      var rv = document.getElementById("room-view");
      if(rv){
        rv.classList.remove("closing");
        rv.classList.remove("opening");
        void rv.offsetWidth;
        rv.classList.add("opening");
      }
      return prevBuka.apply(this, arguments);
    };
  }

  // 2. Ganti fungsi kirim teks kt() menjadi Optimistic UI (muncul 0ms seketika saat tombol Send ditekan)
  window.kt = function(){
    var inp = document.getElementById("ip");
    if(!inp || typeof AC === "undefined" || !AC) return;
    var txt = inp.value.trim();
    if(!txt) return;

    var rep = (typeof CUR_REPLY !== "undefined") ? CUR_REPLY : "";
    inp.value = "";
    if(typeof cekInputChat === "function") cekInputChat();
    if(typeof batalReply === "function") batalReply();
    inp.focus();

    // Langsung render gelembung ke layar dalam 0ms sebelum request jaringan selesai
    var cbox = document.getElementById("cbox");
    if(cbox){
      var jam = new Date().toTimeString().slice(0, 5);
      var bbl = document.createElement("div");
      bbl.className = "bbl me instant-sent";
      bbl.dataset.mtxt = txt;
      var repHtml = rep ? ("<div style=\"font-size:11.5px;opacity:.78;border-left:2.5px solid #fff;padding-left:8px;margin-bottom:4px;width:100%\">" + rep.replace(/</g, "&lt;") + "</div>") : "";
      bbl.innerHTML = repHtml + "<span>" + txt.replace(/</g, "&lt;") + "</span><span class=\"mt\">" + jam + " ✓</span>";
      cbox.appendChild(bbl);
      cbox.scrollTop = cbox.scrollHeight;
    }

    // Kirim ke server/Firebase di latar belakang tanpa menahan animasi layar
    fetch("/api/kirim", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({pengirim: U, penerima: AC, tipe: "teks", konten: txt, reply: rep})
    }).then(function(){
      if(typeof LAST_MSG_HASH !== "undefined") LAST_MSG_HASH = "";
      if(typeof mp === "function") mp();
    }).catch(function(){});
  };
})();


// ================= ZERO-BLINK OPTIMISTIC SYNC & NO-CALLOUT =================
(function(){
  window.addEventListener("selectstart", function(ev){
    if(!ev.target.closest("input, textarea")) ev.preventDefault();
  }, true);

  // Jeda pembaruan ulang HTML selama 2.2 detik setelah kirim pesan agar gelembung instan tidak berkedip
  var pauseSyncUntil = 0;
  var origKt2 = window.kt;
  if(typeof origKt2 === "function"){
    window.kt = function(){
      pauseSyncUntil = Date.now() + 2200;
      return origKt2.apply(this, arguments);
    };
  }

  var origMp = window.mp;
  if(typeof origMp === "function"){
    window.mp = async function(){
      if(Date.now() < pauseSyncUntil) return;
      return origMp.apply(this, arguments);
    };
  }
})();




// ================= UNIFIED ROOM OPEN & GESTURE BACK TO BERANDA =================
(function(){
  // 1. Pastikan saat ruang chat dibuka, riwayat browser didorong sekali untuk gestur Android
  var baseBukaChat = window.bukaChat;
  if(typeof baseBukaChat === "function"){
    window.bukaChat = function(peer){
      try{ history.pushState({glintChatOpen: 1}, ""); }catch(e){}
      return baseBukaChat.apply(this, arguments);
    };
  }

  // 2. Fungsi tunggal yang memanggil tutupChat() resmi + pindah ke Beranda dengan UI lengkap 100%
  function kembaliDariChatKeBeranda(){
    var rv = document.getElementById("room-view");
    if(!rv || rv.style.display !== "flex") return false;

    if(typeof window.tutupChat === "function"){
      window.tutupChat();
    } else {
      rv.style.display = "none";
      if(typeof AC !== "undefined") AC = "";
    }

    var firstTab = document.querySelector(".pill .tab");
    if(typeof bt === "function" && firstTab){
      bt("beranda", firstTab);
    }
    return true;
  }

  // 3. Tangkap Gestur Geser Pinggir Layar Android (popstate)
  window.addEventListener("popstate", function(){
    kembaliDariChatKeBeranda();
  });

  // 4. Tangkap Tombol Back & Gestur Native Capacitor Android
  function pasangNativeBack(){
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App){
      window.Capacitor.Plugins.App.removeAllListeners().then(function(){
        window.Capacitor.Plugins.App.addListener("backButton", function(){
          var cam = document.getElementById("ios-cam-modal");
          if(cam && cam.style.display === "flex"){ window.tutupKameraIOS(); return; }
          var ctx = document.getElementById("ios-context-overlay");
          if(ctx && ctx.style.display === "flex"){ window.tutupContextMenu(); return; }
          var rm = document.getElementById("room-menu-overlay");
          if(rm && rm.style.display === "block"){ window.tutupRoomMenu(); return; }
          var pm = document.getElementById("plus-menu-overlay");
          if(pm && pm.style.display === "block"){ pm.style.setProperty("display", "none", "important"); return; }

          if(kembaliDariChatKeBeranda()) return;

          var beranda = document.getElementById("p-beranda");
          if(beranda && !beranda.classList.contains("act")){
            var t0 = document.querySelector(".pill .tab");
            if(typeof bt === "function" && t0) bt("beranda", t0);
            return;
          }
          window.Capacitor.Plugins.App.exitApp();
        });
      });
      return true;
    }
    return false;
  }

  if(!pasangNativeBack()){
    var tmr = setInterval(function(){ if(pasangNativeBack()) clearInterval(tmr); }, 300);
  }
})();


// ================= AUTO-POPULATE BERANDA & CHAT DISCOVERY =================
(function(){
  var CUR_CHAT_FILTER = "all";

  window.setChatFilter = function(f, btn){
    CUR_CHAT_FILTER = f;
    document.querySelectorAll(".fchip").forEach(function(el){
      el.style.background = "rgba(36,37,40,0.72)";
      el.style.color = "rgba(255,255,255,0.75)";
    });
    if(btn){
      btn.style.background = "var(--accent-color, #0A84FF)";
      btn.style.color = "#fff";
    }
    var cl = document.getElementById("clist");
    if(!cl) return;
    Array.from(cl.children).forEach(function(item){
      var txt = item.innerText || "";
      if(f === "all") item.style.display = "flex";
      else if(f === "online") item.style.display = (txt.indexOf("Online") !== -1) ? "flex" : "none";
      else if(f === "unread") item.style.display = item.querySelector(".ubadge") ? "flex" : "none";
    });
  };

  function segarkanTampilanBerandaDanChat(){
    if(typeof U === "undefined" || !U) return;

    // 1. Update angka statistik di Beranda
    var clCount = document.querySelectorAll("#clist .crd").length;
    var sc = document.getElementById("stat-chats");
    if(sc) sc.innerText = clCount;

    var friendsCount = 0;
    if(typeof FOLLOWS_MAP !== "undefined"){
      Object.keys(FOLLOWS_MAP).forEach(function(k){
        if(k.indexOf(U + "->") === 0 && FOLLOWS_MAP[k]) friendsCount++;
      });
    }
    var sf = document.getElementById("stat-friends");
    if(sf) sf.innerText = friendsCount;

    var stList = (typeof ALL_STATUS !== "undefined") ? Object.values(ALL_STATUS) : [];
    var ss = document.getElementById("stat-stories");
    if(ss) ss.innerText = stList.length;

    // 2. Render Story Tray di Beranda
    var tray = document.getElementById("home-story-tray");
    if(tray){
      var htmlTray = "<div onclick=\"bukaKameraIOS('status')\" style=\"display:flex;flex-direction:column;align-items:center;gap:5px;min-width:58px;cursor:pointer\"><div style=\"width:50px;height:50px;border-radius:50%;border:2px dashed rgba(255,255,255,0.35);display:flex;align-items:center;justify-content:center;font-size:20px;background:rgba(255,255,255,0.06)\">+</div><span style=\"font-size:11px;opacity:.75\">Buat</span></div>";
      var seenUsers = {};
      stList.forEach(function(st){
        if(!st || !st.user || seenUsers[st.user]) return;
        seenUsers[st.user] = true;
        var av = (typeof USERS_MAP !== "undefined" && USERS_MAP[st.user]) ? ("<img src=\"" + USERS_MAP[st.user] + "\">") : st.user.charAt(0).toUpperCase();
        var bg = (typeof getAvBg === "function") ? getAvBg(st.user) : "var(--accent-color,#0A84FF)";
        htmlTray += "<div onclick=\"bukaStoryUser('" + st.user + "')\" style=\"display:flex;flex-direction:column;align-items:center;gap:5px;min-width:58px;cursor:pointer\"><div class=\"av\" style=\"width:50px;height:50px;font-size:17px;background:" + bg + ";border:2px solid var(--accent-color,#0A84FF)\">" + av + "</div><span style=\"font-size:11px;max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap\">@" + st.user + "</span></div>";
      });
      tray.innerHTML = htmlTray;
    }

    // 3. Render Pengguna Terdaftar di bawah Daftar Chat
    var disc = document.getElementById("discover-users-list");
    if(disc && typeof USERS_MAP !== "undefined"){
      var others = Object.keys(USERS_MAP).filter(function(k){ return k && k !== U; }).slice(0, 6);
      if(others.length){
        disc.innerHTML = others.map(function(u){
          var av = USERS_MAP[u] ? ("<img src=\"" + USERS_MAP[u] + "\">") : u.charAt(0).toUpperCase();
          var bg = (typeof getAvBg === "function") ? getAvBg(u) : "var(--accent-color,#0A84FF)";
          return "<div onclick=\"bukaChat('" + u + "')\" style=\"display:flex;align-items:center;gap:12px;cursor:pointer;padding:4px 0\"><div class=\"av\" style=\"width:38px;height:38px;font-size:15px;background:" + bg + "\">" + av + "</div><div style=\"flex:1\"><div style=\"font-size:14px\">@" + u + "</div><div style=\"font-size:11px;opacity:.55\">Ketuk untuk mulai obrolan</div></div><span style=\"padding:5px 12px;border-radius:14px;background:rgba(255,255,255,0.09);font-size:11.5px\">Chat</span></div>";
        }).join("");
      } else {
        disc.innerHTML = "<div style=\"font-size:12px;opacity:.5\">Belum ada pengguna lain yang terdaftar.</div>";
      }
    }
  }

  setInterval(segarkanTampilanBerandaDanChat, 2500);
  setTimeout(segarkanTampilanBerandaDanChat, 600);
})();


// ================= JUDUL HEADER BERANDA -> GLINTCHAT (iOS BOLD) =================
(function(){
  function setJudulGlintChat(){
    var h1 = document.querySelector(".hdr h1");
    var beranda = document.getElementById("p-beranda");
    if(h1 && beranda && beranda.classList.contains("act")){
      h1.innerText = "GlintChat";
      h1.style.fontWeight = "800";
      h1.style.letterSpacing = "-0.5px";
    }
  }
  setJudulGlintChat();
  var origBt = window.bt;
  if(typeof origBt === "function"){
    window.bt = function(n, el){
      var res = origBt.apply(this, arguments);
      if(n === "beranda") setJudulGlintChat();
      return res;
    };
  }
})();
