/* Penyimpanan online (Kode Anak) — Petualangan TKA SD
   Kemajuan juga disimpan di database Supabase sendiri (tabel pts_anak, lewat fungsi pts_*). Game tidak
   punya akun, jadi tiap anak ditandai Kode Anak 8 huruf yang dibuat otomatis; HP orang tua
   memakai kode itu sekali untuk tersambung. Game tetap bisa dimainkan tanpa internet;
   sinkron menyusul saat tersambung. Kemajuan dua perangkat digabung: level & bintang
   tertinggi, piala & riwayat aktivitas disatukan, pengaturan orang tua yang terbaru. */
"use strict";

// Alamat server di config.js (sama dengan aplikasi lain); tanpa config.js game tetap jalan, hanya tidak sinkron.
const SINKRON_DB = window.TKA_SUPABASE && window.TKA_SUPABASE.url ? window.TKA_SUPABASE : null;
const BAGIAN_LOKAL = ["riwayat", "suara", "sinkron", "sinkronMati", "peran", "lajuEn", "artiEn", "pengingatTes"];   // rencanaHari ikut sinkron sejak 11 Nov 2026 (target hari ini sama di semua perangkat)   // peran: "anak" (bawaan) atau "ortu"   // tetap di perangkat ini, tidak dikirim
let sedangSinkron = false, jedaSinkron = null, sinkronLagi = false, jedaUlang = null;

async function rpcPts(fn, arg) {
  if (!SINKRON_DB) throw new Error("Server belum diatur (config.js).");
  let r; const henti = new AbortController(), batas = setTimeout(() => henti.abort(), 12000);
  try {
    r = await fetch(`${SINKRON_DB.url}/rest/v1/rpc/${fn}`, { method: "POST", signal: henti.signal,
      headers: { "Content-Type": "application/json", apikey: SINKRON_DB.key, ...(/^eyJ[\w-]*\.[\w-]+\.[\w-]*$/.test(SINKRON_DB.key) ? { Authorization: "Bearer " + SINKRON_DB.key } : {}) }, body: JSON.stringify(arg) });
  } catch (e) { throw new Error("Tidak tersambung ke internet."); } finally { clearTimeout(batas); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(String(j.message || "Server menolak permintaan.").replace("Kode sinkron", "Kode Anak"));
  return j;
}
const kodeTampil = k => (k ? k.slice(0, 4) + "-" + k.slice(4) : "");
const kodeBersih = k => String(k || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function dataKirim(x) { const d = {}; for (const k in x) if (!BAGIAN_LOKAL.includes(k)) d[k] = x[k];
  // Server menolak data > 300 KB: contoh soal salah dikurangi lebih dulu (kemajuan lain tetap utuh)
  while (d.salah?.length && JSON.stringify(d).length > 280000) d.salah = d.salah.slice(Math.ceil(d.salah.length / 2));
  return d; }
const adaKemajuan = x => !!(x && x.profil && (x.log?.length || Object.values(x.misi || {}).some(m => m.total) || Object.keys(x.posTes || {}).length));

/* Pengaturan orang tua per kolom (11 Nov 2026): formulir Pengaturan menyimpan semua isian sekaligus, sehingga perangkat
   yang isiannya masih lama (mis. iPad yang jarang dipakai) dulu bisa menimpa pengaturan terbaru dengan nilai lama.
   Kini hanya kolom yang benar-benar diubah yang diberi waktu (S.waktuAtur[kolom]); saat digabung, tiap kolom
   mengambil nilai dengan waktu terbaru. Kolom tanpa waktu (data lama) memakai aturan lama: seluruh pengaturan terbaru. */
const potretAtur = x => ({ tka: x.tka || "", "profil.nama": x.profil?.nama, "profil.avatar": x.profil?.avatar,
  ...Object.fromEntries(Object.entries(x.atur || {}).map(([k, v]) => ["atur." + k, v])) });
function tandaiAtur(lama) {
  const baru = potretAtur(S), t = Date.now(); S.waktuAtur = { ...(S.waktuAtur || {}) };
  for (const k of new Set([...Object.keys(lama), ...Object.keys(baru)])) if (JSON.stringify(lama[k]) !== JSON.stringify(baru[k])) S.waktuAtur[k] = t;
}
function pasangKolom(g, k, v) {
  if (k === "tka") g.tka = v || "";
  else if (k.startsWith("profil.")) g.profil = { ...(g.profil || {}), [k.slice(7)]: v };
  else if (k.startsWith("atur.")) { g.atur = { ...(g.atur || {}) }; if (v === undefined) delete g.atur[k.slice(5)]; else g.atur[k.slice(5)] = v; }
}
/* Tugas hari ini (rencanaHari): tanggal yang sama → yang pertama dibekukan (pengaturan sama) atau yang terbaru (pengaturan berubah) */
function gabungHari(x, y) {
  if (!x || !y) return x || y;
  if (x.tgl !== y.tgl) return x.tgl > y.tgl ? x : y;
  const g = x.kunci !== y.kunci ? ((x.dibuat || 0) >= (y.dibuat || 0) ? x : y) : ((x.dibuat || Infinity) <= (y.dibuat || Infinity) ? x : y);
  // Tanda "Sesi tambahan sudah dipelajari" dari perangkat mana pun ikut terbawa (dulu hilang bila salinan perangkat lain yang menang)
  const baca = [x.remediBaca, y.remediBaca].filter(v => v === x.tgl)[0];
  // Kemajuan di awal hari: yang paling kecil (Bahasa Inggris: sisa paling besar) — salinan yang disusun ulang sore hari tidak menggeser target
  const aw = x.awal && y.awal ? { awal: { tka: Math.min(x.awal.tka, y.awal.tka), ing: Math.max(x.awal.ing, y.awal.ing) } } : {};
  return { ...g, ...aw, ...(baca ? { remediBaca: baca } : {}) };
}

/* a = kemajuan di perangkat ini, b = kemajuan di server */
function gabungKemajuan(a, b) {
  const g = Object.assign(bawaan(), a, { misi: {}, piala: {}, posTes: {} });
  const ta = a.waktu?.atur || 0, tb = b.waktu?.atur || 0;
  if (!a.profil || tb > ta) { g.profil = b.profil || a.profil; g.tka = b.tka || ""; if (b.atur) g.atur = b.atur; g.waktu = { ...(a.waktu || {}), atur: tb }; }
  if (a.profil && b.profil) {   // per kolom: yang diubah paling akhir menang
    const fa = a.waktuAtur || {}, fb = b.waktuAtur || {}, pa = potretAtur(a), pb = potretAtur(b); g.waktuAtur = {};
    for (const k of new Set([...Object.keys(fa), ...Object.keys(fb)])) { const ka = fa[k] || 0, kb = fb[k] || 0;
      pasangKolom(g, k, kb > ka ? pb[k] : pa[k]); g.waktuAtur[k] = Math.max(ka, kb); }
  } else g.waktuAtur = { ...((a.profil ? a : b).waktuAtur || {}) };
  // Daftar hari ini dari perangkat yang kemajuannya tertinggal (basi) tidak boleh mengalahkan daftar yang benar (21 Des 2026)
  const rhA = a.rencanaHari, rhB = b.rencanaHari, logAB = [...(a.log || []), ...(b.log || [])], logIngAB = [...(a.logIng || []), ...(b.logIng || [])];
  const basiA = tugasBasi(rhA, logAB, logIngAB), basiB = tugasBasi(rhB, logAB, logIngAB);
  const sah = rhA && rhB && rhA.tgl === rhB.tgl && basiA !== basiB ? (basiA ? "b" : "a") : "";
  if (sah) { const y = sah === "a" ? rhA : rhB, baca = [rhA, rhB].some(v => v.remediBaca === y.tgl); g.rencanaHari = { ...y, ...(baca ? { remediBaca: y.tgl } : {}) }; }
  else g.rencanaHari = gabungHari(rhA, rhB);
  g.remediBeres = [a.remediBeres, b.remediBeres].filter(Boolean).sort().pop() || "";   // tanggal terakhir Sesi tambahan beres
  // Titik awal "sesuai jadwal": yang cocok dengan tanggal TKA / target Bahasa Inggris sekarang, dan yang paling awal
  const awal = (x, y, cocok) => [x, y].filter(v => v && cocok(v)).sort((p, q) => (p.tgl < q.tgl ? -1 : p.tgl > q.tgl ? 1 : 0))[0] || x || y;
  g.rencanaAwal = awal(a.rencanaAwal, b.rencanaAwal, v => v.tka === g.tka);
  const kunciIng = (g.atur?.ingTarget || "") + "|" + ([0, 5, 10].includes(+g.atur?.ingSampai) ? +g.atur.ingSampai : 5);
  g.rencanaAwalIng = awal(a.rencanaAwalIng, b.rencanaAwalIng, v => v.kunci === kunciIng);
  for (const id of new Set([...Object.keys(a.misi || {}), ...Object.keys(b.misi || {})])) {
    const x = a.misi?.[id], y = b.misi?.[id];
    if (!x || !y) { g.misi[id] = JSON.parse(JSON.stringify(x || y)); continue; }
    const banyak = (y.total || 0) > (x.total || 0) ? y : x;
    g.misi[id] = { lv: Math.max(x.lv || 0, y.lv || 0), bin: Array.from({ length: 10 }, (_, i) => Math.max(x.bin?.[i] || 0, y.bin?.[i] || 0)), benar: banyak.benar || 0, total: banyak.total || 0, detik: banyak.detik || 0 };
  }
  for (const src of [a.piala || {}, b.piala || {}]) for (const k in src) if (!g.piala[k] || src[k] < g.piala[k]) g.piala[k] = src[k];
  for (const id of new Set([...Object.keys(a.posTes || {}), ...Object.keys(b.posTes || {})])) {   // hasil Pos Tes: gabungan kedua perangkat
    const r = new Map(); for (const x of [...(a.posTes?.[id] || []), ...(b.posTes?.[id] || [])]) r.set(x.t, x);
    g.posTes[id] = [...r.values()].sort((p, q) => p.t - q.t).slice(-30);
  }
  g.ing = {};   // Dengar & Baca Bahasa Inggris: nilai terbesar dari kedua perangkat
  for (const id of new Set([...Object.keys(a.ing || {}), ...Object.keys(b.ing || {})])) {
    const x = a.ing?.[id] || {}, y = b.ing?.[id] || {}, d = x.d || y.d ? 1 : 0;
    g.ing[id] = { d, b: Math.max(x.b || 0, y.b || 0), s: [0, 1, 2, 3, 4].map(i => Math.max(x.s?.[i] || 0, y.s?.[i] || 0)), ...(d ? {} : { dh: [...new Set([...(x.dh || []), ...(y.dh || [])])] }) };
  }
  // Rencana belajar (12 Okt 2026): pilihan libur & mode → yang terbaru; catatan harian → digabung per tanggal
  const ra = a.waktu?.rencana || 0, rb = b.waktu?.rencana || 0;
  if (rb > ra) { g.liburPilihan = b.liburPilihan || []; g.cepatPilihan = b.cepatPilihan || []; }
  g.waktu = { ...(g.waktu || {}), rencana: Math.max(ra, rb) };
  const ca = a.rencanaCatatan || {}, cb = b.rencanaCatatan || {};
  g.rencanaCatatan = Object.fromEntries([...new Set([...Object.keys(ca), ...Object.keys(cb)])].sort().slice(-60).map(k => {
    const x = ca[k], y = cb[k]; if (sah && k === rhA.tgl && x && y) return [k, sah === "a" ? x : y]; return [k, !x ? y : !y ? x : (y.s > x.s || (y.s === x.s && y.t > x.t) ? y : x)]; }));
  // Tugas ekstra & Pos Tes Penguatan dari orang tua (23 Des 2026): per tanggal, yang diubah paling akhir menang
  const perTgl = (x, y, hari) => { const batas = tambahHari(hariIni(), -hari), h = {};
    for (const src of [x || {}, y || {}]) for (const k in src) if (k >= batas && (!h[k] || (src[k].t || 0) > (h[k].t || 0))) h[k] = src[k]; return h; };
  g.ekstraPilihan = perTgl(a.ekstraPilihan, b.ekstraPilihan, 60);
  g.tesKhusus = perTgl(a.tesKhusus, b.tesKhusus, 120);
  g.hariTes = {};   // pilihan hari tes per pekan (Sabtu/Minggu): yang dipilih paling akhir
  for (const src of [a.hariTes || {}, b.hariTes || {}]) for (const k in src) if (!g.hariTes[k] || (src[k].t || 0) > (g.hariTes[k].t || 0)) g.hariTes[k] = src[k];
  g.salah = gabungSalah(a.salah, b.salah);   // soal yang terakhir dijawab salah (kesulitan.js)
  g.tesBatal = { ...(b.tesBatal || {}), ...(a.tesBatal || {}) }; bersihkanBatal(g);   // hasil tes yang dibatalkan orang tua tidak kembali dari perangkat lain
  g.koin = Math.max(a.koin || 0, b.koin || 0);
  const api = [a.api, b.api].filter(x => x && x.tgl).sort((p, q) => (p.tgl === q.tgl ? q.n - p.n : p.tgl < q.tgl ? 1 : -1))[0];
  g.api = api ? { ...api } : { n: 0, tgl: "" };
  const ha = a.harian || {}, hb = b.harian || {};
  g.harian = ha.tgl === hb.tgl ? { tgl: ha.tgl || "", selesai: !!(ha.selesai || hb.selesai) } : (ha.tgl || "") > (hb.tgl || "") ? { ...ha } : { ...hb };
  const log = new Map();
  for (const x of [...(a.log || []), ...(b.log || [])]) log.set(`${x.t}|${x.m}|${x.L}`, x);
  g.log = [...log.values()].sort((p, q) => p.t - q.t).slice(-600);
  const logIng = new Map();
  for (const x of [...(a.logIng || []), ...(b.logIng || [])]) logIng.set(`${x.t}|${x.m}|${x.j}|${x.n}`, x);
  g.logIng = [...logIng.values()].sort((p, q) => p.t - q.t).slice(-200);
  return g;
}

/* Kode Anak dibuat otomatis begitu ada profil dan internet tersambung,
   kecuali orang tua mematikannya di perangkat ini (S.sinkronMati). */
async function buatKodeAnak() {
  const r = await rpcPts("pts_buat", { p_data: dataKirim(S) });
  S.sinkron = { kode: r.kode, terakhir: Date.now(), tertunda: false }; delete S.sinkronMati; simpanData(false);
}

/* Ambil dari server → gabung → simpan di perangkat → kirim gabungan ke server */
async function sinkronkan({ diam = true } = {}) {
  if (!S.profil) return false;
  if (sedangSinkron) { sinkronLagi = true; return false; }   // perubahan baru saat sinkron berjalan: diulang setelah selesai
  clearTimeout(jedaUlang);
  if (!S.sinkron?.kode) {
    if (S.sinkronMati) return false;
    sedangSinkron = true;
    try { await buatKodeAnak(); if (layarKini === "ortu") { pasangKepala(); segarkanKartuSinkron(); } return true; }
    catch (e) { if (!diam) tampilPesan("⚠️ Kode Anak belum bisa dibuat: " + e.message, 4000); return false; }
    finally { sedangSinkron = false; }
  }
  if (M || T || LT) { S.sinkron.tertunda = true; return false; }   // jangan mengganti data saat anak mengerjakan soal, Pos Tes, atau sub level Bahasa Inggris
  sedangSinkron = true;
  try {
    let srv;
    try { srv = await rpcPts("pts_ambil", { p_kode: S.sinkron.kode }); }
    catch (e) {   // kode hilang dari server (database sempat terhapus 11 Okt 2026): kirim ulang kemajuan perangkat ini dengan kode yang sama
      if (!/tidak ditemukan/.test(e.message)) throw e;
      await rpcPts("pts_pulihkan", { p_kode: S.sinkron.kode, p_data: dataKirim(S) });
      srv = { data: {} };
    }
    if (M || T || LT) { S.sinkron.tertunda = true; return false; }
    const sebelum = JSON.stringify(dataKirim(S)), g = gabungKemajuan(S, srv.data || {});
    g.riwayat = S.riwayat; g.suara = S.suara; g.sinkron = S.sinkron;
    await rpcPts("pts_simpan", { p_kode: S.sinkron.kode, p_data: dataKirim(g) });
    if (M || T || LT) return false;
    S = g; Object.assign(S.sinkron, { terakhir: Date.now(), tertunda: false, galat: "" }); simpanData(false);
    if (JSON.stringify(dataKirim(S)) !== sebelum) perbaruiTampilan();
    if (layarKini === "ortu") segarkanKartuSinkron();
    if (!diam) tampilPesan("☁️ Kemajuan sudah diperbarui");
    return true;
  } catch (e) {
    if (S.sinkron) { S.sinkron.tertunda = true; S.sinkron.galat = e.message; simpanData(false); }
    if (layarKini === "ortu") segarkanKartuSinkron();
    if (!diam) tampilPesan("⚠️ Belum tersimpan online: " + e.message, 4000);
    jedaUlang = setTimeout(() => sinkronkan(), 45000);   // sinyal putus-sambung: coba lagi sendiri, tidak menunggu aplikasi dibuka ulang
    return false;
  } finally {
    sedangSinkron = false;
    if (sinkronLagi) { sinkronLagi = false; setTimeout(() => sinkronkan(), 300); }
  }
}
/* Dipanggil setiap kali kemajuan disimpan: kirim beberapa detik kemudian (tidak di tiap jawaban) */
function jadwalSinkron() {
  if (!S.profil || (!S.sinkron?.kode && S.sinkronMati)) return;
  if (S.sinkron) S.sinkron.tertunda = true;
  clearTimeout(jedaSinkron); jedaSinkron = setTimeout(() => sinkronkan(), 4000);
}
/* Level, Pos Tes, atau sub level Bahasa Inggris selesai: kirim saat itu juga. Sebelumnya pengiriman menunggu 4 detik,
   dan bila anak langsung menekan "Lanjut ke Level berikutnya" (atau menutup HP) dalam 4 detik itu, kirimannya batal
   sampai anak berhenti bermain — sehingga HP orang tua lama sekali berubah. */
function kirimSekarang() {
  if (!S.profil || (!S.sinkron?.kode && S.sinkronMati) || (S.sinkron?.kode && !S.sinkron.tertunda)) return;
  clearTimeout(jedaSinkron); sinkronkan();
}
window.addEventListener("online", () => sinkronkan());
/* HP orang tua: selama aplikasi terbuka, ambil kemajuan terbaru tiap 30 detik (sebelumnya hanya saat aplikasi dibuka ulang) */
setInterval(() => {
  if (document.visibilityState !== "visible" || !S.sinkron?.kode || (S.peran !== "ortu" && layarKini !== "ortu")) return;
  sinkronkan();
}, 30000);

/* ---------- Tampilan di tab Pengaturan ---------- */
const jamPendek = t => { const d = new Date(t); return `${tglIndo(hariIni(d))}, ${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`; };
const isianSambung = `<div class="baris-set" style="margin-top:8px"><label for="s-kode"><b>Sudah punya Kode Anak?</b><div class="ket">Ketik kode dari HP anak untuk menyambungkan perangkat ini</div></label>
      <span class="sambung-kode"><input id="s-kode" class="isian-teks" maxlength="9" autocomplete="off" placeholder="XXXX-XXXX"><button class="tbl tbl-putih tbl-kecil" id="s-sambung">Sambungkan</button></span></div>`;
const barisPeran = () => `<div class="baris-set"><span><b>Perangkat ini</b><div class="ket">${S.peran === "ortu" ? "👨‍👩‍👧 HP orang tua — hanya memantau" : "👦 HP anak — untuk latihan (harus tersambung internet)"}</div></span><button class="tbl tbl-putih tbl-kecil" id="s-peran">Ubah</button></div>`;
function isiKartuSinkron() { return barisPeran() + isiKodeAnak(); }
function isiKodeAnak() {
  const s = S.sinkron;
  if (!s?.kode && S.sinkronMati) return `<h3>☁️ Kode Anak</h3><p class="ket">Penyimpanan online <b>dimatikan</b> di perangkat ini. Kemajuan hanya tersimpan di perangkat ini.</p>
    <button class="tbl tbl-biru tbl-lebar" id="s-aktif">Nyalakan lagi</button>${isianSambung}`;
  if (!s?.kode) return `<h3>☁️ Kode Anak</h3><p class="ket">⏳ Kode Anak dibuat otomatis begitu perangkat ini tersambung internet. Setelah itu kemajuan anak tersimpan online dan bisa dilihat dari HP orang tua.</p>
    <button class="tbl tbl-biru tbl-lebar" id="s-aktif">Buat sekarang</button>${isianSambung}`;
  const status = s.galat && s.tertunda ? `<span class="status-sinkron tunda">⚠️ Belum tersimpan online (${esc(s.galat)})</span>` : s.tertunda ? '<span class="status-sinkron tunda">⏳ Menunggu dikirim</span>' : '<span class="status-sinkron">✅ Tersimpan online</span>';
  return `<h3>☁️ Kode Anak</h3>
    <div class="kode-sinkron"><span class="ket">Kode Anak</span><b id="s-teks">${kodeTampil(s.kode)}</b><button class="tbl tbl-putih tbl-kecil" id="s-salin">Salin</button></div>
    <p class="ket" style="margin:6px 0">${status}${s.terakhir ? ` · terakhir ${jamPendek(s.terakhir)}` : ""}</p>
    <p class="ket" style="margin:0 0 8px">Kemajuan otomatis tersimpan online. Agar terlihat di <b>HP orang tua</b>: buka game di HP itu, pilih <b>"Sudah punya Kode Anak?"</b>, lalu ketik kode di atas (cukup sekali). Jaga kode ini seperti kata sandi.</p>
    <div class="baris-set"><button class="tbl tbl-biru tbl-kecil" id="s-sekarang">🔄 Perbarui sekarang</button>${S.peran === "ortu" ? '<button class="tbl tbl-putih tbl-kecil" id="s-putus">Matikan di perangkat ini</button>' : ""}</div>
    <div class="baris-set"><span class="ket">Hapus kemajuan dari server (kemajuan di perangkat tetap ada)</span><button class="tbl tbl-merah tbl-kecil" id="s-hapus">Hapus dari server</button></div>
    <details class="sambung-lain"><summary>🔗 Masukkan Kode Anak lain</summary><p class="ket" style="margin:6px 0 0">Pakai ini bila perangkat ini harus memantau atau melanjutkan kemajuan anak dengan kode lain (mis. kode dari HP anak). Kode perangkat ini yang belum berisi kemajuan akan dihapus.</p>${isianSambung}</details>`;
}
function segarkanKartuSinkron() { const k = document.getElementById("kartu-sinkron"); if (k) { k.innerHTML = isiKartuSinkron(); pasangKartuSinkron(k); } }
function pasangKartuSinkron(k) {
  const $ = q => k.querySelector(q), sibuk = (b, ya) => { if (b) { b.disabled = ya; b.style.opacity = ya ? 0.6 : ""; } };
  $("#s-peran")?.addEventListener("click", () => pilihPeran(() => segarkanKartuSinkron()));
  $("#s-aktif")?.addEventListener("click", async e => { sibuk(e.target, true); delete S.sinkronMati; simpanData(false); await sinkronkan({ diam: false }); segarkanKartuSinkron(); });
  $("#s-sambung")?.addEventListener("click", e => sambungkanKode($("#s-kode").value, e.target));
  $("#s-kode")?.addEventListener("keydown", e => { if (e.key === "Enter") $("#s-sambung").click(); });
  $("#s-salin")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(kodeTampil(S.sinkron.kode)); tampilPesan("Kode Anak disalin"); } catch (er) { tampilPesan("Kode Anak: " + kodeTampil(S.sinkron.kode), 4000); } });
  $("#s-sekarang")?.addEventListener("click", async e => { sibuk(e.target, true); await sinkronkan({ diam: false }); segarkanKartuSinkron(); });
  $("#s-putus")?.addEventListener("click", () => dialog(`<div style="font-size:48px">🔌</div><h2>Matikan di perangkat ini?</h2><p class="ket">Perangkat ini berhenti menyimpan online. Kemajuan di perangkat dan di server tetap ada; sambungkan lagi kapan saja dengan Kode Anak <b>${kodeTampil(S.sinkron.kode)}</b>.</p>`,
    [["Matikan", "tbl-merah", () => { delete S.sinkron; S.sinkronMati = true; simpanData(false); segarkanKartuSinkron(); }], ["Batal", "tbl-putih", null]]));
  $("#s-hapus")?.addEventListener("click", () => dialog(`<div style="font-size:48px">🗑️</div><h2>Hapus dari server?</h2><p class="ket">Kemajuan dengan Kode Anak <b>${kodeTampil(S.sinkron.kode)}</b> dihapus dari server dan kode tidak bisa dipakai lagi oleh perangkat mana pun. Penyimpanan online di perangkat ini dimatikan; kemajuan di perangkat tetap ada.</p>`,
    [["Hapus dari server", "tbl-merah", async () => { try { await rpcPts("pts_hapus", { p_kode: S.sinkron.kode }); delete S.sinkron; S.sinkronMati = true; simpanData(false); tampilPesan("Data di server sudah dihapus"); } catch (er) { tampilPesan("⚠️ " + er.message, 4000); } segarkanKartuSinkron(); }], ["Batal", "tbl-putih", null]]));
}

/* Menyambungkan perangkat ini ke Kode Anak yang sudah ada (dari Pengaturan atau layar sambutan) */
async function sambungkanKode(teks, tombol) {
  const kode = kodeBersih(teks);
  if (kode.length !== 8) { tampilPesan("Kode Anak terdiri atas 8 huruf/angka, mis. KIKO-7QX3."); return; }
  if (tombol) tombol.disabled = true;
  let srv;
  try { srv = await rpcPts("pts_ambil", { p_kode: kode }); }
  catch (er) { tampilPesan("⚠️ " + er.message, 4000); if (tombol) tombol.disabled = false; return; }
  if (tombol) tombol.disabled = false;
  const d = srv.data || {}, namaSrv = d.profil?.nama || "(tanpa nama)";
  const kodeLama = S.sinkron?.kode !== srv.kode && !adaKemajuan(S) ? S.sinkron?.kode : null;
  const pakai = gabung => {
    const lokal = { riwayat: S.riwayat || {}, suara: S.suara !== false };
    S = gabung && S.profil ? gabungKemajuan(S, d) : Object.assign(bawaan(), d);
    Object.assign(S, lokal, { sinkron: { kode: srv.kode, terakhir: Date.now(), tertunda: gabung } }); delete S.sinkronMati; simpanData(false);
    if (kodeLama) rpcPts("pts_hapus", { p_kode: kodeLama }).catch(() => {});   // kode kosong milik perangkat ini tidak dipakai lagi
    tampilPesan(`☁️ Tersambung dengan kemajuan ${namaSrv}`, 3500);
    if (gabung) sinkronkan();
    const dariOrtu = layarKini === "ortu";
    pilihPeran(() => { if (S.peran === "ortu") { tampil("beranda"); izinOrtu = dariOrtu; tabOrtu = "dasbor"; tampil("ortu"); } else tampil("beranda"); });
  };
  if (!adaKemajuan(S)) return pakai(false);
  if (S.profil.nama.trim().toLowerCase() === namaSrv.trim().toLowerCase()) return pakai(true);
  dialog(`<div style="font-size:48px">⚠️</div><h2>Nama berbeda</h2><p class="ket">Kode Anak ini berisi kemajuan <b>${esc(namaSrv)}</b>, sedangkan perangkat ini berisi kemajuan <b>${esc(S.profil.nama)}</b>. Bila diteruskan, kemajuan di perangkat ini <b>diganti</b> dengan kemajuan ${esc(namaSrv)}. Unduh cadangan dulu bila perlu.</p>`,
    [[`Ganti dengan ${esc(namaSrv)}`, "tbl-merah", () => pakai(false)], ["Batal", "tbl-putih", null]]);
}

/* ---------- Peran perangkat & syarat latihan ---------- */
function pilihPeran(lanjut) {
  dialog(`<div style="font-size:48px">📱</div><h2>Perangkat ini dipakai oleh siapa?</h2><p class="ket"><b>HP anak</b> dipakai untuk latihan dan harus tersambung internet. <b>HP orang tua</b> hanya untuk memantau perkembangan; latihan tidak bisa dikerjakan di sana.</p>`,
    [["👦 HP anak — untuk latihan", "tbl-utama", () => { S.peran = "anak"; simpanData(false); lanjut(); }],
     ["👨‍👩‍👧 HP orang tua — hanya memantau", "tbl-biru", () => { S.peran = "ortu"; simpanData(false); lanjut(); }]]);
}
const jeda = ms => new Promise(r => setTimeout(r, ms));
/* Latihan hanya di HP anak, dan kemajuan harus berhasil tersimpan ke database sebelum mulai.
   ulangi = fungsi untuk tombol "Coba lagi". */
async function bolehLatihan(ulangi) {
  if (S.peran === "ortu") {
    bunyi.salah();
    dialog(`<div style="font-size:48px">👀</div><h2>HP orang tua</h2><p class="ket">Perangkat ini disetel sebagai <b>HP orang tua</b> untuk memantau saja. Latihan dikerjakan di HP anak.</p><p class="ket">Ingin mencoba soal? Pakai <b>Orang Tua → Materi &amp; Level Soal → Coba</b> (tidak dihitung sebagai kemajuan anak).</p>`, [["Mengerti", "tbl-utama", null]]);
    return false;
  }
  if (S.sinkronMati) {
    bunyi.salah();
    dialog(`<div style="font-size:48px">☁️</div><h2>Penyimpanan online mati</h2><p class="ket">Latihan memerlukan penyimpanan online supaya kemajuan bisa dipantau orang tua. Minta orang tua menyalakannya di <b>Orang Tua → Pengaturan → Kode Anak</b>.</p>`, [["Mengerti", "tbl-utama", null]]);
    return false;
  }
  tampilPesan("☁️ Menyimpan kemajuan…", 15000);
  for (let i = 0; sedangSinkron && i < 150; i++) await jeda(100);
  const ok = await sinkronkan();
  document.querySelectorAll(".pesan").forEach(x => x.remove());
  if (ok) return true;
  bunyi.salah();
  dialog(`<div style="font-size:48px">📶</div><h2>Belum tersambung internet</h2><p class="ket">Latihan memerlukan internet supaya kemajuan langsung tersimpan dan bisa dipantau orang tua. Nyalakan data seluler atau Wi-Fi, lalu coba lagi.</p>${S.sinkron?.galat ? `<p class="ket" style="font-size:13px">(${esc(S.sinkron.galat)})</p>` : ""}`,
    [["Coba lagi", "tbl-utama", ulangi], ["Tutup", "tbl-putih", null]]);
  return false;
}
