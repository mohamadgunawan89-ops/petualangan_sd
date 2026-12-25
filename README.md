# Petualangan TKA SD

Latihan TKA SD seperti bermain game: jelajahi pulau, selesaikan 10 level setiap misi, uji diri di Pos Tes,
kumpulkan piala. Halaman statis (GitHub Pages), kemajuan disimpan di perangkat dan disinkronkan lewat
**Kode Anak** ke database (`config.js` → tabel `pts_anak`, fungsi `pts_buat/ambil/simpan/hapus`).

## Isi

| Berkas | Isi |
|---|---|
| `soal/inti.js` | pembuat soal, pendaftaran `PULAU` → `POS` → `MISI` (10 level per misi) |
| `soal/bilangan.js` … `data.js` | Pulau Matematika |
| `soal/bahasa-*.js` | Pulau Bahasa Indonesia (3 jurus membaca) |
| `soal/inggris*.js` | **Pulau Bahasa Inggris** (11 Okt 2026) |
| `postes.js` | Pos Tes (30 soal, 75 menit, lulus 70); bobot per pos di `BOBOT_TES` |
| `app.js` | tampilan, piala, Tantangan Harian, halaman Orang Tua, suara |
| `dasbor.js` | Dasbor Ortu (19 Des 2026): posisi anak saat ini, minggu ini, perlu perhatian, kemajuan per pelajaran (batang 10 level per misi), rincian lengkap yang dilipat |
| `sinkron.js` + `config.js` | sinkron Kode Anak |

## Pulau Bahasa Inggris (11 Okt 2026)

- Materi **disalin** dari English Reading, tahapan umum **Tahap 0 "Fondasi"** (35 kelompok kosakata, setara SD)
  dan **Tahap 1 "Kalimat Sederhana"** (5 pola kalimat + 4 bacaan pendek dengan soal pemahaman):
  `soal/inggris-data.js` (data) dan `soal/inggris-pola.js` (salinan `pola.js`). **Jangan diubah di sini**:
  ubah di English Reading lalu jalankan `node alat/salin-inggris.js` (butuh folder `../English_Reading`).
- 6 pos, 44 misi: Aku & Keluargaku · Angka & Waktu · Rumah & Sekolah · Kegiatan & Dunia Sekitar ·
  Kata Penting · Kalimat & Bacaan. Pembuat soal di `soal/inggris.js`.
- Level 1–5 pilihan ganda (arti kata, kata dari arti, dengar kata, lengkapi kalimat, situasi);
  level 6–10 bentuk TKA (benar–salah, pilih semua, "kecuali", dengar kalimat). Bacaan level 9–10 kadang
  hanya diperdengarkan.
- **Soal dengar**: `s.suara` dibacakan suara peramban (`speechSynthesis`, en-US, sedikit diperlambat), otomatis
  sekali + tombol 🔊. Perangkat tanpa suara bahasa Inggris mendapat soal tulis sebagai gantinya.
- Materi **tambahan**, bukan materi TKA SD: pulau ditandai `tka: false`, sehingga **tidak** ikut syarat
  Piala Raksasa Juara TKA. Piala pulau/pos/misi, Pos Tes 1–6, Tantangan Harian, dan Dasbor Ortu tetap ada.
- Diuji: 66.000 soal (44 misi × 10 level × 150, dengan & tanpa suara) tanpa kunci keliru/opsi kembar;
  uji browser beranda, soal dengar, jawab benar, Pos Tes ketiga pulau, Dasbor Ortu.

### Dengar & Baca (11 Okt 2026, `latih-inggris.js`)

Meniru English Reading, sebagai **tambahan** di depan 10 level setiap misi Bahasa Inggris (kartu "🎧 Dengar & Baca" di jalur misi):

1. **Dengarkan** seluruh teks (kalimat disorot saat dibacakan; kata bisa diketuk; kecepatan 0,6–1).
2. **Baca & Koreksi**: anak membaca keras, `SpeechRecognition` (en-US) menilai tiap kata (hijau ≥ 85, kuning 60–84,
   merah < 60); dicatat bila dibaca sampai habis, syarat **≥ 75%**. Kata yang lemah bisa didengar/diucapkan ulang.
3. **5 sub level**, 10 soal: kosakata = Kenali · Dengar · Situasi · Lengkapi & susun · Ucapkan; pola = Pilih bentuk ·
   Benar atau salah · Dengar · Susun kalimat · Ucapkan; bacaan = Kosakata · Dengar & pahami · Urutkan · Pemahaman ·
   Ucapkan kalimat. Nilai = benar pada percobaan pertama; yang salah diulang dengan soal lain tanpa menambah nilai.
   Sub level berikutnya terbuka bila **≥ 80%**. Ucapan kata lulus ≥ 70; kalimat lulus bila kata terlewat ≤ 20%.

**Ilustrasi** (12 Okt 2026, `ilustrasi-inggris.js`, disalin dari English Reading): 18 level kosakata punya gambar bantu
interaktif di layar Dengar & Baca — jam (jarum bergerak, past/to), pekan, kalender, toko sekolah (struk & kembalian),
anggota tubuh, pohon keluarga, denah rumah, preposisi (bola & kotak), palet warna, peta (rute), dan kisi ikon. Ketuk
bagian gambar → kalimatnya tampil dan dibacakan. Level berikon juga mendapat soal bergambar ("Gambar ini dalam bahasa
Inggris adalah …") di level 1–3 dan sub level Kenali. Data `ilustrasi`/`ikon`/`catatanIlus` ikut disalin `salin-inggris.js`.

Pengaturan orang tua (`S.atur.ingDengar/ingBaca/ingUcap/ingSyarat`, bawaan nyala): wajib dengar, wajib Baca & Koreksi,
sub level Ucapkan pakai mikrofon (mati = mengetik/menyusun), akurasi minimal Baca & Koreksi (`ingBacaMin`, 50–95%, bawaan 75%), dan Level 1 baru terbuka setelah 5 sub level tuntas (hanya
misi yang belum dimulai). Tanpa suara/mikrofon di peramban, langkah itu dilewati otomatis. Kemajuan di `S.ing[idMisi]`
(`d`, `dh`, `b`, `s[5]`), ikut tersinkron (gabung = nilai terbesar). Pos 7 "Teks Pendek" = Tahap 2 English Reading
(3 pola + 7 bacaan), disalin oleh `node alat/salin-inggris.js`.

## Level 10 Matematika & Bahasa Indonesia (17 Okt 2026)

Level 10 Matematika dan Bahasa Indonesia dinilai terlalu sulit untuk anak SD. Sejak 17 Okt 2026 `daftarMisi` (soal/inti.js) mengisi Level 10
misi Matematika dan Bahasa Indonesia dengan gabungan cetakan Level 8 dan 9 (`tingkat[10] = [...tingkat[8], ...tingkat[9]]`); cetakan Level 10
lama tetap ada di berkas soal tetapi tidak dipakai. Bahasa Inggris tidak berubah.

## Materi & pembahasan bertahap Matematika (12 Okt 2026)

- **📖 Pelajari dulu** (kartu di jalur setiap misi Matematika → layar `materi`, `materi.js`): teori singkat bergambar,
  2–3 contoh soal yang langkahnya dibuka satu per satu, dan contoh acak dari bank soal. Isinya di
  `soal/materi-bil.js`, `materi-alj.js`, `materi-ukr.js`, `materi-dat.js` (`MATERI[idMisi] = { ringkas, contoh }`).
- **Pembahasan langkah demi langkah** setelah menjawab, benar maupun salah: setiap cetakan soal Matematika punya
  `langkah` (larik HTML, butir terakhir = jawaban). `bentukTKA` ikut membawa/menyusun `langkah` untuk bentuk pg, bs, pgk.
  Ditampilkan juga di pembahasan mode ujian, Pos Tes, dan contoh di halaman Orang Tua. Belum lulus level → tombol
  "Pelajari materinya dulu".
- Pemeriksa: `node alat/cek-langkah.js [bil|alj|ukr|dat] [sampel]` (langkah ada, tag seimbang, materi lengkap).

## Pos TKA & Rencana Belajar (12 Okt 2026)

- **Pos TKA** (`postes.js`): pos terakhir Pulau Matematika dan Bahasa Indonesia (mapel TKA SD/MI), 10 paket
  Simulasi TKA per mapel. Acuan kerangka asesmen TKA SD/MI (Perkaban BSKAP No. 047/H/AN/2025): 30 soal, 75 menit;
  pilihan ganda, PG kompleks, benar–salah (tanpa isian). Elemen & jumlah soal di `KISI_TKA`/`BOBOT_TES`, tingkat di
  `LEVEL_TKA` (6 mudah, 8 sedang, 12 setara TKA, 4 HOTS), sasaran bentuk di `BENTUK_TKA`. Soal tiap paket tetap (benih
  acak dari id paket) supaya nilai bisa dibandingkan. Selalu terbuka. Nilai 70+ = tuntas (piala perak); kesepuluh
  paket tuntas = piala emas "Juara Simulasi TKA". Bahasa Inggris tidak mendapat Pos TKA (tidak diujikan di TKA SD).
- **Rencana Belajar** (`rencana.js`, tab 📅 Rencana + kartu "Target hari ini" di beranda): dari tanggal TKA dan
  pengaturan orang tua (menit per hari, hari belajar, hari simulasi) disusun target level harian Matematika & Bahasa
  Indonesia, jadwal 20 paket simulasi menjelang TKA, dan H-1 rehat. Disusun ulang setiap hari dari kemajuan nyata
  (hari terlewat dibagi ke hari berikutnya); tugas hari ini dibekukan di `S.rencanaHari` (lokal). Tampilan: hitung
  mundur & cincin kesiapan, status sesuai jadwal (`S.rencanaAwal`), target hari ini (tercentang otomatis), garis waktu
  fase, minggu ini, kalender belajar (dilipat per bulan), dan ringkasan.
- **Dasbor Ortu · Target vs kemajuan nyata** (`htmlRencanaOrtu`): target sampai hari ini vs yang dikerjakan (level TKA,
  tugas Bahasa Inggris), status, kesiapan, dan catatan 14 hari (`S.rencanaCatatan`: target & dikerjakan per hari,
  dicatat saat aplikasi dibuka; ikut tersinkron, digabung per tanggal). Pilihan libur & mode digabung menurut
  `S.waktu.rencana` (yang terbaru menang). Garis waktu TKA dan program Bahasa Inggris dipisah menjadi dua kartu.
- **Tabungan belajar** (kartu 💰 di Rencana): kelebihan dari jadwal (`statusJadwal().selisih`) diserahkan ke anak —
  🌴 pilih hari libur (`S.liburPilihan`, 14 hari ke depan; hari itu tanpa target) atau 🚀 mode percepat
  (`S.rencanaMode`: target harian awal dipertahankan, materi selesai lebih cepat). Bawaan: kelebihan meringankan target.
- **Bahasa Inggris dalam rencana** (opsional, program belajar jangka panjang): `S.atur.ingTarget` (target selesai; boleh
  sesudah TKA, bertahun-tahun — rentang rencana sampai tanggal paling akhir, juga tanpa tanggal TKA),
  `ingHari` (hari latihan), `ingSampai` (cakupan: Dengar & Baca saja / + Level 1–5 / semua level). Sub level Dengar & Baca
  dihitung 2 tugas. Dijadwalkan lebih dulu, tetapi selama materi TKA masih ada paling banyak separuh waktu hari itu;
  bila tidak muat, ringkasan memberi perkiraan selesai dan menit yang dibutuhkan.

## Tugas ekstra & Pos Tes Penguatan dari orang tua (23 Des 2026)

- **➕ Tugas ekstra** (mode ketiga di kartu Tabungan belajar, PIN orang tua di HP anak, berlaku 10 menit): pilih Ekstra
  Matematika / B. Indonesia / B. Inggris, ketuk tanggal; **➕ Tambah** (+1, paling banyak 3) atau **➖ Kurangi** (−1, sampai 0 = batal). Boleh di hari libur dan (sejak 26 Des 2026) di hari tes;
  tidak di hari rehat dan hari TKA. `S.ekstraPilihan[tgl] = { mtk, bin, big, t }`. Di `buatRencana` diambil dari antrean pelajaran itu **di atas**
  jatah harian (tugas harian tetap); antrean habis → tugas "ulangi materi yang lemah" (`ulang` + `pl`). Butir ekstra
  ditandai `ek: 1` oleh `tandaiEkstra` (n unit terakhir per pelajaran, juga sesudah `susunTugasHari`); level yang lulus
  sebagai tugas ekstra dicatat `ek: 1` di `S.log`.
- **💪 Pos Tes Penguatan** (Rencana → Kalender belajar → ketuk tanggal → pilih pelajaran; PIN): 15 soal · 40 menit dari
  `fokusKhusus(pl)` (kesulitan.js: titik lemah, soal salah, akurasi rendah), dipilih saat anak mulai. `S.tesKhusus[tgl] =
  { pl, t }` (`hapus: 1` = batal); id tes `khusus-<tgl>` diselesaikan `cariTes` → `tesKhusus`; hasil di `S.posTes` + `pl`,
  `misi`. Tanpa piala, tanpa Sesi tambahan/tes ulang, tidak masuk `aturTes`. Terlewat → bisa dikerjakan dari kartu Jadwal
  tes sampai 7 hari.
- Sinkron: kedua data digabung **per tanggal** (`t` terbaru menang). Dasbor Ortu: "👨‍👩‍👧 Tugas dari orang tua" dan tanda
  ➕/💪 di catatan 14 hari (`rencanaCatatan[tgl].e = [jumlah, selesai]`, `.k = [pl, nilai|-1]`), Aktivitas terakhir
  memuat hasil semua tes, kartu 💪 Pos Tes Penguatan di Pos Tes. "Di mana anak kesulitan" diberi kotak **Cara membaca**
  (arti akurasi, warna batang merah < 60% / kuning 60–74% / hijau ≥ 75%, label) dan **Artinya/Saran** per baris.

## Perkiraan selesai (25 Des 2026)

Kartu **🏁 Perkiraan selesai** di Dasbor Ortu (`obPerkiraan` di dasbor.js, sesudah Perlu perhatian): dari `buatRencana()` hari
ini, tanggal tugas terakhir tiap pelajaran; Matematika/B. Indonesia: level yang tidak muat sebelum TKA = sisa − terjadwal;
Bahasa Inggris: `r.ing.selesai` (merata sampai target) dan `r.ing.perkiraan` (jatah penuh). Pembanding tanpa tugas ekstra &
percepatan mulai hari ini → "menghemat N level". Asumsi: anak tepat sesuai target harian.

## Pos 5 Matematika · Rasio & Skala (26 Des 2026)

`soal/rasio.js` (dimuat sesudah `soal/data.js`, jadi misi `r1` paling akhir di antrean rencana Matematika): `POS.push({ id: "rsi",
no: 5, tes: false })`, misi `r1` "Perbandingan (rasio) & skala" 10 level + `MATERI.r1`. `tes: false` → tanpa Pos Tes dan tidak
ikut diuji Pos Tes lain (`POS_TES` menyaring). Paket Simulasi TKA (dan Simulasi TKA Harian) memakai `posTKA(pl)` = pos di
`KISI_TKA`, sehingga soal paket bertanda benih tetap tidak berubah. Total level TKA menjadi 300 (Matematika 210).

## Target vs kemajuan nyata berbasis catatan harian (26 Des 2026)

Dulu: Target = kemajuan sampai awal hari ini (dari titik awal `S.rencanaAwal` + potret `rencanaHari.awal`) + tugas hari ini;
beberapa kali bergeser karena potret itu harus sama di semua perangkat. Kini (`rencana.js`, sesudah `catatHarian`):
- `S.rencanaCatatan[tgl]` menyimpan juga `l` (butir level/sub level daftar hari itu), `tk`/`ig` = `[target, selesai, baru]`
  (level TKA; tugas B. Inggris, sub level = 2) dan `d` (butir selesai). `hitungHari(tgl, l)` menghitung dari `S.log`/`S.logIng`
  (lulus sampai akhir hari itu; "baru" = pertama kali lulus hari itu, termasuk di luar daftar); hari ini juga dari keadaan level.
- `gabungCatatan` (dipakai juga di `gabungKemajuan`): angka selesai/baru diambil yang terbesar, tidak bisa mundur.
  `perbaruiCatatanLalu` menghitung ulang 7 hari terakhir dari riwayat yang baru tiba lewat sinkron. Disimpan 400 hari.
- `rekapTarget()` = jumlah sejak catatan pertama bertanda `l` (Nyata per hari = maks(selesai, baru)); hari belajar tanpa
  catatan = target rata-rata, 0 selesai. `kartuTarget` memberi label keadaan hari ini (`kurangTeks` untuk sub level).
- `statusJadwal` (titik awal) tetap untuk status jadwal di Beranda/Tabungan/laporan.

## Strategi rencana "Utamakan TKA" (25 Des 2026)

`S.atur.strategi` = `"seimbang"` (bawaan) | `"tka"` (Pengaturan → Strategi rencana; ikut `aturRencana()` sehingga daftar hari
ini disusun ulang saat diganti). Pada `"tka"`:
- `aturTes(..., {kap, total})` memperkirakan hari materi TKA habis dengan jatah `kap − 1` (atau `kap` bila belum habis H-14).
  Bila habis paling lambat H-7, paket simulasi tidak dipasang di slot akhir pekan; `target = per`, tanpa cadangan ulang.
- `buatRencana`: materi TKA diisi lebih dulu (`isiTKA`), lalu `simHarian()`: setiap hari belajar sesudah hari terakhir materi
  sampai sebelum TKA (kecuali hari Sesi tambahan) menjadi `sim`, bergantian mtk/bin: paket resmi yang belum tuntas dulu
  (yang diulang menunggu 7 hari), lalu **Simulasi TKA Harian** `latsim-<pl>-<tgl>` (postes.js `tesLatihan`: 30 soal baru dari
  benih id, tanpa piala/Sesi tambahan). Bahasa Inggris hanya memakai sisa waktu (`capIng`), dan sesudah TKA seluruh kapasitas
  (tanpa batas kumulatif merata). Hasil: `r.strategi`, `r.harian = {mulai, n, simLebih}`.
- Titik awal "sesuai jadwal" (`S.rencanaAwal`) TIDAK dibuat ulang saat strategi diganti, dan `statusJadwal` sama untuk
  kedua strategi. (Versi pertama membuatnya ulang; karena sinkron memilih titik awal paling awal, tiap perangkat membuatnya
  ulang terus dengan kemajuan saat itu sehingga "Nyata" di Target vs kemajuan nyata selalu 0 level. Diperbaiki 25 Des 2026.)
- Kartu Perkiraan selesai: baris pembanding dengan strategi lain.

## Membatalkan hasil tes salah kirim (24 Des 2026)

- Dasbor Ortu → Pos Tes & Simulasi TKA → **🗂️ Hasil tes terbaru** (10 terakhir) → **Batalkan**. `S.tesBatal["<idTes>|<t>"]`
  (ikut sinkron, digabung); `bersihkanBatal` membuang hasil itu dari `S.posTes` dan soal salahnya dari `S.salah`, juga saat
  `gabungKemajuan`, sehingga tidak kembali dari perangkat lain. `riwayatTes` ikut menyaring. Koin & piala tidak diubah.
- Mengumpulkan tes dengan lebih dari separuh soal kosong: harus mengetik **KUMPUL** ("Periksa lagi" jadi tombol pertama).

## Panduan (15 Okt 2026)

- Tombol **📘 Panduan** di kepala halaman (semua layar berkepala, tanpa PIN) dan kartu di layar sambutan membuka
  `Panduan_Petualangan_TKA_SD.pdf` (dibuka di browser) dan `Panduan_Petualangan_TKA_SD.docx` (diunduh), seperti tombol
  Panduan di Matematika Dasar / English Reading. Isinya: mengenal aplikasi, memulai (HP anak/ortu, Kode Anak), cara
  bermain, Rencana Belajar, cara membaca Dasbor Ortu, Materi & Level Soal, Pengaturan, dan "dari data ke tindakan".
- Kedua berkas dibuat dari **satu sumber** `alat/buat-panduan.js` (isi di larik `ISI`). Bila tampilan/aturan berubah, ubah
  isinya lalu jalankan: `npm i --no-save --no-package-lock docx@9` (sekali) dan `node alat/buat-panduan.js`. PDF dicetak
  Chrome/Edge tanpa jendela (variabel `CHROME` bila lokasinya lain). PIN orang tua sengaja **tidak** ditulis di panduan.

## Database (Supabase sendiri, sejak 11 Okt 2026)

- Proyek Supabase: `gwanpjezsokmxulebing` (alamat & kunci publik di `config.js`; kunci publik memang boleh terlihat).
- Isi database ada di `database/migrations/` (urut nama berkas): tabel `pts_anak` + fungsi `pts_buat/ambil/simpan/hapus`,
  dan `pts_ping` untuk penjaga. Hanya PostgreSQL biasa (tanpa fitur khusus Supabase), jadi bisa pindah ke server lain.
- **11 Okt 2026**: isi database sempat terhapus (skrip pembersih Tryout terjalankan di proyek ini) lalu dipasang ulang.
  Baris `pts_anak` lama hilang; perangkat anak yang membawa Kode Anak lama mengirim ulang kemajuannya otomatis
  (`pts_pulihkan`, dipanggil `sinkronkan()` bila `pts_ambil` menjawab "tidak ditemukan").
- **Menerapkan migrasi baru**: buka Supabase → SQL Editor → New query → tempel isi berkas → Run.
- **Penjaga**: `.github/workflows/jaga-supabase.yml` memanggil `pts_ping` tiap 3 hari agar proyek gratis tidak dijeda.
  Bila gagal, GitHub mengirim surel; periksa apakah proyek Supabase sedang dijeda (Restore).
- **Rahasia**: kunci `sb_secret_…` dan sandi database **jangan** ditaruh di repo atau dikirim lewat chat. `.env` dan
  `.pindah/` (berisi data anak) sudah diabaikan git.

## Pindah akun (11 Okt 2026)

Dulu menumpang di database Tryout dan repo `smapmerdekasoreang99-star/game_tka_sd`; sekarang di repo
`mohamadgunawan89-ops/petualangan_sd` dan Supabase sendiri. Data Kode Anak lama ikut dipindah. Karena alamat situs
berubah, kemajuan di perangkat (localStorage) tidak ikut: anak membuka situs baru → **🔗 Masukkan Kode Anak lain** →
ketik Kode Anaknya, dan kemajuan dari server muncul kembali.

Situs lama (`smapmerdekasoreang99-star.github.io/game_tka_sd/`) sempat menjadi halaman pengalih yang membawa
kemajuan perangkat lewat `#pindah=…` (diterima `terimaPindahan()` di `app.js`); repo lama **dihapus 11 Okt 2026**,
jadi alamat lama tidak ada lagi. `terimaPindahan()` boleh dibuang kapan saja. Folder ini kini di
`C:\Development\petualangan_sd`, `origin` = repo baru (`git push` biasa).

Bila suatu saat pindah lagi: jalankan semua berkas `database/migrations/` di server baru, salin isi tabel `pts_anak`,
ganti `url`/`key` di `config.js`, dan ganti alamat di `jaga-supabase.yml`.

## Mengerjakan di komputer

Folder ini proyek tersendiri (buka foldernya langsung di VS Code). Materi Bahasa Inggris disalin dari English Reading:
`node alat/salin-inggris.js <folder English_Reading>`.
