/* Dasbor Ortu (19 Des 2026) — disusun ulang supaya orang tua langsung tahu "anak saya sekarang di level mana".
   Urutan dari atas: (1) Posisi saat ini: misi & level yang sedang dikerjakan, (2) Minggu ini: 4 angka utama,
   (3) Perlu perhatian: paling banyak 3 hal, (4) Kemajuan per pelajaran: tiap pulau dengan batang 10 level per misi,
   (5) Laporan untuk keluarga, (6) Rincian lengkap yang dilipat (kesulitan, target, Pos Tes, aktivitas).
   Bagian yang dibuka orang tua tetap terbuka saat dasbor digambar ulang karena sinkron (obBuka). */
"use strict";
const obBuka = new Set();
let obAwal = true;   // pulau tempat anak sedang belajar dibuka otomatis saat dasbor pertama kali tampil

/* Semua catatan belajar (level misi + Dengar & Baca), terbaru dulu */
const obCatatan = () => [...(S.log || []), ...(S.logIng || [])].filter(x => cariMisi(x.m)).sort((p, q) => q.t - p.t);
/* Misi yang sedang dikerjakan: misi belum selesai yang paling baru disentuh; cadangan: misi belum selesai dengan level tertinggi */
function obMisiKini(pid) {
  const ms = pid ? misiPulau(pid) : MISI, boleh = m => !misiSelesai(m.id) && (!pid || m.pulau === pid);
  const x = obCatatan().find(c => boleh(cariMisi(c.m)));
  if (x) return cariMisi(x.m);
  return ms.filter(m => !misiSelesai(m.id) && (dataMisi(m.id).lv || dataMisi(m.id).total)).sort((a, b) => dataMisi(b.id).lv - dataMisi(a.id).lv)[0] || null;
}
const obPersen = d => (d.total ? Math.round(d.benar / d.total * 100) : null);
const obWaktuLalu = t => { const h = selisihHari(hariIni(new Date(t)), hariIni()), d = new Date(t), jam = `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;
  return h === 0 ? `hari ini, ${jam}` : h === 1 ? `kemarin, ${jam}` : h < 7 ? `${h} hari lalu` : tglIndo(hariIni(d)); };
/* Batang 10 level: hijau = lulus, garis putus = sedang dikerjakan */
function obJejak(m, kecil) {
  const d = dataMisi(m.id), done = misiSelesai(m.id), mulai = d.lv || d.total || level1Terkunci(m.id);
  return `<span class="ob-jejak${kecil ? " kecil" : ""}" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < d.lv ? "lulus" : i === d.lv && !done && mulai ? "kini" : ""}"></i>`).join("")}</span>`;
}
function obStatusMisi(m) {
  const d = dataMisi(m.id);
  if (misiSelesai(m.id)) return { teks: "Selesai 🏆", kls: "selesai" };
  if (level1Terkunci(m.id)) return { teks: `🎧 Dengar &amp; Baca ${subTuntas(m.id)}/5`, kls: "kini" };
  if (!d.lv && !d.total) return { teks: "Belum mulai", kls: "belum" };
  return { teks: `Level ${d.lv + 1}`, kls: "kini" };
}

/* (1) Posisi saat ini */
function obHero() {
  const m = obMisiKini(), akhir = obCatatan()[0], nama = esc(S.profil?.nama || "Ananda");
  let status = "", hTKA = "";
  if (S.tka && selisihHari(hariIni(), S.tka) > 0) {
    hTKA = `<span>🏁 TKA <b>H-${selisihHari(hariIni(), S.tka)}</b></span>`;
    const r = buatRencana(); if (r.status === "ok" && r.tka) { const sj = statusJadwal(r); status = `<span class="ob-status ${sj.kls}">${sj.teks.replace(/ — .*/, "")}</span>`; }
  }
  let isi;
  if (m) {
    const d = dataMisi(m.id), pl = cariPulau(m.pulau), pos = POS.find(p => p.id === m.pos), kunci = level1Terkunci(m.id), L = Math.min(10, d.lv + 1), t = TINGKAT[L];
    isi = `<div class="ob-kini">
        <div class="ob-kini-ikon" aria-hidden="true">${m.ikon}</div>
        <div class="ob-kini-isi"><div class="ob-label">Sedang mengerjakan</div><h2>${m.judul}</h2>
          <div class="ob-jalur">${pl.ikon} ${pl.judul}${pos ? ` · ${pakaiNoPos(pl.id) ? `Pos ${pos.no} · ` : ""}${pos.judul}` : ""}</div></div>
        <div class="ob-kini-level">${kunci ? `<b>🎧</b><span>Dengar &amp; Baca<br>${subTuntas(m.id)}/5</span>` : `<b>${L}</b><span>dari 10 level</span>`}</div></div>
      ${obJejak(m)}
      <div class="ob-kini-ket">${kunci ? "Tahap mendengar &amp; membaca sebelum Level 1." : `<span class="lencana ${t[1]}">${t[0]}</span> ${d.lv} level sudah lulus${obPersen(d) !== null ? ` · ${obPersen(d)}% jawaban benar` : ""}`}</div>`;
  } else if (MISI.filter(x => cariPulau(x.pulau).tka !== false).every(x => misiSelesai(x.id))) isi = `<div class="ob-kosong">👑 Semua misi Matematika &amp; Bahasa Indonesia sudah selesai!</div>`;
  else isi = `<div class="ob-kosong">🌱 ${nama} belum mulai mengerjakan misi. Setelah level pertama dikerjakan, posisinya tampil di sini.</div>`;
  return `<section class="ob-hero" aria-label="Posisi anak saat ini">
    <div class="ob-hero-atas"><div class="avatar" aria-hidden="true">${S.profil?.avatar || "🙂"}</div>
      <div class="ob-nama"><b>${nama}</b><span>${gelar()}</span></div>${status}</div>
    ${isi}
    <div class="ob-meta">${akhir ? `<span>🕘 Terakhir belajar <b>${obWaktuLalu(akhir.t)}</b></span>` : ""}${apiAktif() && S.api.n >= 2 ? `<span>🔥 <b>${S.api.n} hari</b> berturut-turut</span>` : ""}${hTKA}</div></section>`;
}

/* (2) Minggu ini */
function obMinggu() {
  const kini = hariIni(), awal = tambahHari(kini, -6), tAwal = Date.parse(awal + "T00:00:00");
  const log = (S.log || []).filter(x => x.t >= tAwal && cariMisi(x.m)), ing = (S.logIng || []).filter(x => x.t >= tAwal);
  const hari = new Set([...log, ...ing].map(x => hariIni(new Date(x.t))));
  for (const [tg, c] of Object.entries(S.rencanaCatatan || {})) if (tg >= awal && c.s > 0) hari.add(tg);
  const jaw = log.reduce((a, x) => a + (x.k ?? (x.b || 0) + (x.s || 0)), 0), sal = log.reduce((a, x) => a + Math.min(x.s || 0, x.k ?? (x.b || 0) + (x.s || 0)), 0);
  const lulus = log.filter(x => x.lulus).length, detik = log.reduce((a, x) => a + (x.dt || 0), 0), pct = jaw ? Math.round((jaw - sal) / jaw * 100) : null;
  const nilai = (v, baik, cukup) => (v === null ? "" : v >= baik ? "baik" : v >= cukup ? "cukup" : "kurang");
  const kotak = (ikon, angka, label, kls = "") => `<div class="ob-angka ${kls}"><span aria-hidden="true">${ikon}</span><b>${angka}</b><small>${label}</small></div>`;
  return `<section class="kartu ob-kartu"><div class="ob-judul"><h3>Minggu ini</h3><span class="ket">${tglRingkas(awal)} – ${tglRingkas(kini)}</span></div>
    <div class="ob-angka-grid">${kotak("📆", `${hari.size}<small>/7</small>`, "hari belajar", nilai(hari.size, 5, 3))}${kotak("✅", lulus, "level lulus")}
      ${kotak("🎯", pct === null ? "–" : pct + "%", "jawaban benar", nilai(pct, 80, 65))}${kotak("⏱️", lamaTeks(detik, "–"), "waktu mengerjakan")}</div></section>`;
}

/* (3b) Perkiraan selesai (25 Des 2026): dari rencana hari ini (buatRencana), dengan asumsi anak mengerjakan tepat sesuai
   target harian. Matematika & Bahasa Indonesia dijadwalkan sampai sebelum TKA; level yang tidak muat = "belum terkejar".
   Bahasa Inggris: tanggal tugas terakhir menurut jadwal (merata sampai target) dan perkiraan paling cepat (jatah penuh).
   Pembanding: rencana yang sama tanpa tugas ekstra & percepatan mulai hari ini → berapa level yang dihemat. */
function obPerkiraan(r) {
  if (!r || r.status !== "ok") return "";
  const kumpul = rr => { const akhir = {}, n = {}; rr.hari.forEach(h => h.tugas.forEach(t => { if ((t.jenis === "level" || t.jenis === "sub") && cariMisi(t.m)) {
    const pl = cariMisi(t.m).pulau; akhir[pl] = h.tgl; n[pl] = (n[pl] || 0) + t.sampai - t.dari + 1; } })); return { akhir, n }; };
  const k = kumpul(r), sisa = pl => misiPulau(pl).reduce((s, m) => s + 10 - dataMisi(m.id).lv, 0);
  let hemat = 0;
  if (r.tka && (jumlahEkstra(ekstraHari(hariIni())) || Object.keys(S.ekstraPilihan || {}).some(t => t >= hariIni() && ekstraHari(t)) || cepatPilihan().length)) {
    const e = S.ekstraPilihan, c = S.cepatPilihan;
    try { S.ekstraPilihan = {}; S.cepatPilihan = []; hemat = Math.max(0, buatRencana().sisaTakTerbagi - r.sisaTakTerbagi); } finally { S.ekstraPilihan = e; S.cepatPilihan = c; }
  }
  const tglP = t => `${HARI_SINGKAT[hariKe(t)]}, ${tglIndo(t)}`;
  /* Pembanding strategi (25 Des 2026): rencana yang sama dengan strategi lainnya (Seimbang ↔ Utamakan TKA) */
  const NAMA_STRATEGI = { seimbang: "⚖️ Seimbang", tka: "🎯 Utamakan TKA" }, jmlSim = rr => rr.hari.filter(h => h.jenis === "sim" && !h.posTes && h.tgl < rr.tka).length;
  const lain = r.tka ? (() => { const a0 = S.atur; try { S.atur = { ...(a0 || {}), strategi: r.strategi === "tka" ? "seimbang" : "tka" }; return buatRencana(); } finally { S.atur = a0; } })() : null;
  const banding = lain && lain.status === "ok" ? (() => { const k2 = kumpul(lain), t = pl => (sisa(pl) ? (k2.akhir[pl] ? tglRingkas(k2.akhir[pl]) : "–") : "selesai");
    const ig = lain.ing ? (lain.ing.selesai ? tglRingkas(lain.ing.selesai) : "–") : "";
    return `<p class="ket ob-pk-banding">🧭 Strategi sekarang <b>${NAMA_STRATEGI[r.strategi]}</b> (${jmlSim(r)} hari Simulasi TKA${r.sisaTakTerbagi ? `, ${r.sisaTakTerbagi} level belum terkejar` : ""}). Bila memakai <b>${NAMA_STRATEGI[lain.strategi]}</b>: Matematika ${t("mtk")}, Bahasa Indonesia ${t("bin")}${ig ? `, Bahasa Inggris ${ig}` : ""} · ${jmlSim(lain)} hari Simulasi TKA${lain.sisaTakTerbagi ? ` · ${lain.sisaTakTerbagi} level belum terkejar` : ""}. Ubah di Pengaturan → Strategi rencana.</p>`; })() : "";
  const baris = PULAU.map(p => { const s = sisa(p.id), tot = misiPulau(p.id).length * 10, pr = Math.round((tot - s) / tot * 100);
    let tgl = "", ket = "", kls = "";
    if (p.id !== "big") {
      if (!s) { tgl = "Sudah selesai 🎉"; kls = "ok"; }
      else if (!r.tka) { tgl = "–"; ket = "Isi tanggal TKA di Pengaturan untuk menjadwalkannya."; }
      else { const belum = Math.max(0, s - (k.n[p.id] || 0)); tgl = k.akhir[p.id] ? tglP(k.akhir[p.id]) : "–";
        if (belum) { kls = "awas"; ket = `⚠️ <b>${belum} level belum terkejar</b> sebelum TKA (${tglRingkas(r.tka)}). Tambah tugas ekstra ${p.judul} ±${belum} level, menit belajar, atau hari belajar.`; }
        else { kls = "ok"; ket = `✅ Selesai ${selisihHari(k.akhir[p.id], r.tka)} hari sebelum TKA (${tglRingkas(r.tka)}).`; } }
      if (r.tka && r.harian && r.harian.n && p.id === "bin") ket += ` 🎯 Mulai <b>${tglRingkas(r.harian.mulai)}</b>: Simulasi TKA setiap hari belajar (${r.harian.n} hari), Matematika &amp; Bahasa Indonesia bergantian.`;
    } else {
      const sub = sisaInggris().filter(x => x.jenis === "sub").length;
      if (!s && !sub) { tgl = "Sudah selesai 🎉"; kls = "ok"; }
      else if (!r.ing) { tgl = "–"; ket = "Belum masuk rencana. Isi Target selesai Bahasa Inggris di Pengaturan."; }
      else { tgl = r.ing.selesai ? tglP(r.ing.selesai) : "–"; kls = r.ing.sisa ? "awas" : "ok";
        ket = r.ing.sisa ? `⚠️ Belum muat sampai target ${tglRingkas(r.ing.batas)}. Dengan pengaturan sekarang selesai sekitar <b>${r.ing.perkiraan ? tglIndo(r.ing.perkiraan) : "lebih dari 20 tahun lagi"}</b>.`
          : r.strategi === "tka" ? `Sebelum TKA memakai sisa waktu; sesudah TKA dikebut dengan seluruh waktu belajar (target ${tglRingkas(r.ing.batas)}).`
          : `Dijadwalkan merata sampai target ${tglRingkas(r.ing.batas)}${r.ing.perkiraan && r.ing.perkiraan < (r.ing.selesai || "") ? ` · paling cepat ±<b>${tglIndo(r.ing.perkiraan)}</b> bila jatah harian dipakai penuh` : ""}.`;
        if (sub) ket = `Termasuk ${sub} sub level Dengar &amp; Baca. ` + ket; }
    }
    return `<div class="ob-pk ${kls}"><div class="ob-pk-atas"><b>${p.ikon} ${p.judul}</b><span class="ket">${s ? `sisa ${s} dari ${tot} level` : "semua level lulus"}</span></div>
      <div class="ob-pk-tgl">${tgl}</div><div class="batang"><i style="width:${pr}%"></i></div>${ket ? `<p class="ket">${ket}</p>` : ""}</div>`; }).join("");
  return `<section class="kartu ob-kartu"><div class="ob-judul"><h3>🏁 Perkiraan selesai</h3><span class="ket">dihitung ${tglRingkas(hariIni())}</span></div>
    <div class="ob-pk-daftar">${baris}</div>
    ${hemat ? `<p class="ket" style="margin:10px 0 0">➕ Tugas ekstra &amp; percepatan yang terjadwal menghemat <b>${hemat} level</b> Matematika &amp; Bahasa Indonesia sebelum TKA.</p>` : ""}
    ${banding}
    <p class="ket" style="margin:8px 0 0">Asumsi: anak mengerjakan <b>tepat sesuai target harian</b> (${aturRencana().menit} menit/hari) dan Pos Tes/Simulasi lulus. Bila sering lebih dari target, tanggalnya maju; bila sering terlewat, mundur. Dihitung ulang setiap hari dari kemajuan nyata.</p></section>`;
}

/* (3) Perlu perhatian */
function obPerhatian() {
  const aktif = titikLemah(6).filter(a => a.L > dataMisi(a.m).lv).slice(0, 3);
  const isi = aktif.length ? `<ul class="ob-daftar">${aktif.map(a => { const m = cariMisi(a.m);
      return `<li><span class="ob-titik ${a.nyangkut ? "merah" : "kuning"}" aria-hidden="true"></span><span><b>${m.ikon} ${m.judul} · Level ${a.L}</b>
        <small>${a.gagal ? `${a.gagal}× belum lulus` : ""}${a.gagal && a.acc !== null ? " · " : ""}${a.acc !== null ? `${Math.round(a.acc * 100)}% benar di level ini` : ""}${a.nyangkut ? " · masih tertahan di sini" : ""}</small></span></li>`; }).join("")}</ul>
      <button type="button" class="tbl tbl-putih tbl-kecil" data-ob-ke="ks">Lihat soal yang salah ↓</button>`
    : `<p class="ob-aman">👍 Tidak ada yang perlu dikhawatirkan. Tidak ada level yang berkali-kali belum lulus.</p>`;
  return `<section class="kartu ob-kartu"><div class="ob-judul"><h3>Perlu perhatian</h3>${aktif.length ? `<span class="ket">${aktif.length} hal</span>` : ""}</div>${isi}</section>`;
}

/* (4) Kemajuan per pelajaran */
function obPulau(pl, kini) {
  const ms = misiPulau(pl.id), lv = ms.reduce((a, m) => a + dataMisi(m.id).lv, 0), maks = ms.length * 10, sel = ms.filter(m => misiSelesai(m.id)).length;
  const tot = ms.reduce((a, m) => a + dataMisi(m.id).total, 0), ben = ms.reduce((a, m) => a + dataMisi(m.id).benar, 0), mk = obMisiKini(pl.id), k = "p-" + pl.id;
  if (obAwal && kini && kini.pulau === pl.id) obBuka.add(k);
  const baris = POS.filter(p => p.pulau === pl.id).map(p => { const mp = ms.filter(m => m.pos === p.id);
    return `<div class="ob-pos">${p.ikon} ${pakaiNoPos(pl.id) ? `Pos ${p.no} · ` : ""}${p.judul}<span>${mp.filter(m => misiSelesai(m.id)).length}/${mp.length} misi selesai</span></div>` +
      mp.map(m => { const d = dataMisi(m.id), st = obStatusMisi(m), pc = obPersen(d);
        return `<div class="ob-misi ${st.kls}${mk && mk.id === m.id ? " aktif" : ""}"><span class="ob-misi-nama"><b>${m.ikon} ${m.judul}</b>${d.total ? `<small>${pc}% benar · ${lamaTeks(d.detik, "–")}</small>` : ""}</span>
          ${obJejak(m, true)}<span class="ob-misi-status">${st.teks}</span></div>`; }).join(""); }).join("");
  return `<details class="ob-pulau ${pl.id}" data-ob="${k}"${obBuka.has(k) ? " open" : ""}><summary>
      <span class="ob-pulau-ikon" aria-hidden="true">${pl.ikon}</span>
      <span class="ob-pulau-isi"><span class="ob-pulau-judul"><b>${pl.judul}</b><span>${lv}/${maks} level</span></span>
        <span class="batang ob-batang"><i style="width:${Math.round(lv / maks * 100)}%"></i></span>
        <small>${mk ? `Sekarang: <b>${mk.judul}</b> · ${level1Terkunci(mk.id) ? "Dengar &amp; Baca" : `Level ${dataMisi(mk.id).lv + 1}`}` : sel === ms.length ? "Semua misi selesai 🏆" : "Belum dimulai"}${tot ? ` · ${Math.round(ben / tot * 100)}% benar` : ""}${sel ? ` · ${sel} misi selesai` : ""}</small></span>
      <span class="ob-panah" aria-hidden="true">›</span></summary>
    <div class="ob-pulau-rinci">${baris}</div></details>`;
}

/* (6) Rincian lengkap: kartu lama dilipat */
function obRinci(k, ikon, judul, ringkas, html) {
  return `<details class="ob-rinci" data-ob="${k}" id="ob-${k}"${obBuka.has(k) ? " open" : ""}><summary><span class="ob-rinci-ikon" aria-hidden="true">${ikon}</span>
    <span class="ob-rinci-judul"><b>${judul}</b><small>${ringkas}</small></span><span class="ob-panah" aria-hidden="true">›</span></summary><div class="ob-rinci-isi">${html}</div></details>`;
}
function obAktivitas() {
  const jamTgl = x => { const d = new Date(x); return `${tglIndo(hariIni(d))}, ${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`; };
  const nmSub = (x, m) => (typeof NAMA_SUB !== "undefined" && typeof lvIng === "function" && lvIng(m.id) ? NAMA_SUB[jenisIng(lvIng(m.id))][x.n] : "");
  const barisIng = x => { const m = cariMisi(x.m); if (!m) return "";
    const [judul, hasil] = x.j === "sub" ? [`🎧 Sub level ${x.n + 1}${nmSub(x, m) ? ` · ${nmSub(x, m)}` : ""}`, `${x.p >= ING_LULUS_SUB ? "✅ tuntas" : "belum tuntas"} · ${x.b}/${ING_SOAL_SUB} benar (${x.p}%)`]
      : x.j === "baca" ? ["🎤 Baca &amp; Koreksi", `${x.p >= bacaMin() ? "✅" : "🟡"} ${x.p}% kata terbaca tepat`] : ["🎧 Dengarkan teks", "✅ seluruh teks didengarkan"];
    return `<li><span class="ket">${jamTgl(x.t)}</span><span>${m.ikon} ${m.judul} · <b>${judul}</b></span><span class="ket">${hasil}</span></li>`; };
  /* Hasil Pos Tes, Simulasi TKA, dan Pos Tes Penguatan ikut tampil (23 Des 2026) */
  const barisTes = x => { const t = cariTes(x.tid); if (!t) return "";
    const ikon = t.khusus ? "💪" : t.tka ? "🎯" : "📝", rinci = t.khusus && x.misi ? Object.entries(x.misi).filter(([m]) => cariMisi(m)).map(([m, [b, n]]) => `${cariMisi(m).judul} ${b}/${n}`).join(" · ") : "";
    return `<li><span class="ket">${jamTgl(x.t)}</span><span>${ikon} <b>${judulTes(t)}</b> · ${cariPulau(t.pulau).judul}${t.khusus ? ' <b class="rc-ek">dari orang tua</b>' : ""}</span><span class="ket">nilai <b>${x.nilai}</b> · ${x.b}/${x.n} benar · ⏱️ ${lamaTeks(x.dt)}${rinci ? ` · ${rinci}` : ""}</span></li>`; };
  const tes = Object.entries(S.posTes || {}).flatMap(([tid, rw]) => rw.slice(-8).map(x => ({ ...x, tid, tes: 1 })));
  const li = [...S.log.slice(-12), ...(S.logIng || []).slice(-12).map(x => ({ ...x, ing: 1 })), ...tes].sort((p, q) => q.t - p.t).slice(0, 12).map(x => { if (x.tes) return barisTes(x); if (x.ing) return barisIng(x); const m = cariMisi(x.m); if (!m) return "";
    const hasil = x.lulus === undefined ? `${x.b} benar` : x.lulus ? `✅ lulus · ${x.b}/${x.n} benar langsung` : "belum lulus";
    const lama = (x.s !== undefined ? ` · ❌ ${x.s}× salah` : "") + (x.dt ? ` · ⏱️ ${lamaTeks(x.dt)}` : "");
    return `<li><span class="ket">${jamTgl(x.t)}</span><span>${m.ikon} ${m.judul} · <b>Level ${x.L}</b>${x.ek ? ' <b class="rc-ek">➕ tugas ekstra</b>' : ""}</span><span class="ket">${hasil}${lama}</span></li>`; }).join("");
  return li ? `<p class="ket" style="margin:0 0 8px">12 kegiatan terbaru: level, Dengar &amp; Baca, Pos Tes, Simulasi TKA, dan Pos Tes Penguatan. <b class="rc-ek">➕ tugas ekstra</b> = level yang dikerjakan sebagai tugas ekstra dari orang tua.</p><ul class="daftar-aktivitas">${li}</ul>` : '<p class="ket" style="margin:0">Belum ada level yang diselesaikan.</p>';
}
function obKaki() {
  return S.sinkron?.kode ? `☁️ Data tersimpan online (Kode Anak <b>${kodeTampil(S.sinkron.kode)}</b>)${S.sinkron.terakhir ? `, diperbarui ${jamPendek(S.sinkron.terakhir)}` : ""}${S.sinkron.tertunda ? " · ada perubahan yang belum terkirim" : ""}.`
    : S.sinkronMati ? "📱 Penyimpanan online dimatikan; data hanya ada di perangkat ini. Nyalakan lagi di <b>Pengaturan → Kode Anak</b>."
      : "⏳ Kode Anak dibuat otomatis begitu perangkat ini tersambung internet. Untuk memantau dari HP lain, pilih <b>Pengaturan → Sudah punya Kode Anak?</b>.";
}

function ortuDasbor(el) {
  const kini = obMisiKini(), r = buatRencana(), sj = r.status === "ok" && r.tka ? statusJadwal(r) : null;
  const nLemah = titikLemah(6).filter(a => a.L > dataMisi(a.m).lv).length, nTes = Object.values(S.posTes || {}).reduce((a, rw) => a + rw.length, 0), akhir = obCatatan()[0];
  el.innerHTML = `${obHero()}${obMinggu()}${obPerhatian()}${obPerkiraan(r)}
    <h2 class="ob-h2">Kemajuan per pelajaran</h2><p class="ket ob-sub">Ketuk pelajaran untuk melihat level tiap misi. <span class="ob-legenda"><i class="lulus"></i>lulus <i class="kini"></i>sedang dikerjakan <i></i>belum</span></p>
    ${PULAU.map(pl => obPulau(pl, kini)).join("")}
    ${htmlLaporanOrtu()}
    <h2 class="ob-h2">Rincian lengkap</h2>
    ${obRinci("ks", "🔍", "Di mana anak kesulitan", nLemah ? `${nLemah} level perlu didampingi · soal yang salah & pembahasannya` : "Soal yang salah, jawaban anak & pembahasannya", htmlKesulitanOrtu())}
    ${obRinci("rc", "📅", "Target vs kemajuan nyata", r.status === "ok" ? `${sj ? sj.teks.replace(/ — .*/, "") + " · " : ""}catatan 14 hari terakhir` : "Belum ada rencana belajar", htmlRencanaOrtu())}
    ${obRinci("pt", "📝", "Pos Tes &amp; Simulasi TKA", nTes ? `${nTes}× tes dikerjakan · nilai terbaik tiap tes` : "Belum ada tes yang dikerjakan", htmlPosTesOrtu())}
    ${obRinci("ak", "🕘", "Aktivitas terakhir", akhir ? `Terakhir ${obWaktuLalu(akhir.t)}` : "Belum ada aktivitas", obAktivitas())}
    <p class="ket ob-kaki">${obKaki()}</p>`;
  obAwal = false;
  if (!el.dataset.obPasang) { el.dataset.obPasang = "1"; el.addEventListener("toggle", e => { const d = e.target; if (d.dataset?.ob) d.open ? obBuka.add(d.dataset.ob) : obBuka.delete(d.dataset.ob); }, true); }
  el.querySelector("[data-ob-ke]")?.addEventListener("click", e => { bunyi.klik(); const d = document.getElementById("ob-" + e.currentTarget.dataset.obKe); if (!d) return; d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" }); });
  pasangLaporanOrtu(el); pasangKesulitanOrtu(el);
}
