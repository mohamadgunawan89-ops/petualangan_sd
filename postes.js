/* Pos Tes — Petualangan TKA SD
   ---------------------------------------------------------------
   Setiap pos Matematika / jurus Bahasa Indonesia diakhiri Pos Tes yang
   menguji semua pos sebelumnya (Pos Tes 2 = Pos 1 + Pos 2, dst.).
   Format mengikuti TKA SD/MI: 30 soal, 75 menit per mata pelajaran,
   soal setara TKA (level 7–9), jawaban baru diperiksa setelah dikumpulkan.
   Tes yang sedang berjalan disimpan di perangkat (KUNCI_TES) supaya bisa
   dilanjutkan bila aplikasi tertutup; waktunya tetap berjalan seperti ujian.
   Hasil disimpan di S.posTes[idTes] = [{ t, nilai, b, n, dt, pos: {idPos: [benar, jumlah]} }]. */
"use strict";

const TES_SOAL = 30, TES_MENIT = 75, TES_TUNTAS = 70, TES_RIWAYAT = 30, KUNCI_TES = "ptka_sd_tes";
/* Bobot materi per pos (dibagi ulang sesuai pos yang diuji) */
const BOBOT_TES = { bil: 12, alj: 5, ukr: 8, dat: 5, rsi: 4, tem: 9, pah: 11, nal: 10,
  "e-aku": 5, "e-angka": 6, "e-rumah": 4, "e-giat": 6, "e-tata": 3, "e-baca": 6, "e-teks": 6 };   // Bahasa Inggris (11 Okt 2026)
/* Sebaran tingkat: 8 soal sulit, 16 setara TKA, 6 di atas TKA */
const LEVEL_TES = [[7, 8], [8, 16], [9, 6]];
/* Pos dengan tes: false (Pos 5 Rasio & Skala, 26 Des 2026) tidak punya Pos Tes dan tidak ikut diuji Pos Tes lain */
const POS_TES = PULAU.flatMap(pl => { const ps = POS.filter(p => p.pulau === pl.id && p.tes !== false);
  return ps.map((p, i) => ({ id: `${pl.id}-${p.no}`, pulau: pl.id, no: p.no, pos: ps.slice(0, i + 1).map(x => x.id) })); });
/* Pos TKA (12 Okt 2026): pos terakhir Pulau Matematika & Bahasa Indonesia (mapel TKA SD/MI), 10 paket simulasi.
   Mengacu kerangka asesmen TKA SD/MI (Perkaban BSKAP No. 047/H/AN/2025): 30 soal, 75 menit per mapel; bentuk pilihan
   ganda, PG kompleks, dan PG kompleks kategori (benar–salah); tanpa isian. Matematika: Bilangan (termasuk pola &
   perbandingan), Geometri & Pengukuran, Data & Peluang. Bahasa Indonesia: membaca teks informasi & fiksi — menemukan
   informasi tersurat, memahami (inferensial), menalar/mengevaluasi. Soal tiap paket TETAP (benih acak dari id paket)
   sehingga nilai paket yang sama bisa dibandingkan. Selalu terbuka (latihan menuju hari H). */
const PAKET_TKA = 10;
/* Pos yang diuji paket Simulasi TKA = pos di kisi-kisi (bukan semua pos pulau), supaya soal paket yang tetap tidak berubah bila ada pos baru */
const posTKA = pl => KISI_TKA[pl].flatMap(x => x[2]);
const LEVEL_TKA = [[6, 6], [7, 8], [8, 12], [9, 4]];          // 6 mudah, 8 sedang, 12 setara TKA, 4 sulit (HOTS)
const BENTUK_TKA = { pg: 20, pgk: 5, bs: 5 };                 // sasaran bentuk soal per paket
const KISI_TKA = {
  mtk: [["Bilangan", "operasi hitung, pecahan–desimal–persen, KPK & FPB, pola, perbandingan, uang", ["bil", "alj"]],
    ["Geometri & Pengukuran", "satuan, keliling & luas, bangun gabungan, volume, sudut, sifat bangun, koordinat", ["ukr"]],
    ["Data & Peluang", "tabel & diagram, rata-rata–modus–median, peluang sederhana", ["dat"]]],
  bin: [["Menemukan informasi", "informasi tersurat dari teks informasi & fiksi", ["tem"]],
    ["Memahami isi", "makna kata, ide pokok, tokoh & latar, inferensial", ["pah"]],
    ["Menalar & mengevaluasi", "simpulan, amanat, fakta & opini, tujuan penulis", ["nal"]]],
};
POS_TES.push(...Object.keys(KISI_TKA).flatMap(pl => Array.from({ length: PAKET_TKA }, (_, k) =>
  ({ id: `${pl}-tka-${k + 1}`, pulau: pl, no: k + 1, paket: k + 1, tka: true, pos: posTKA(pl) }))));
/* Pos Tes Penguatan (23 Des 2026): tes tambahan 15 soal dari materi yang masih sulit, dijadwalkan orang tua lewat
   Rencana → Kalender belajar. Di luar program Pos Tes biasa: tidak mengurangi tugas harian, tidak memicu Sesi tambahan
   atau tes ulang, tanpa piala. S.tesKhusus[tgl] = { pl, t } (hapus: 1 = dibatalkan; ikut sinkron, digabung per tanggal);
   hasil di S.posTes["khusus-<tgl>"] seperti tes lain, ditambah pl & misi: { idMisi: [benar, jumlah] }.
   Soal dipilih saat anak mulai (fokusKhusus di kesulitan.js), sehingga mengikuti kesulitan terbaru. */
const KHUSUS_SOAL = 15, KHUSUS_MENIT = 40, AWALAN_KHUSUS = "khusus-";
const tesKhususPada = tgl => { const x = (S.tesKhusus || {})[tgl]; return x && !x.hapus && PULAU.some(p => p.id === x.pl) ? x : null; };
function tesKhusus(id) {
  if (!String(id || "").startsWith(AWALAN_KHUSUS)) return null;
  const tgl = id.slice(AWALAN_KHUSUS.length), x = tesKhususPada(tgl), rw = riwayatTes(id), pl = x ? x.pl : rw.length ? rw[rw.length - 1].pl : null;
  if (!PULAU.some(p => p.id === pl)) return null;
  return { id, khusus: true, tgl, pulau: pl, no: 0, pos: POS.filter(p => p.pulau === pl).map(p => p.id) };
}
/* Simulasi TKA Harian (25 Des 2026): strategi rencana "Utamakan TKA". Sesudah materi Matematika & Bahasa Indonesia
   habis, setiap hari belajar sampai TKA diisi simulasi bergantian kedua mapel: 10 paket resmi lebih dulu, lalu simulasi
   harian ini, yaitu 30 soal BARU menurut kisi-kisi TKA (benih acak dari id, sehingga sama di semua perangkat).
   Id "latsim-<mapel>-<tgl>". Tanpa piala dan tanpa Sesi tambahan; hasilnya tetap tercatat seperti tes lain. */
const AWALAN_LATSIM = "latsim-";
function tesLatihan(id) {
  const m = /^latsim-(mtk|bin)-(\d{4}-\d{2}-\d{2})$/.exec(id || ""); if (!m) return null;
  return { id, tka: true, latihan: true, pulau: m[1], tgl: m[2], no: 0, paket: "Harian", pos: posTKA(m[1]) };
}
const cariTes = id => POS_TES.find(t => t.id === id) || tesKhusus(id) || tesLatihan(id);
const menitTes = t => (t && t.khusus ? KHUSUS_MENIT : TES_MENIT), soalTes = t => (t && t.khusus ? KHUSUS_SOAL : TES_SOAL);
const tesUntukPos = p => POS_TES.find(t => !t.tka && t.pulau === p.pulau && t.no === p.no);
const judulTes = t => (t.khusus ? "Pos Tes Penguatan" : t.latihan ? "Simulasi TKA Harian" : t.tka ? `Simulasi TKA ${t.paket}` : `Pos Tes ${t.no}`);
const namaPosTes = pid => { const p = POS.find(x => x.id === pid); return p.pulau !== "bin" ? `Pos ${p.no} · ${p.judul}` : p.judul; };
const cakupanTes = t => (t.khusus ? `${KHUSUS_SOAL} soal · materi yang masih sulit` : t.latihan ? "Soal baru · kisi-kisi TKA" : t.tka ? `Paket ${t.paket} · kisi-kisi TKA` : t.pos.length === 1 ? namaPosTes(t.pos[0]) : t.pulau !== "bin" ? `Pos 1–${t.no}` : t.pos.map(id => POS.find(p => p.id === id).judul.replace("Jurus ", "")).join(", "));
/* Membatalkan hasil tes yang tidak sengaja terkirim (24 Des 2026): S.tesBatal["<idTes>|<t mulai>"] = waktu batal (ikut sinkron,
   digabung). Hasilnya dibuang dari S.posTes, dan soal salahnya dari S.salah (catatan tes: t = mulai + nomor soal),
   di semua perangkat, sehingga nilai terbaik, jadwal tes, Sesi tambahan, dan Dasbor tidak lagi memakainya. Koin & piala tetap. */
const tesDibatal = (id, t) => !!(S.tesBatal && S.tesBatal[id + "|" + t]);
function bersihkanBatal(x) {
  const b = x.tesBatal || {}, mulai = Object.keys(b).map(k => +k.slice(k.lastIndexOf("|") + 1)).filter(Boolean);
  if (!mulai.length) return x;
  for (const tid in x.posTes || {}) x.posTes[tid] = x.posTes[tid].filter(r => !b[tid + "|" + r.t]);
  x.salah = (x.salah || []).filter(e => !(e.sb === "tes" && mulai.some(m => e.t >= m && e.t < m + TES_SOAL)));
  return x;
}
function batalkanTes(tid, t) { S.tesBatal = { ...(S.tesBatal || {}), [tid + "|" + t]: Date.now() }; bersihkanBatal(S); simpanData(); kirimSekarang(); }
const riwayatTes = id => ((S.posTes && S.posTes[id]) || []).filter(r => !tesDibatal(id, r.t));
const terbaikTes = id => riwayatTes(id).reduce((a, x) => Math.max(a, x.nilai), -1);
const tesTerbuka = t => (t.khusus || t.latihan ? t.tgl <= hariIni() : t.tka || t.pos.every(posSelesai));
const paketTKA = pulau => POS_TES.filter(t => t.tka && t.pulau === pulau);
const predikatTes = n => (n >= 85 ? "Istimewa 🌟" : n >= TES_TUNTAS ? "Baik 👍" : n >= 55 ? "Cukup 🙂" : "Perlu belajar lagi 💪");
const jamTes = dtk => { dtk = Math.max(0, Math.ceil(dtk)); return `${String(Math.floor(dtk / 60)).padStart(2, "0")}:${String(dtk % 60).padStart(2, "0")}`; };

/* ---------- Menyusun soal ---------- */
function bagiSoalTes(t) {
  const total = t.pos.reduce((s, id) => s + BOBOT_TES[id], 0);
  const jatah = t.pos.map(id => { const x = TES_SOAL * BOBOT_TES[id] / total; return { id, n: Math.floor(x), sisa: x % 1 }; });
  let kurang = TES_SOAL - jatah.reduce((s, x) => s + x.n, 0);
  jatah.slice().sort((a, b) => b.sisa - a.sisa).forEach(x => { if (kurang > 0) { x.n++; kurang--; } });
  return jatah;
}
/* Benih acak tetap (mulberry32): Math.random diganti sementara selama paket TKA disusun */
function denganBenih(benih, f) {
  const asli = Math.random; let a = benih >>> 0;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = asli; }
}
const benihTeks = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function susunPaketTKA(t) {
  return denganBenih(benihTeks("paket-tka|" + t.id), () => {
    const level = kocok(LEVEL_TKA.flatMap(([L, n]) => Array(n).fill(L))), butuh = { ...BENTUK_TKA }, ada = new Set(), hasil = [];
    let k = 0;
    for (const { id: pid, n } of bagiSoalTes(t)) {
      const ms = kocok(MISI.filter(m => m.pos === pid)), bag = [];
      for (let i = 0; i < n; i++) {
        const m = ms[i % ms.length], L = level[k++]; let dipilih = null, cadangan = null;
        for (let c = 0; c < 40 && !dipilih; c++) {
          const s = buatSoal(m.id, L, null);
          if (s.bentuk === "isian" || ada.has(s.kunciUnik)) continue;   // TKA tanpa isian
          if (butuh[s.bentuk] > 0) dipilih = s; else cadangan ||= s;
        }
        const s = dipilih || cadangan || buatSoal(m.id, L, null);
        butuh[s.bentuk] = (butuh[s.bentuk] || 0) - 1; ada.add(s.kunciUnik); s.pos = pid; bag.push(s);
      }
      bag.sort((a, b) => a.level - b.level); hasil.push(...bag);
    }
    return hasil;
  });
}
/* Pos Tes Penguatan: 15 soal dibagi ke misi yang paling sulit (bobot 2 untuk misi/level yang tersangkut);
   tiap misi memakai level kesulitannya, setiap soal ketiga satu level di bawahnya supaya anak membangun kepercayaan diri */
function susunSoalKhusus(t, coba) {
  const fokus = fokusKhusus(t.pulau), urut = fokus.flatMap(f => Array(f.w).fill(f)), ada = new Set(), ke = new Map(), hasil = [];
  for (let i = 0; i < KHUSUS_SOAL; i++) {
    const f = urut[i % urut.length], k = ke.get(f) || 0, L = k % 3 === 2 ? Math.max(1, f.L - 1) : f.L; let s;
    ke.set(f, k + 1);
    for (let c = 0; c < 12; c++) { s = coba ? buatSoal(f.m, L, null) : ambilSoal(f.m, L); if (!ada.has(s.kunciUnik)) break; }
    ada.add(s.kunciUnik); s.pos = cariMisi(f.m).pos; hasil.push(s);
  }
  const no = new Map(fokus.map((f, i) => [f.m, i]));
  return hasil.sort((a, b) => no.get(a.misi) - no.get(b.misi) || a.level - b.level);
}
function susunSoalTes(t, coba) {
  if (t.khusus) return susunSoalKhusus(t, coba);
  if (t.tka) return susunPaketTKA(t);
  const level = kocok(LEVEL_TES.flatMap(([L, n]) => Array(n).fill(L))), ada = new Set(), hasil = [];
  let k = 0;
  for (const { id: pid, n } of bagiSoalTes(t)) {
    const ms = kocok(MISI.filter(m => m.pos === pid)), bag = [];
    for (let i = 0; i < n; i++) {
      const m = ms[i % ms.length], L = level[k++]; let s;
      for (let c = 0; c < 12; c++) { s = coba ? buatSoal(m.id, L, null) : ambilSoal(m.id, L); if (!ada.has(s.kunciUnik)) break; }
      ada.add(s.kunciUnik); s.pos = pid; bag.push(s);
    }
    bag.sort((a, b) => a.level - b.level); hasil.push(...bag);
  }
  return hasil;
}
const jawabKosong = s => (s.bentuk === "isian" ? "" : s.bentuk === "pg" ? null : s.bentuk === "pgk" ? s.opsi.map(() => false) : s.pernyataan.map(() => null));
const terisi = (s, j) => (s.bentuk === "isian" ? !!j && j.trim() !== "" && !/[,/ ]$/.test(j) : s.bentuk === "pg" ? j !== null && j !== undefined : s.bentuk === "pgk" ? j.some(Boolean) : j.every(x => x !== null));

/* ---------- Tes yang sedang berjalan ---------- */
let T = null, jamTesId = null;
function bacaTesJalan() { try { const x = JSON.parse(localStorage.getItem(KUNCI_TES)); return x && x.tid && Array.isArray(x.soal) ? x : null; } catch (e) { return null; } }
function simpanTesJalan() { if (!T || T.coba) return; try { localStorage.setItem(KUNCI_TES, JSON.stringify(T)); } catch (e) { /* tes tetap berjalan di memori */ } }
function hapusTesJalan() { try { localStorage.removeItem(KUNCI_TES); } catch (e) { /* kosong */ } }
const sisaDetikTes = x => (x.akhir - Date.now()) / 1000;

async function mulaiTes(tid, coba = false) {
  const t = cariTes(tid); if (!t) return;
  if (!coba) {
    const jalan = bacaTesJalan();
    if (jalan) { if (jalan.tid === tid) return lanjutkanTes(jalan); tampilPesan(`Selesaikan dulu ${judulTes(cariTes(jalan.tid))} yang sedang berjalan.`); return; }
    if (!tesTerbuka(t)) { bunyi.salah(); tampilPesan(t.khusus ? `📅 Pos Tes Penguatan ini untuk ${tglIndo(t.tgl)}` : "🔒 Selesaikan semua misi di pos yang diuji dulu, ya!"); return; }
    if (!(await bolehLatihan(() => mulaiTes(tid)))) return;
  }
  const soal = susunSoalTes(t, coba), mulai = Date.now();
  T = { tid, coba, soal, jawab: soal.map(jawabKosong), ragu: soal.map(() => false), i: 0, mulai, akhir: mulai + menitTes(t) * 60000 };
  if (!coba) { simpanData(); simpanTesJalan(); }
  tampilPesan(`⏱️ Waktu ${menitTes(t)} menit dimulai. Semangat!`);
  jalankanJamTes(); lTes();
}
function lanjutkanTes(x) {
  if (sisaDetikTes(x) <= 0) { T = x; return kumpulkanTes(true); }
  T = x; jalankanJamTes(); lTes();
}
function jalankanJamTes() {
  clearInterval(jamTesId);
  jamTesId = setInterval(() => {
    if (!T) return clearInterval(jamTesId);
    const sisa = sisaDetikTes(T), el = document.getElementById("jam-tes");
    if (el) { el.textContent = "⏱️ " + jamTes(sisa); el.classList.toggle("hampir", sisa <= 300); }
    if (sisa <= 0) { document.querySelectorAll(".lapis").forEach(x => x.remove()); kumpulkanTes(true); }
  }, 1000);
}

/* ---------- Layar mengerjakan ---------- */
function lTes() {
  kepala.hidden = true; pasangNav(null); layarKini = "tes"; window.scrollTo(0, 0);
  const t = cariTes(T.tid), s = T.soal[T.i], akhir = T.i === T.soal.length - 1;
  layar.innerHTML = `<div class="main-atas"><button class="tutup" id="t-keluar" aria-label="Keluar">✕</button><div class="info"><b>📝 ${judulTes(t)} · ${cariPulau(t.pulau).judul}</b>
      <span class="ket">${T.coba ? "🧪 Uji coba · " : ""}${cakupanTes(t)}</span></div><span class="chip jam-tes" id="jam-tes" role="timer" aria-label="Sisa waktu">⏱️ ${jamTes(sisaDetikTes(T))}</span></div>
    <div class="nomor-tes" id="nomor-tes" aria-label="Nomor soal">${T.soal.map((x, k) => `<button type="button" data-no="${k}" aria-label="Soal ${k + 1}">${k + 1}</button>`).join("")}</div>
    <p class="ket keterangan-nomor"><i class="isi"></i>sudah dijawab <i class="ragu"></i>ragu-ragu <i></i>belum</p>
    <div class="kartu kartu-soal" id="kartu-soal"><div class="nomor">SOAL ${T.i + 1} DARI ${T.soal.length}</div>${s.bacaan ? `<div class="bacaan">${s.bacaan}</div>` : ""}${tombolSuara(s)}<div class="teks-soal">${s.teks}</div>${s.gambar ? `<div class="wadah-gambar">${s.gambar}</div>` : ""}
      <div id="area-jawab">${areaJawab(s)}</div>
      <div class="aksi-tes"><button class="tbl tbl-putih" id="t-mundur" ${T.i ? "" : "disabled"} aria-label="Soal sebelumnya">◀</button>
        <button class="tbl ${T.ragu[T.i] ? "tbl-utama" : "tbl-putih"}" id="t-ragu" aria-pressed="${T.ragu[T.i]}" aria-label="Tandai ragu-ragu">🤔 Ragu</button>
        <button class="tbl ${akhir ? "tbl-hijau" : "tbl-biru"}" id="t-maju">${akhir ? "Selesai ✔" : "Berikutnya ▶"}</button></div></div>
    <button class="tbl tbl-putih tbl-lebar" id="t-kumpul">📤 Kumpulkan jawaban</button>`;
  tandaiNomorTes(); pasangJawabTes(s);
  layar.querySelector("#nomor-tes").addEventListener("click", e => { const b = e.target.closest("[data-no]"); if (b) keNomorTes(+b.dataset.no); });
  layar.querySelector("#t-mundur").addEventListener("click", () => keNomorTes(T.i - 1));
  layar.querySelector("#t-maju").addEventListener("click", () => (akhir ? konfirmasiKumpul() : keNomorTes(T.i + 1)));
  layar.querySelector("#t-ragu").addEventListener("click", e => { bunyi.klik(); T.ragu[T.i] = !T.ragu[T.i]; e.currentTarget.className = "tbl " + (T.ragu[T.i] ? "tbl-utama" : "tbl-putih"); e.currentTarget.setAttribute("aria-pressed", T.ragu[T.i]); tandaiNomorTes(); simpanTesJalan(); });
  layar.querySelector("#t-kumpul").addEventListener("click", konfirmasiKumpul);
  layar.querySelector("#t-keluar").addEventListener("click", keluarTes);
}
function keNomorTes(k) { if (k < 0 || k >= T.soal.length || k === T.i) return; bunyi.klik(); T.i = k; simpanTesJalan(); lTes(); }
function tandaiNomorTes() {
  document.querySelectorAll("#nomor-tes [data-no]").forEach(b => { const k = +b.dataset.no;
    b.className = (k === T.i ? "kini " : "") + (T.ragu[k] ? "ragu" : terisi(T.soal[k], T.jawab[k]) ? "isi" : ""); });
}
/* Jawaban disimpan di T.jawab (bukan M) dan tampilan dipulihkan saat kembali ke nomor itu */
function pasangJawabTes(s) {
  const area = document.getElementById("area-jawab"), k = T.i, ubah = () => { tandaiNomorTes(); simpanTesJalan(); };
  if (s.bentuk === "isian") {
    const tulis = () => { document.getElementById("isi-jawab").textContent = T.jawab[k].replace(/ /g, " "); };
    tulis();
    area.querySelector("#papan").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) { ketikTes(b.dataset.k); tulis(); ubah(); } });
    return;
  }
  if (s.bentuk === "pg") {
    area.querySelectorAll(".opsi").forEach((b, i) => b.setAttribute("aria-checked", T.jawab[k] === i));
    area.addEventListener("click", e => { const b = e.target.closest(".opsi"); if (!b) return; bunyi.klik(); T.jawab[k] = +b.dataset.i; area.querySelectorAll(".opsi").forEach(x => x.setAttribute("aria-checked", x === b)); ubah(); });
  }
  if (s.bentuk === "pgk") {
    area.querySelectorAll(".opsi").forEach((b, i) => b.setAttribute("aria-checked", !!T.jawab[k][i]));
    area.addEventListener("click", e => { const b = e.target.closest(".opsi"); if (!b) return; bunyi.klik(); const i = +b.dataset.i; T.jawab[k][i] = !T.jawab[k][i]; b.setAttribute("aria-checked", T.jawab[k][i]); ubah(); });
  }
  if (s.bentuk === "bs") {
    area.querySelectorAll(".bs-tombol").forEach((g, i) => { const v = T.jawab[k][i]; if (v !== null) g.querySelector(v ? ".b" : ".s").setAttribute("aria-pressed", "true"); });
    area.addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; bunyi.klik(); const g = b.parentElement; T.jawab[k][+g.dataset.i] = b.dataset.v === "1"; g.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); ubah(); });
  }
}
function ketikTes(t) {
  const s = T.soal[T.i]; let j = T.jawab[T.i];
  if (t === "⌫") j = j.slice(0, -1);
  else if (t === "␣") { if (s.pecahan && /\d$/.test(j) && !j.includes(" ")) j += " "; }
  else if (t === "/") { if (s.pecahan && /\d$/.test(j) && !j.includes("/") && !j.includes(",")) j += "/"; }
  else if (t === ",") { if (/\d$/.test(j) && !/[,/ ]/.test(j)) j += ","; }
  else if (/^\d$/.test(t) && j.replace(/\D/g, "").length < 10) j += t;
  T.jawab[T.i] = j; bunyi.klik();
}
document.addEventListener("keydown", e => {
  if (layarKini !== "tes" || !T || document.querySelector(".lapis")) return;
  const s = T.soal[T.i];
  if (e.key === "ArrowRight" && s.bentuk !== "isian") return keNomorTes(T.i + 1);
  if (e.key === "ArrowLeft" && s.bentuk !== "isian") return keNomorTes(T.i - 1);
  if (s.bentuk === "isian") { const k = e.key === "Backspace" ? "⌫" : e.key === " " ? "␣" : e.key === "." ? "," : e.key;
    if (/^[\d,/⌫␣]$/.test(k)) { e.preventDefault(); ketikTes(k); document.getElementById("isi-jawab").textContent = T.jawab[T.i].replace(/ /g, " "); tandaiNomorTes(); simpanTesJalan(); } }
  else if (s.bentuk === "pg") { const i = "abcde".indexOf(e.key.toLowerCase()); if (i >= 0 && i < s.opsi.length) document.querySelectorAll("#area-jawab .opsi")[i]?.click(); }
});
function konfirmasiKumpul() {
  bunyi.klik();
  const kosong = T.soal.filter((s, k) => !terisi(s, T.jawab[k])).length, ragu = T.ragu.filter(Boolean).length;
  /* Lebih dari separuh soal kosong: kemungkinan salah pencet → harus mengetik KUMPUL, dan "Periksa lagi" jadi tombol pertama (24 Des 2026) */
  if (kosong > T.soal.length / 2) {
    let teks = "";
    const l = dialog(`<div style="font-size:48px">⚠️</div><h2>Masih banyak yang kosong!</h2><p class="ket"><b>${kosong} dari ${T.soal.length} soal belum dijawab</b>. Sisa waktu <b>${jamTes(sisaDetikTes(T))}</b>. Kalau tadi tidak sengaja menekan tombol, pilih <b>Periksa lagi</b>.</p>
      <p class="ket">Benar-benar ingin mengumpulkan sekarang? Ketik <b>KUMPUL</b> di bawah ini:</p><input class="isian-teks" id="ketik-kumpul" autocomplete="off" autocapitalize="characters" aria-label="Ketik KUMPUL">`,
      [["Periksa lagi", "tbl-hijau", null], ["Kumpulkan", "tbl-putih", () => { if (teks.toUpperCase() === "KUMPUL") return kumpulkanTes(false); bunyi.salah(); tampilPesan("Belum dikumpulkan. Ketik KUMPUL bila ingin mengumpulkan."); }]]);
    l.querySelector("#ketik-kumpul").addEventListener("input", e => (teks = e.target.value.trim()));
    return;
  }
  dialog(`<div style="font-size:48px">📤</div><h2>Kumpulkan jawaban?</h2><p class="ket">${kosong ? `Masih ada <b>${kosong} soal belum dijawab</b>. ` : "Semua soal sudah dijawab. "}${ragu ? `Ada <b>${ragu} soal ragu-ragu</b>. ` : ""}Sisa waktu <b>${jamTes(sisaDetikTes(T))}</b>.</p><p class="ket">Setelah dikumpulkan, jawaban tidak bisa diubah.</p>`,
    [["Ya, kumpulkan", "tbl-hijau", () => kumpulkanTes(false)], ["Periksa lagi", "tbl-putih", null]]);
}
function keluarTes() {
  if (T.coba) return dialog(`<div style="font-size:48px">🧪</div><h2>Hentikan uji coba?</h2>`, [["Lanjut mengerjakan", "tbl-hijau", null], ["Keluar", "tbl-putih", () => { clearInterval(jamTesId); T = null; kembaliKeMateri(null); }]]);
  const t = cariTes(T.tid);
  dialog(`<div style="font-size:48px">⏱️</div><h2>Keluar sebentar?</h2><p class="ket">Jawabanmu tersimpan, tetapi <b>waktu tetap berjalan</b> (sisa ${jamTes(sisaDetikTes(T))}). Lanjutkan dari ${t.khusus ? "Target hari ini di 📅 Rencana" : `kartu ${judulTes(t)} di Pulau ${cariPulau(t.pulau).judul}`} sebelum waktu habis.</p>`,
    [["Lanjut mengerjakan", "tbl-hijau", null], ["Keluar sementara", "tbl-putih", () => { simpanTesJalan(); clearInterval(jamTesId); T = null; t.khusus ? tampil("rencana") : tampil("pulau", t.pulau); }]]);
}

/* ---------- Menilai ---------- */
function kumpulkanTes(waktuHabis) {
  clearInterval(jamTesId);
  const x = T, t = cariTes(x.tid);
  const hasil = x.soal.map((s, k) => (terisi(s, x.jawab[k]) ? (periksa(s, x.jawab[k]).benar ? "benar" : "salah") : "kosong"));
  const b = hasil.filter(h => h === "benar").length, n = x.soal.length, nilai = Math.round(b / n * 100);
  const pos = {}; x.soal.forEach((s, k) => { const p = (pos[s.pos] ||= [0, 0]); p[1]++; if (hasil[k] === "benar") p[0]++; });
  const dt = Math.round(Math.min(menitTes(t) * 60, (Math.min(Date.now(), x.akhir) - x.mulai) / 1000));
  const rek = { t: x.mulai, nilai, b, n, dt, pos };
  if (t.khusus) { rek.pl = t.pulau; rek.misi = {}; x.soal.forEach((s, k) => { const a = (rek.misi[s.misi] ||= [0, 0]); a[1]++; if (hasil[k] === "benar") a[0]++; }); }
  let koin = 0, antrean = [];
  if (!x.coba) {
    const terbaikLama = terbaikTes(x.tid);
    (S.posTes ||= {})[x.tid] = [...riwayatTes(x.tid), { ...rek }].slice(-TES_RIWAYAT);
    catatSalahTes(x.soal, x.jawab, hasil, x.mulai);
    koin = b * 5;
    if (!t.khusus && !t.latihan && nilai >= TES_TUNTAS && !S.piala["tes-" + x.tid]) { S.piala["tes-" + x.tid] = hariIni(); koin += 100;
      antrean.push(["perak", "📝", `Piala ${judulTes(t)}!`, `Nilaimu <b>${nilai}</b> di ${judulTes(t)} ${cariPulau(t.pulau).judul}. Kamu siap menghadapi soal TKA!`]); }
    if (t.tka && !S.piala["tka-" + t.pulau] && paketTKA(t.pulau).every(p => terbaikTes(p.id) >= TES_TUNTAS)) { S.piala["tka-" + t.pulau] = hariIni(); koin += 300;
      antrean.push(["emas", "🎯", `Juara Simulasi TKA ${cariPulau(t.pulau).judul}!`, `Kesepuluh paket simulasi TKA ${cariPulau(t.pulau).judul} tuntas dengan nilai ${TES_TUNTAS} ke atas. Kamu benar-benar siap menghadapi TKA!`]); }
    rek.rekor = terbaikLama >= 0 && nilai > terbaikLama;
    S.koin += koin; catatApi(); simpanData(); hapusTesJalan();
  }
  T = null; kirimSekarang(); ULAS = { tid: x.tid, coba: x.coba, soal: x.soal, jawab: x.jawab, hasil, saring: false, ringkas: [rek, koin, waktuHabis] };
  lHasilTes(rek, koin, waktuHabis);
  if (antrean.length) setTimeout(() => tunjukPiala(antrean), 1300);
}
let ULAS = null;
function lHasilTes(rek, koin, waktuHabis, ulang = false) {
  const t = cariTes(ULAS.tid), kosong = ULAS.hasil.filter(h => h === "kosong").length;
  kepala.hidden = true; pasangNav(null); layarKini = "hasil"; window.scrollTo(0, 0);
  const baris = Object.entries(t.khusus && rek.misi ? rek.misi : rek.pos).map(([id, [b, n]]) => { const p = Math.round(b / n * 100), m = t.khusus && rek.misi && cariMisi(id);
    return `<tr><td>${m ? `${m.ikon} ${m.judul}` : namaPosTes(id)}</td><td class="angka">${b}/${n}</td><td class="batang-sel"><div class="batang"><i style="width:${p}%"></i></div></td><td class="angka">${p}%</td></tr>`; }).join("");
  const lemah = Object.entries(rek.pos).filter(([, [b, n]]) => b / n < 0.6).map(([pid]) => namaPosTes(pid));
  layar.innerHTML = `<div class="kartu hasil">${waktuHabis ? '<p class="ket" style="margin:0 0 6px">⏰ <b>Waktu habis</b> — jawaban dikumpulkan otomatis.</p>' : ""}
      <div style="font-size:56px">${rek.nilai >= TES_TUNTAS ? "🎉" : "📝"}</div><h1>${judulTes(t)} selesai!</h1><p class="ket">${ULAS.coba ? "🧪 Uji coba · " : ""}${cariPulau(t.pulau).judul} · ${cakupanTes(t)}</p>
      <div class="nilai-tes ${rek.nilai >= TES_TUNTAS ? "tuntas" : ""}"><b>${rek.nilai}</b><span>${predikatTes(rek.nilai)}</span></div>
      ${rek.rekor ? '<p class="ket">🏅 <b>Rekor baru!</b> Nilai terbaikmu naik.</p>' : ""}
      <div class="ringkas"><div><b>${rek.b}/${rek.n}</b>benar</div><div><b>${rek.n - rek.b - kosong}</b>salah</div><div><b>${kosong}</b>kosong</div><div><b>${lamaTeks(rek.dt, "0 dtk")}</b>dari ${menitTes(t)} mnt</div>${ULAS.coba ? "" : `<div><b>+${koin}</b>koin 💰</div>`}</div>
      <div style="overflow-x:auto"><table class="tabel-laporan tabel-tes"><thead><tr><th>Materi</th><th>Benar</th><th></th><th>%</th></tr></thead><tbody>${baris}</tbody></table></div>
      <p class="ket">${t.khusus ? (rek.nilai >= TES_TUNTAS ? "Hebat! Materi yang dulu sulit kini makin kuat." : "Tidak apa-apa, tes ini untuk berlatih. Baca pembahasannya pelan-pelan, ya.") + " Pos Tes Penguatan tidak mengubah jadwal dan tugas harianmu."
        : rek.nilai >= TES_TUNTAS ? "Hebat! Pertahankan dengan sering berlatih." : `Raih nilai <b>${TES_TUNTAS}</b> untuk mendapat Piala ${judulTes(t)}.`}${!t.khusus && lemah.length ? ` Ulangi misi di <b>${lemah.join(", ")}</b> supaya makin kuat.` : ""}</p>
      ${ULAS.coba || t.khusus || t.latihan || rek.nilai >= BATAS_TES || terbaikTes(t.id) >= BATAS_TES ? "" : (() => { const r = buatRencana(), u = r.status === "ok" && r.hari.find(h => h.jenis === "sim" && h.tugas.some(x => x.tid === t.id));
        return `<p class="ket kotak-remedi">🔧 Nilaimu belum <b>${BATAS_TES}</b>. Mulai besok ada <b>Sesi tambahan</b> setiap hari belajar: bahas soal yang salah + 1 level ulang materi yang lemah (latihan harian dikurangi 1 level).${u ? ` Tes ini diulang <b>${HARI_PENUH[hariKe(u.tgl)]}, ${tglIndo(u.tgl)}</b>.` : " Tes ini diulang 7 hari lagi."}</p>`; })()}
      <div class="tombol-tumpuk"><button class="tbl tbl-utama" id="h-ulas">🔍 Lihat pembahasan</button>
        ${ULAS.coba ? '<button class="tbl tbl-putih" id="h-materi">Kembali ke Materi &amp; Level Soal</button>' : t.khusus ? '<button class="tbl tbl-putih" data-ke="rencana">Kembali ke Rencana 📅</button>' : `<button class="tbl tbl-putih" data-ke="pulau" data-arg="${t.pulau}">Kembali ke Pulau ${cariPulau(t.pulau).judul}</button>`}</div></div>`;
  layar.querySelector("#h-ulas").addEventListener("click", () => { bunyi.klik(); lUlasTes(); });
  layar.querySelector("#h-materi")?.addEventListener("click", () => { bunyi.klik(); kembaliKeMateri(null); });
  if (ulang) return;   // kembali dari pembahasan: tanpa suara dan konfeti lagi
  if (rek.nilai >= TES_TUNTAS) { bunyi.lulus(); konfeti(1.6); } else bunyi.gagal();
}

/* ---------- Pembahasan ---------- */
function jawabanTeks(s, j) {
  if (!terisi(s, j)) return "<i>tidak dijawab</i>";
  if (s.bentuk === "isian") return esc(j) + (s.satuan ? " " + s.satuan : "");
  if (s.bentuk === "pg") return `${"ABCDE"[j]}. ${s.opsi[j]}`;
  if (s.bentuk === "pgk") return s.opsi.map((o, i) => (j[i] ? `${"ABCDE"[i]}. ${o}` : "")).filter(Boolean).join("<br>");
  return s.pernyataan.map((p, i) => `${j[i] === null ? "–" : j[i] ? "Benar" : "Salah"} — ${p}`).join("<br>");
}
function lUlasTes() {
  layarKini = "hasil"; window.scrollTo(0, 0);
  const t = cariTes(ULAS.tid), ikon = { benar: "✅ Benar", salah: "❌ Salah", kosong: "⬜ Kosong" };
  const item = ULAS.soal.map((s, k) => { const h = ULAS.hasil[k]; if (ULAS.saring && h === "benar") return "";
    const opsi = s.bentuk === "pg" || s.bentuk === "pgk" ? `<ol class="contoh-opsi" type="A">${s.opsi.map(o => `<li>${o}</li>`).join("")}</ol>` : "";
    return `<div class="kartu ulas-tes ${h}"><div class="nomor">NOMOR ${k + 1} · ${ikon[h]} <span class="ket">· ${namaPosTes(s.pos)}</span></div>
      ${s.bacaan ? `<details class="contoh-bacaan"><summary>Lihat bacaan</summary><div class="bacaan">${s.bacaan}</div></details>` : ""}
      ${tombolSuara(s)}<div class="teks-soal">${s.teks}</div>${s.gambar ? `<div class="wadah-gambar">${s.gambar}</div>` : ""}${opsi}
      <div class="ulas-jawab"><b>Jawabanmu:</b><div>${jawabanTeks(s, ULAS.jawab[k])}</div></div>
      <div class="contoh-kunci"><b>Kunci:</b><div>${s.bentuk === "pg" ? `${"ABCDE"[s.kunci]}. ` : ""}${tulisKunci(s)}</div></div>
      ${htmlBahas(s, "bahas-tes")}</div>`; }).join("");
  layar.innerHTML = `<div class="main-atas"><button class="tutup" id="u-kembali" aria-label="Kembali ke hasil">←</button><div class="info"><b>🔍 Pembahasan ${judulTes(t)}</b><span class="ket">${cariPulau(t.pulau).judul} · ${cakupanTes(t)}</span></div></div>
    <div class="baris-set" style="border:0"><span class="ket">${ULAS.saring ? "Hanya soal yang salah atau kosong" : "Semua soal"}</span><button class="tbl tbl-putih tbl-kecil" id="u-saring">${ULAS.saring ? "Tampilkan semua" : "Hanya yang salah"}</button></div>
    ${item || '<div class="kartu"><p class="ket" style="margin:0">Tidak ada soal yang salah. Sempurna! 🎉</p></div>'}
    <div class="tombol-tumpuk" style="display:grid;gap:10px;margin:16px 0">${ULAS.coba ? '<button class="tbl tbl-utama" id="u-materi">Kembali ke Materi &amp; Level Soal</button>' : t.khusus ? '<button class="tbl tbl-utama" data-ke="rencana">Kembali ke Rencana 📅</button>' : `<button class="tbl tbl-utama" data-ke="pulau" data-arg="${t.pulau}">Kembali ke Pulau ${cariPulau(t.pulau).judul}</button>`}</div>`;
  layar.querySelector("#u-saring").addEventListener("click", () => { bunyi.klik(); ULAS.saring = !ULAS.saring; lUlasTes(); });
  layar.querySelector("#u-kembali").addEventListener("click", () => { bunyi.klik(); lHasilTes(...ULAS.ringkas, true); });
  layar.querySelector("#u-materi")?.addEventListener("click", () => { bunyi.klik(); kembaliKeMateri(null); });
}

/* ---------- Kartu di Pulau & layar pembuka ---------- */
function kartuTesPulau(p) {
  const t = tesUntukPos(p); if (!t) return "";
  const buka = tesTerbuka(t), terbaik = terbaikTes(t.id), kali = riwayatTes(t.id).length, jalan = bacaTesJalan(), piala = S.piala["tes-" + t.id];
  const status = jalan && jalan.tid === t.id ? (sisaDetikTes(jalan) > 0 ? `⏱️ Sedang dikerjakan · sisa ${jamTes(sisaDetikTes(jalan))}` : "⏰ Waktu habis · lihat hasil")
    : !buka ? `🔒 Selesaikan semua misi ${t.pos.length > 1 ? (t.pulau !== "bin" ? `Pos 1–${t.no}` : "jurus 1–" + t.no) : "di pos ini"} dulu`
      : terbaik >= 0 ? `Nilai terbaik <b>${terbaik}</b> · ${kali}× dikerjakan` : "Siap dikerjakan! Uji semua yang sudah kamu pelajari.";
  return `<button class="kartu-tes ${buka ? "" : "kunci"}" data-ke="postes" data-arg="${t.id}"><div class="ikon">📝</div><div class="tengah"><h3>${judulTes(t)} <span class="lencana k5">${cakupanTes(t)}</span></h3>
    <div class="status">${TES_SOAL} soal · ${TES_MENIT} menit · setara TKA</div><div class="status">${status}</div></div><div class="kanan">${piala ? pialaSVG("perak", "📝") : buka ? '<span style="font-size:26px">▶️</span>' : '<span style="font-size:24px">🔒</span>'}</div></button>`;
}
function lPosTes(tid) {
  const t = cariTes(tid); if (!t) return tampil("beranda");
  const jalan = bacaTesJalan();
  if (jalan && jalan.tid === tid && sisaDetikTes(jalan) <= 0) return lanjutkanTes(jalan);   // waktu habis saat aplikasi tertutup: nilai sekarang
  if (t.khusus) { pasangKepala("rencana"); pasangNav("rencana"); } else { pasangKepala("pulau", t.pulau); pasangNav("beranda"); }
  const buka = tesTerbuka(t), rw = riwayatTes(tid), terbaik = terbaikTes(tid), lain = jalan && jalan.tid !== tid ? cariTes(jalan.tid) : null;
  const materi = t.khusus ? fokusKhusus(t.pulau).map(f => { const m = cariMisi(f.m); return `<li>💪 <b>${m.ikon} ${m.judul}</b> <span class="ket">· Level ${f.L > 1 ? `${f.L - 1}–${f.L}` : f.L}</span></li>`; }).join("") : t.pos.map(pid => { const ms = MISI.filter(m => m.pos === pid), sel = ms.filter(m => misiSelesai(m.id)).length;
    return `<li>${sel === ms.length ? "✅" : "⬜"} <b>${namaPosTes(pid)}</b> <span class="ket">· ${sel}/${ms.length} misi selesai · ±${bagiSoalTes(t).find(x => x.id === pid).n} soal</span></li>`; }).join("");
  const riwayat = rw.slice(-5).reverse().map(x => `<li><span>${tglIndo(hariIni(new Date(x.t)))}</span><b>${x.nilai}</b><span class="ket">${x.b}/${x.n} benar · ${lamaTeks(x.dt)}</span></li>`).join("");
  const tombol = jalan && jalan.tid === tid ? `<button class="tbl tbl-utama tbl-lebar" id="t-mulai">Lanjutkan tes ▶ (sisa ${jamTes(sisaDetikTes(jalan))})</button>`
    : lain ? `<button class="tbl tbl-utama tbl-lebar" disabled>Selesaikan dulu ${judulTes(lain)} ${cariPulau(lain.pulau).judul}</button>`
      : `<button class="tbl tbl-utama tbl-lebar" id="t-mulai" ${buka ? "" : "disabled"}>${buka ? `Mulai ${judulTes(t)} 🚀` : t.khusus ? `📅 Untuk ${tglIndo(t.tgl)}` : "🔒 Belum terbuka"}</button>`;
  layar.innerHTML = `<div class="jalur-kepala"><div class="ikon-misi">${t.tka ? "🎯" : "📝"}</div><h1>${judulTes(t)}</h1><p class="ket">${cariPulau(t.pulau).ikon} ${cariPulau(t.pulau).judul} · ${cakupanTes(t)}${terbaik >= 0 ? ` · nilai terbaik <b>${terbaik}</b>` : ""}</p></div>
    ${t.khusus ? `<div class="kartu"><h3>Materi yang dilatih</h3><p class="ket" style="margin:4px 0 8px">Dipilih dari materi yang paling sering salah atau belum lulus (menurut data terbaru). Tes tambahan dari orang tua untuk penguatan: tugas harian dan jadwal Pos Tes tetap.</p><ul class="daftar-tes">${materi}</ul></div>`
      : t.tka ? htmlKisiTKA(t) : `<div class="kartu"><h3>Materi yang diuji</h3><ul class="daftar-tes">${materi}</ul>${buka ? "" : '<p class="ket" style="margin:8px 0 0">🔒 Pos Tes terbuka setelah <b>semua misi</b> di pos yang diuji selesai (sampai Level 10).</p>'}</div>`}
    <div class="kartu"><h3>${t.khusus ? "Aturan" : "Aturan seperti TKA"}</h3><ul class="ket aturan-tes">
      <li>📄 <b>${soalTes(t)} soal</b> ${t.khusus ? "dari level yang masih sulit, ditambah beberapa soal satu level di bawahnya." : t.tka ? "mengikuti kisi-kisi TKA SD/MI: pilihan ganda, PG kompleks, dan benar–salah (tanpa isian). " + (t.latihan ? "Soalnya baru setiap hari, untuk membiasakan diri dengan TKA." : "Soal paket ini selalu sama, jadi nilaimu bisa dibandingkan saat mengulang.") : "setara TKA SD (sulit, setara TKA, dan di atas TKA)."}</li>
      <li>⏱️ Waktu <b>${menitTes(t)} menit</b>. Waktu tetap berjalan walau aplikasi ditutup; bila habis, jawaban dikumpulkan otomatis.</li>
      <li>🔀 Boleh pindah nomor dan menandai <b>ragu-ragu</b>. Tidak ada petunjuk Kiko.</li>
      <li>✔️ Jawaban baru diperiksa setelah dikumpulkan. PG kompleks dan benar–salah dihitung benar bila semua pilihannya tepat.</li>
      <li>💰 5 koin setiap jawaban benar.${t.khusus ? " Tes penguatan tidak memberi piala dan tidak mengubah jadwal." : t.latihan ? " Simulasi harian tidak memberi piala; nilainya tercatat untuk melihat kesiapan." : ` Nilai <b>${TES_TUNTAS}</b> ke atas pertama kali: <b>Piala ${judulTes(t)}</b> + 100 koin.`}</li></ul></div>
    ${riwayat ? `<div class="kartu"><h3>Nilai sebelumnya</h3><ul class="riwayat-tes">${riwayat}</ul></div>` : ""}
    ${tombol}<p class="ket" style="text-align:center">Siapkan kertas coretan dan cari tempat yang tenang 🦉</p>`;
  layar.querySelector("#t-mulai")?.addEventListener("click", () => { bunyi.klik(); mulaiTes(tid); });
}
/* Kisi-kisi paket Simulasi TKA: banyak soal per elemen, bentuk soal, dan sebaran tingkat */
function htmlKisiTKA(t) {
  const jatah = bagiSoalTes(t), n = ids => jatah.filter(x => ids.includes(x.id)).reduce((a, x) => a + x.n, 0);
  return `<div class="kartu"><h3>Kisi-kisi paket ini</h3><div style="overflow-x:auto"><table class="tabel-laporan"><thead><tr><th>Elemen</th><th>Soal</th></tr></thead><tbody>
      ${KISI_TKA[t.pulau].map(([el, isi, ids]) => `<tr><td><b>${el}</b><small class="ket" style="display:block">${isi}</small></td><td class="angka">${n(ids)}</td></tr>`).join("")}</tbody></table></div>
    <p class="ket" style="margin:10px 0 0">Bentuk soal ±${BENTUK_TKA.pg} pilihan ganda, ±${BENTUK_TKA.pgk} PG kompleks, ±${BENTUK_TKA.bs} benar–salah. Tingkat: ${LEVEL_TKA.map(([L, k]) => `${k} ${["", "", "", "", "", "", "mudah", "sedang", "setara TKA", "sulit (HOTS)"][L]}`).join(", ")}.
      ${t.pulau === "bin" ? "Bacaan berupa teks informasi dan teks fiksi yang dekat dengan kehidupan sehari-hari." : "Soal memakai konteks sehari-hari maupun matematika murni."}</p>
    <p class="ket" style="margin:6px 0 0">Acuan: kerangka asesmen TKA SD/MI (Perkaban BSKAP No. 047/H/AN/2025) — ${TES_SOAL} soal, ${TES_MENIT} menit per mata pelajaran.</p></div>`;
}
/* Pos TKA di akhir halaman pulau: 10 paket */
function htmlPosTKA(pulau) {
  const ts = paketTKA(pulau); if (!ts.length) return "";
  const no = POS.filter(p => p.pulau === pulau).length + 1, tuntas = ts.filter(t => terbaikTes(t.id) >= TES_TUNTAS).length, jalan = bacaTesJalan(), piala = S.piala["tka-" + pulau];
  return `<div class="pos-kepala pos-tka"><div class="bulat">🎯</div><div><h2>${pakaiNoPos(pulau) ? `Pos ${no} · ` : ""}Pos TKA</h2><div class="ket">10 paket simulasi · ${TES_SOAL} soal · ${TES_MENIT} menit · ${tuntas}/10 tuntas</div></div>
      <div class="piala-pos" title="Piala Juara Simulasi TKA">${pialaSVG(piala ? "emas" : "kosong", piala ? "🎯" : "")}</div></div>
    <p class="ket" style="margin:4px 4px 8px">Latihan seperti TKA sungguhan, mengikuti kisi-kisi resmi. Boleh dikerjakan kapan saja; makin dekat hari TKA, makin sering berlatih. Nilai ${TES_TUNTAS}+ = tuntas.</p>
    <div class="paket-tka">${ts.map(t => { const tb = terbaikTes(t.id), sedang = jalan && jalan.tid === t.id, kali = riwayatTes(t.id).length;
      return `<button class="paket ${tb >= TES_TUNTAS ? "tuntas" : tb >= 0 ? "pernah" : ""} ${sedang ? "sedang" : ""}" data-ke="postes" data-arg="${t.id}" aria-label="Simulasi TKA paket ${t.paket}">
        <span class="paket-no">${t.paket}</span><span class="paket-nilai">${sedang ? "⏱️" : tb >= 0 ? tb : "–"}</span><span class="paket-ket">${sedang ? "berjalan" : kali ? `${kali}×` : "baru"}</span></button>`; }).join("")}</div>`;
}
/* Dipanggil saat aplikasi dibuka: tawarkan melanjutkan tes yang belum dikumpulkan */
function cekTesTertunda() {
  const x = bacaTesJalan(); if (!x || !S.profil || S.peran === "ortu") return;
  const t = cariTes(x.tid); if (!t) return hapusTesJalan();
  if (sisaDetikTes(x) <= 0) return lanjutkanTes(x);
  dialog(`<div style="font-size:48px">📝</div><h2>${judulTes(t)} belum selesai</h2><p class="ket">${cariPulau(t.pulau).judul} · sisa waktu <b>${jamTes(sisaDetikTes(x))}</b>. Waktu terus berjalan.</p>`,
    [["Lanjutkan tes ▶", "tbl-utama", () => lanjutkanTes(bacaTesJalan() || x)], ["Nanti", "tbl-putih", null]]);
}

/* ---------- Untuk orang tua ---------- */
function htmlPosTesOrtu() {
  const tka = Object.keys(KISI_TKA).map(pl => `<tr><td>${cariPulau(pl).ikon} ${cariPulau(pl).judul}</td>${paketTKA(pl).map(t => { const tb = terbaikTes(t.id);
    return `<td class="angka ${tb >= TES_TUNTAS ? "sel-tuntas" : ""}">${tb >= 0 ? tb : "–"}</td>`; }).join("")}</tr>`).join("");
  const baris = PULAU.map(p => `<tr class="kelompok"><td colspan="4">${p.ikon} ${p.judul}</td></tr>` + POS_TES.filter(t => !t.tka && t.pulau === p.id).map(t => { const rw = riwayatTes(t.id), akhir = rw[rw.length - 1], tb = terbaikTes(t.id);
    return `<tr><td>📝 ${judulTes(t)}<small class="ket" style="display:block">${cakupanTes(t)}</small></td><td class="angka">${rw.length || "–"}</td><td class="angka">${tb >= 0 ? tb + (S.piala["tes-" + t.id] ? " 🏆" : "") : "–"}</td>
      <td class="angka posisi">${akhir ? `${akhir.nilai}<small>${tglIndo(hariIni(new Date(akhir.t)))} · ${lamaTeks(akhir.dt)}</small>` : tesTerbuka(t) ? "<small>siap</small>" : "<small>🔒</small>"}</td></tr>`; }).join("")).join("");
  return `${htmlRiwayatTesOrtu()}${htmlKhususOrtu()}<div class="kartu"><h3>Pos Tes</h3><p class="ket" style="margin:4px 0 8px">Tes ${TES_SOAL} soal · ${TES_MENIT} menit setara TKA SD setelah tiap pos/jurus selesai; menguji semua pos sebelumnya. Nilai 0–100, tuntas ${TES_TUNTAS}.</p>
    <div style="overflow-x:auto"><table class="tabel-laporan"><thead><tr><th>Tes</th><th>Kali</th><th>Terbaik</th><th>Terakhir</th></tr></thead><tbody>${baris}</tbody></table></div></div>
    <div class="kartu"><h3>🎯 Simulasi TKA</h3><p class="ket" style="margin:4px 0 8px">Nilai terbaik tiap paket (1–10), ${TES_SOAL} soal · ${TES_MENIT} menit sesuai kisi-kisi TKA SD/MI. Hijau = tuntas (${TES_TUNTAS}+).</p>
      <div style="overflow-x:auto"><table class="tabel-laporan tabel-tka"><thead><tr><th>Mapel</th>${Array.from({ length: PAKET_TKA }, (_, i) => `<th>${i + 1}</th>`).join("")}</tr></thead><tbody>${tka}</tbody></table></div></div>`;
}
/* Pos Tes Penguatan di Dasbor Ortu: yang terjadwal dan hasilnya (nilai + benar per misi) */
/* 10 hasil tes terbaru dengan tombol Batalkan (orang tua; halaman Orang Tua sudah ber-PIN di HP anak) */
function htmlRiwayatTesOrtu() {
  const semua = Object.keys(S.posTes || {}).flatMap(tid => riwayatTes(tid).map(r => ({ tid, r }))).filter(x => cariTes(x.tid)).sort((p, q) => q.r.t - p.r.t).slice(0, 10);
  if (!semua.length) return "";
  const jam = t => { const d = new Date(t); return `${tglRingkas(hariIni(d))}, ${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`; };
  return `<div class="kartu"><h3>🗂️ Hasil tes terbaru</h3><p class="ket" style="margin:4px 0 8px">Ada hasil yang <b>tidak sengaja terkirim</b> (mis. salah pencet)? Ketuk <b>Batalkan</b>: hasil itu dihapus dari nilai, jadwal tes, Sesi tambahan, dan daftar soal salah di semua perangkat, lalu anak bisa mengerjakan tes itu lagi. Koin yang sudah didapat tidak berubah.</p>
    <div style="overflow-x:auto"><table class="tabel-laporan"><thead><tr><th>Waktu</th><th>Tes</th><th>Nilai</th><th></th></tr></thead><tbody>${semua.map(({ tid, r }) => { const t = cariTes(tid);
      return `<tr><td>${jam(r.t)}</td><td>${judulTes(t)} · ${cariPulau(t.pulau).judul}<small class="ket" style="display:block">${r.b}/${r.n} benar · ${lamaTeks(r.dt, "0 dtk")}</small></td><td class="angka">${r.nilai}</td>
        <td><button type="button" class="tbl tbl-putih tbl-kecil" data-batal-tes="${tid}|${r.t}">Batalkan</button></td></tr>`; }).join("")}</tbody></table></div></div>`;
}
document.addEventListener("click", e => { const b = e.target.closest("[data-batal-tes]"); if (!b) return;
  const k = b.dataset.batalTes, tid = k.slice(0, k.lastIndexOf("|")), t = +k.slice(k.lastIndexOf("|") + 1), x = riwayatTes(tid).find(r => r.t === t), s = cariTes(tid); if (!x || !s) return;
  bunyi.klik();
  dialog(`<div style="font-size:48px">🗑️</div><h2>Batalkan hasil tes ini?</h2><p class="ket"><b>${judulTes(s)} · ${cariPulau(s.pulau).judul}</b><br>${tglIndo(hariIni(new Date(t)))} · nilai <b>${x.nilai}</b> · ${x.b}/${x.n} benar · ${lamaTeks(x.dt, "0 dtk")}</p>
    <p class="ket">Hasil ini dihapus dari riwayat, nilai terbaik, jadwal tes ulang, Sesi tambahan, dan daftar soal salah, di semua perangkat. Anak bisa mengerjakan tes itu lagi. Tidak bisa dikembalikan.</p>`,
    [["Ya, batalkan hasil ini", "tbl-merah", () => { batalkanTes(tid, t); tampilPesan("🗑️ Hasil tes dibatalkan"); if (layarKini === "ortu" && tabOrtu === "dasbor") isiOrtu(); }], ["Tidak", "tbl-putih", null]]);
});
function htmlKhususOrtu() {
  const tgl = new Set([...Object.keys(S.tesKhusus || {}).filter(tesKhususPada), ...Object.keys(S.posTes || {}).filter(k => k.startsWith(AWALAN_KHUSUS)).map(k => k.slice(AWALAN_KHUSUS.length))]);
  const baris = [...tgl].sort().reverse().slice(0, 10).map(tg => { const t = cariTes(AWALAN_KHUSUS + tg); if (!t) return "";
    const rw = riwayatTes(t.id), akhir = rw[rw.length - 1];
    const rinci = akhir && akhir.misi ? Object.entries(akhir.misi).filter(([m]) => cariMisi(m)).map(([m, [b, n]]) => `${cariMisi(m).judul} ${b}/${n}`).join(" · ") : "";
    return `<tr><td>${HARI_SINGKAT[hariKe(tg)]} ${tglRingkas(tg)}</td><td>${cariPulau(t.pulau).ikon} ${cariPulau(t.pulau).judul}${rinci ? `<small class="ket" style="display:block">${rinci}</small>` : ""}</td>
      <td class="angka">${akhir ? akhir.nilai : `<small>${tg < hariIni() ? "terlewat" : tg === hariIni() ? "hari ini" : "terjadwal"}</small>`}</td></tr>`; }).join("");
  return `<div class="kartu"><h3>💪 Pos Tes Penguatan</h3><p class="ket" style="margin:4px 0 8px">Tes tambahan ${KHUSUS_SOAL} soal · ${KHUSUS_MENIT} menit dari materi yang masih sulit. Jadwalkan lewat <b>📅 Rencana → Kalender belajar</b>: ketuk tanggal, lalu pilih pelajaran. Tidak mengurangi tugas harian dan di luar jadwal Pos Tes biasa.</p>
    ${baris ? `<div style="overflow-x:auto"><table class="tabel-laporan"><thead><tr><th>Tanggal</th><th>Pelajaran · benar per misi</th><th>Nilai</th></tr></thead><tbody>${baris}</tbody></table></div>` : '<p class="ket">Belum ada Pos Tes Penguatan.</p>'}</div>`;
}
const htmlPosTesMateri = pulau => `<div class="pos-sub">📝 Pos Tes · ${TES_SOAL} soal · ${TES_MENIT} menit</div><div class="tk-isi">` +
  POS_TES.filter(t => !t.tka && t.pulau === pulau).map(t => `<div class="lv-baris"><span class="lencana k5">${judulTes(t)}</span><span class="kt"><b>${cakupanTes(t)}</b><small>Level 7–9 · ${bagiSoalTes(t).map(x => `${POS.find(p => p.id === x.id).judul.replace("Jurus ", "")} ${x.n}`).join(" · ")}</small></span>
    <span class="lv-bintang">${terbaikTes(t.id) >= 0 ? "terbaik " + terbaikTes(t.id) : tesTerbuka(t) ? "siap" : "terkunci"}</span><span class="lv-tombol"><button type="button" class="tbl tbl-biru tbl-kecil" data-coba-tes="${t.id}">Coba</button></span></div>`).join("") +
  (KISI_TKA[pulau] ? `<div class="lv-baris"><span class="lencana k6">Pos TKA</span><span class="kt"><b>Simulasi TKA paket 1–10</b><small>Kisi-kisi TKA SD/MI · ${KISI_TKA[pulau].map(x => x[0]).join(" · ")}</small></span>
    <span class="lv-tombol paket-coba">${paketTKA(pulau).map(t => `<button type="button" class="tbl tbl-putih tbl-kecil" data-coba-tes="${t.id}" aria-label="Coba paket ${t.paket}">${t.paket}</button>`).join("")}</span></div>` : "") + `</div>`;
