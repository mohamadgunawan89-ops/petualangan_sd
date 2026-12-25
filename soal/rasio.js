/* Pos 5 Matematika — Rasio & Skala (26 Des 2026)
   ---------------------------------------------------------------
   Misi r1 "Perbandingan (rasio) & skala": menulis & menyederhanakan rasio, rasio senilai, mencari bagian bila
   jumlah/selisih diketahui, perbandingan senilai dalam soal cerita, skala peta & denah, sampai soal bertingkat.
   Rasio tidak tercantum tegas di kisi-kisi TKA SD (ada di TKA SMP), tetapi sering muncul di soal latihan SD dan ASAS.
   Dimuat SESUDAH berkas soal lain sehingga misi ini paling akhir di antrean rencana Matematika.
   Pos ini tanpa Pos Tes (tes: false) dan tidak ikut paket Simulasi TKA (paketnya memakai pos di KISI_TKA),
   sehingga soal paket yang sudah dikerjakan tidak berubah. */
"use strict";

POS.push({ id: "rsi", pulau: "mtk", no: 5, judul: "Rasio & Skala", ikon: "🍫", ket: "Perbandingan, rasio senilai, skala peta", tes: false });

(() => {
  /* rasio paling sederhana p : q (p ≠ q); kecil = p < q */
  const rpk = (kecil, maks = 9) => { let p, q; do { p = acak(1, maks); q = acak(1, maks); } while (p === q || fpb(p, q) !== 1 || (kecil && p > q)); return [p, q]; };
  const PASANG = [["apel", "jeruk", "buah"], ["kelereng merah", "kelereng biru", "butir"], ["buku cerita", "buku pelajaran", "buah"], ["ayam", "bebek", "ekor"],
    ["pensil", "pulpen", "batang"], ["kambing", "sapi", "ekor"], ["bunga mawar", "bunga melati", "tangkai"], ["kue cokelat", "kue keju", "potong"]];
  const EMO = [["🔴", "bola merah", "🔵", "bola biru"], ["🍎", "apel", "🍊", "jeruk"], ["⭐", "bintang", "❤️", "hati"], ["🐔", "ayam", "🦆", "bebek"]];
  const dua = () => { const x = nama(); let y; do y = nama(); while (y === x); return [x, y]; };
  const rp = n => "Rp" + fmt(n);
  const SKALA_PETA = [100000, 200000, 250000, 500000, 1000000, 1500000, 2000000];
  const bagian = (p, q, k, a, b) => [`Jumlah bagian = ${p} + ${q} = ${p + q}.`, `1 bagian = ${fmt((p + q) * k)} : ${p + q} = ${fmt(k)}.`];

  daftarMisi("rsi", "r1", "Perbandingan (rasio) & skala", "🍫", {
    1: [
      () => { const [a, b] = pilih(PASANG), [p, q] = [acak(2, 12), acak(2, 12)]; if (p === q) return isian(`Ada 3 ${a} dan 5 ${b}. Perbandingan banyak ${a} dan ${b} adalah 3 : …`, 5, { bahas: "3 : 5.", langkah: [`Banyak ${a} ditulis dulu, lalu banyak ${b}: 3 : 5.`, bJwb(5)] });
        return isian(`Ada ${p} ${a} dan ${q} ${b}. Perbandingan banyak ${a} dan ${b} adalah ${p} : …`, q, { petunjuk: "Urutan perbandingan mengikuti urutan dalam kalimat.", bahas: `${a} : ${b} = ${p} : ${q}.`,
          langkah: [`Perbandingan "${a} dan ${b}" ditulis banyak ${a} : banyak ${b}.`, `Banyak ${a} = ${p}, banyak ${b} = ${q}, jadi ${p} : ${q}.`, bJwb(q)] }); },
      () => { const [a, b] = pilih(PASANG); let p, q; do { p = acak(2, 12); q = acak(2, 12); } while (p === q);
        return isian(`Ada ${p} ${a} dan ${q} ${b}. Perbandingan banyak <b>${b}</b> dan <b>${a}</b> adalah … : ${p}`, q, { petunjuk: `Yang disebut lebih dulu (${b}) ditulis di depan.`, bahas: `${b} : ${a} = ${q} : ${p}.`,
          langkah: [`Hati-hati dengan urutan: yang ditanya ${b} dulu, baru ${a}.`, `Banyak ${b} = ${q}, banyak ${a} = ${p}, jadi ${q} : ${p}.`, bJwb(q)] }); },
      () => { const [e1, n1, e2, n2] = pilih(EMO); let p, q; do { p = acak(2, 7); q = acak(2, 7); } while (p === q);
        const deret = kocok([...Array(p).fill(e1), ...Array(q).fill(e2)]).join(" ");
        return isian(`<div style="font-size:28px;line-height:1.5">${deret}</div>Perbandingan banyak ${n1} dan ${n2} adalah … : ${q}`, p, { petunjuk: `Hitung ${n1} dulu.`, bahas: `${n1} = ${p}, ${n2} = ${q}, jadi ${p} : ${q}.`,
          langkah: [`Hitung ${e1} (${n1}): ada ${p}.`, `Hitung ${e2} (${n2}): ada ${q}.`, `Perbandingan ${n1} dan ${n2} = ${p} : ${q}.`, bJwb(p)] }); },
      () => { const n = acak(20, 36), l = acak(8, n - 8);
        return isian(`Di sebuah kelas ada ${n} siswa. Sebanyak ${l} siswa laki-laki, sisanya perempuan. Perbandingan banyak siswa laki-laki dan perempuan adalah ${l} : …`, n - l,
          { petunjuk: "Cari dulu banyak siswa perempuan.", bahas: `Perempuan = ${n} − ${l} = ${n - l}, jadi ${l} : ${n - l}.`,
            langkah: [`Siswa perempuan = ${n} − ${l} = ${n - l}.`, `Laki-laki : perempuan = ${l} : ${n - l}.`, bJwb(n - l)] }); },
    ],
    2: [
      () => { const [p, q] = rpk(), k = acak(2, 9);
        return isian(`${p * k} : ${q * k} jika disederhanakan menjadi ${p} : …`, q, { petunjuk: `Bagi kedua angka dengan FPB-nya.`, bahas: `FPB ${p * k} dan ${q * k} = ${k}. ${p * k} : ${k} = ${p}, ${q * k} : ${k} = ${q}.`,
          langkah: [`Cari FPB dari ${p * k} dan ${q * k}: ${k}.`, `Bagi keduanya dengan ${k}: ${p * k} : ${k} = ${p} dan ${q * k} : ${k} = ${q}.`, `Jadi ${p * k} : ${q * k} = ${p} : ${q}.`, bJwb(q)] }); },
      () => { const [p, q] = rpk(), k = acak(2, 9);
        return isian(`Bentuk paling sederhana dari ${p * k} : ${q * k} adalah … : ${q}`, p, { petunjuk: "Bagi kedua angka dengan bilangan yang sama sebesar mungkin.", bahas: `${p * k} : ${q * k} = ${p} : ${q} (dibagi ${k}).`,
          langkah: [`FPB dari ${p * k} dan ${q * k} adalah ${k}.`, `${p * k} : ${k} = ${p} dan ${q * k} : ${k} = ${q}.`, bJwb(p)] }); },
      () => { const [a, b] = pilih(PASANG), [p, q] = rpk(), k = acak(2, 6);
        return isian(`Ada ${p * k} ${a} dan ${q * k} ${b}. Perbandingan paling sederhana banyak ${a} dan ${b} adalah ${p} : …`, q, { petunjuk: "Tulis perbandingannya dulu, lalu sederhanakan.", bahas: `${p * k} : ${q * k} = ${p} : ${q}.`,
          langkah: [`Perbandingan ${a} dan ${b} = ${p * k} : ${q * k}.`, `Bagi keduanya dengan FPB-nya, yaitu ${k}: ${p} : ${q}.`, bJwb(q)] }); },
      () => { const [p, q] = rpk(), k = acak(2, 5) * 10;
        return isian(`Panjang pita merah ${p * k} cm dan panjang pita biru ${q * k} cm. Perbandingan paling sederhana panjang pita merah dan pita biru adalah ${p} : …`, q,
          { petunjuk: "Satuannya sudah sama (cm), jadi langsung sederhanakan.", bahas: `${p * k} : ${q * k} = ${p} : ${q} (dibagi ${k}).`,
            langkah: [`Pita merah : pita biru = ${p * k} : ${q * k}.`, `FPB-nya ${k}. Bagi keduanya: ${p} : ${q}.`, bJwb(q)] }); },
    ],
    3: [
      () => { const [p, q] = rpk(), k = acak(2, 8);
        return isian(`${p} : ${q} = ${p * k} : …`, q * k, { petunjuk: `${p} dikali berapa supaya menjadi ${p * k}?`, bahas: `${p} × ${k} = ${p * k}, jadi ${q} × ${k} = ${q * k}.`,
          langkah: [`${p} menjadi ${p * k}, artinya dikali ${k}.`, `Supaya senilai, ${q} juga dikali ${k}: ${q} × ${k} = ${q * k}.`, bJwb(q * k)] }); },
      () => { const [p, q] = rpk(), k = acak(2, 8);
        return isian(`${p} : ${q} = … : ${q * k}`, p * k, { petunjuk: `${q} dikali berapa supaya menjadi ${q * k}?`, bahas: `${q} × ${k} = ${q * k}, jadi ${p} × ${k} = ${p * k}.`,
          langkah: [`${q} menjadi ${q * k}, artinya dikali ${k}.`, `Angka depan juga dikali ${k}: ${p} × ${k} = ${p * k}.`, bJwb(p * k)] }); },
      () => { const [a, b] = pilih(PASANG), [p, q] = rpk();
        return isian(`Perbandingan banyak ${a} dan ${b} adalah ${p} : ${q}. Perbandingan banyak ${a} dan <b>jumlah seluruhnya</b> adalah ${p} : …`, p + q,
          { petunjuk: "Jumlah seluruhnya = jumlah semua bagian.", bahas: `Seluruhnya ${p} + ${q} = ${p + q} bagian, jadi ${p} : ${p + q}.`,
            langkah: [`${a} = ${p} bagian, ${b} = ${q} bagian.`, `Seluruhnya = ${p} + ${q} = ${p + q} bagian.`, `${a} : seluruhnya = ${p} : ${p + q}.`, bJwb(p + q)] }); },
      () => { const [a, b] = pilih(PASANG), [p, q] = rpk();
        return isianPc(`Perbandingan banyak ${a} dan ${b} adalah ${p} : ${q}. Bagian ${a} dari seluruhnya dalam bentuk pecahan adalah …`, p, p + q,
          { petunjuk: "Ketik misalnya 2/5. Penyebutnya = jumlah semua bagian.", bahas: `${a} = ${p} dari ${p + q} bagian = ${pc(p, p + q)}.`,
            langkah: [`Seluruhnya = ${p} + ${q} = ${p + q} bagian.`, `${a} = ${p} bagian dari ${p + q} bagian = ${pc(p, p + q)}.`, bJwb(pcT(p, p + q))] }); },
    ],
    4: [
      () => { const [a, b, s] = pilih(PASANG), [p, q] = rpk(false, 8), k = acak(2, 8);
        return isian(`Perbandingan banyak ${a} dan ${b} adalah ${p} : ${q}. Jika banyak ${a} ${p * k} ${s}, banyak ${b} adalah … ${s}.`, q * k,
          { satuan: s, petunjuk: `Cari dulu nilai 1 bagian.`, bahas: `1 bagian = ${p * k} : ${p} = ${k}; ${b} = ${q} × ${k} = ${q * k}.`,
            langkah: [`${a} = ${p} bagian = ${p * k} ${s}.`, `1 bagian = ${p * k} : ${p} = ${k}.`, `${b} = ${q} bagian = ${q} × ${k} = ${q * k} ${s}.`, bJwb(`${q * k} ${s}`)] }); },
      () => { const [a, b, s] = pilih(PASANG), [p, q] = rpk(false, 8), k = acak(2, 8);
        return isian(`Perbandingan banyak ${a} dan ${b} adalah ${p} : ${q}. Jika banyak ${b} ${q * k} ${s}, banyak ${a} adalah … ${s}.`, p * k,
          { satuan: s, petunjuk: `Cari dulu nilai 1 bagian.`, bahas: `1 bagian = ${q * k} : ${q} = ${k}; ${a} = ${p} × ${k} = ${p * k}.`,
            langkah: [`${b} = ${q} bagian = ${q * k} ${s}.`, `1 bagian = ${q * k} : ${q} = ${k}.`, `${a} = ${p} bagian = ${p} × ${k} = ${p * k} ${s}.`, bJwb(`${p * k} ${s}`)] }); },
      () => { const g = acak(2, 4), j = acak(3, 8), k = acak(2, 5), [hasil, bahan] = pilih([["gelas jus", "buah jeruk"], ["loyang kue", "butir telur"], ["porsi nasi goreng", "siung bawang putih"]]);
        return isian(`Untuk membuat ${g} ${hasil} diperlukan ${j} ${bahan}. Untuk membuat ${g * k} ${hasil} diperlukan … ${bahan}.`, j * k,
          { petunjuk: `${g * k} ${hasil} itu berapa kali lipat dari ${g}?`, bahas: `${g * k} : ${g} = ${k} kali, jadi ${j} × ${k} = ${j * k}.`,
            langkah: [`${g * k} ${hasil} = ${k} kali lipat dari ${g} ${hasil} (${g * k} : ${g} = ${k}).`, `Bahannya juga ${k} kali lipat: ${j} × ${k} = ${j * k} ${bahan}.`, bJwb(j * k)] }); },
      () => { const n = acak(2, 5), h = acak(2, 9) * 500, m = acak(n + 1, 12), [brg] = pilih([["pensil"], ["buku tulis"], ["penghapus"], ["roti"]]);
        return isian(`Harga ${n} ${brg} ${rp(h * n)}. Dengan harga yang sama, harga ${m} ${brg} adalah Rp…`, h * m,
          { petunjuk: "Cari dulu harga 1 barang.", bahas: `Harga 1 ${brg} = ${rp(h * n)} : ${n} = ${rp(h)}; ${m} × ${rp(h)} = ${rp(h * m)}.`,
            langkah: [`Harga 1 ${brg} = ${fmt(h * n)} : ${n} = ${rp(h)}.`, `Harga ${m} ${brg} = ${m} × ${fmt(h)} = ${rp(h * m)}.`, bJwb(rp(h * m))] }); },
    ],
    5: [
      () => { const [a, b, s] = pilih(PASANG), [p, q] = rpk(false, 7), k = acak(2, 8);
        return isian(`Banyak ${a} dan ${b} berbanding ${p} : ${q}. Jumlah keduanya ${(p + q) * k} ${s}. Banyak ${b} adalah … ${s}.`, q * k,
          { satuan: s, petunjuk: "Jumlahkan bagiannya, lalu cari nilai 1 bagian.", bahas: `1 bagian = ${(p + q) * k} : ${p + q} = ${k}; ${b} = ${q} × ${k} = ${q * k}.`,
            langkah: [...bagian(p, q, k), `${b} = ${q} bagian = ${q} × ${k} = ${q * k} ${s}.`, bJwb(`${q * k} ${s}`)] }); },
      () => { const [a, b, s] = pilih(PASANG), [p, q] = rpk(false, 7), k = acak(2, 8);
        return isian(`Banyak ${a} dan ${b} berbanding ${p} : ${q}. Jumlah keduanya ${(p + q) * k} ${s}. Banyak ${a} adalah … ${s}.`, p * k,
          { satuan: s, petunjuk: "Jumlahkan bagiannya, lalu cari nilai 1 bagian.", bahas: `1 bagian = ${(p + q) * k} : ${p + q} = ${k}; ${a} = ${p} × ${k} = ${p * k}.`,
            langkah: [...bagian(p, q, k), `${a} = ${p} bagian = ${p} × ${k} = ${p * k} ${s}.`, bJwb(`${p * k} ${s}`)] }); },
      () => { const [x, y] = dua(), [p, q] = rpk(false, 7), k = acak(2, 15) * 1000;
        return isian(`Perbandingan uang ${x} dan ${y} adalah ${p} : ${q}. Jumlah uang mereka ${rp((p + q) * k)}. Uang ${y} adalah Rp…`, q * k,
          { petunjuk: "Cari nilai 1 bagian dulu.", bahas: `1 bagian = ${rp((p + q) * k)} : ${p + q} = ${rp(k)}; uang ${y} = ${q} × ${rp(k)} = ${rp(q * k)}.`,
            langkah: [`Jumlah bagian = ${p} + ${q} = ${p + q}.`, `1 bagian = ${fmt((p + q) * k)} : ${p + q} = ${rp(k)}.`, `Uang ${y} = ${q} bagian = ${q} × ${fmt(k)} = ${rp(q * k)}.`, bJwb(rp(q * k))] }); },
      () => { let p, q, k; do { [p, q] = rpk(true, 5); k = acak(1, 4); } while (q * k > 20 || p * k < 3); const x = nama();
        return isian(`Perbandingan umur ${x} dan kakaknya adalah ${p} : ${q}. Jumlah umur mereka ${(p + q) * k} tahun. Umur kakak ${x} adalah … tahun.`, q * k,
          { satuan: "tahun", petunjuk: "Jumlah bagian = jumlah umur mereka.", bahas: `1 bagian = ${(p + q) * k} : ${p + q} = ${k} tahun; kakak = ${q} × ${k} = ${q * k} tahun.`,
            langkah: [...bagian(p, q, k), `Umur kakak = ${q} bagian = ${q} × ${k} = ${q * k} tahun.`, bJwb(`${q * k} tahun`)] }); },
    ],
    6: [
      () => { const [a, b, s] = pilih(PASANG), [p, q] = rpk(true, 8), k = acak(2, 7);
        return isian(`Perbandingan banyak ${a} dan ${b} adalah ${p} : ${q}. Selisih banyak keduanya ${(q - p) * k} ${s}. Banyak ${b} adalah … ${s}.`, q * k,
          { satuan: s, petunjuk: "Selisih bagiannya = selisih banyaknya.", bahas: `Selisih bagian ${q} − ${p} = ${q - p}; 1 bagian = ${(q - p) * k} : ${q - p} = ${k}; ${b} = ${q} × ${k} = ${q * k}.`,
            langkah: [`Selisih bagian = ${q} − ${p} = ${q - p}.`, `${q - p} bagian = ${(q - p) * k} ${s}, jadi 1 bagian = ${(q - p) * k} : ${q - p} = ${k}.`, `${b} = ${q} × ${k} = ${q * k} ${s}.`, bJwb(`${q * k} ${s}`)] }); },
      () => { const S = pilih(SKALA_PETA), d = acak(2, 12), km = d * S / 100000;
        return isian(`Skala sebuah peta 1 : ${fmt(S)}. Jarak dua kota pada peta ${d} cm. Jarak sebenarnya kedua kota itu adalah … km.`, km,
          { satuan: "km", petunjuk: "Jarak sebenarnya = jarak peta × skala, lalu ubah cm ke km (1 km = 100.000 cm).", bahas: `${d} × ${fmt(S)} = ${fmt(d * S)} cm = ${fmt(km)} km.`,
            langkah: [`Skala 1 : ${fmt(S)} artinya 1 cm di peta = ${fmt(S)} cm sebenarnya.`, `Jarak sebenarnya = ${d} × ${fmt(S)} = ${fmt(d * S)} cm.`, `1 km = 100.000 cm, jadi ${fmt(d * S)} cm = ${fmt(km)} km.`, bJwb(`${fmt(km)} km`)] }); },
      () => { const S = pilih([50, 100, 200]), d = acak(3, 12), m = d * S / 100;
        return isian(`Pada denah rumah berskala 1 : ${S}, panjang sebuah kamar ${d} cm. Panjang kamar sebenarnya adalah … m.`, m,
          { satuan: "m", petunjuk: "Kalikan dengan skala, lalu ubah cm ke m (1 m = 100 cm).", bahas: `${d} × ${S} = ${fmt(d * S)} cm = ${fmt(m)} m.`,
            langkah: [`1 cm di denah = ${S} cm sebenarnya.`, `Panjang sebenarnya = ${d} × ${S} = ${fmt(d * S)} cm.`, `${fmt(d * S)} cm = ${fmt(m)} m.`, bJwb(`${fmt(m)} m`)] }); },
      () => { const [p, q] = rpk(), k = acak(2, 6), benar = `${p * k} : ${q * k}`;
        return pg(`Perbandingan yang <b>senilai</b> dengan ${p} : ${q} adalah …`, benar, [`${p + k} : ${q + k}`, `${q * k} : ${p * k}`, `${p * k} : ${q * k + 1}`],
          { petunjuk: "Rasio senilai: kedua angka dikali (atau dibagi) bilangan yang SAMA, bukan ditambah.", bahas: `${p} × ${k} = ${p * k} dan ${q} × ${k} = ${q * k}, jadi ${benar}.`,
            langkah: ["Rasio senilai didapat dengan mengalikan kedua angka dengan bilangan yang sama.", `${p} : ${q} → (× ${k}) → ${benar}.`, `${p + k} : ${q + k} salah karena ditambah, bukan dikali; ${q * k} : ${p * k} urutannya terbalik.`, bJwb(benar)] }); },
    ],
    7: [
      () => { const S = pilih(SKALA_PETA), d = acak(2, 15), km = d * S / 100000;
        return isian(`Jarak sebenarnya kota A ke kota B ${fmt(km)} km. Pada peta berskala 1 : ${fmt(S)}, jarak kedua kota itu adalah … cm.`, d,
          { satuan: "cm", petunjuk: "Ubah km ke cm dulu, lalu bagi dengan skala.", bahas: `${fmt(km)} km = ${fmt(km * 100000)} cm; ${fmt(km * 100000)} : ${fmt(S)} = ${d} cm.`,
            langkah: [`${fmt(km)} km = ${fmt(km)} × 100.000 = ${fmt(km * 100000)} cm.`, `Jarak peta = jarak sebenarnya : skala = ${fmt(km * 100000)} : ${fmt(S)} = ${d} cm.`, bJwb(`${d} cm`)] }); },
      () => { const S = pilih(SKALA_PETA), d = acak(2, 12), km = d * S / 100000;
        return isian(`Jarak dua kota pada peta ${d} cm, sedangkan jarak sebenarnya ${fmt(km)} km. Skala peta itu adalah 1 : …`, S,
          { petunjuk: "Skala = jarak peta : jarak sebenarnya (satuannya harus sama, cm).", bahas: `${fmt(km)} km = ${fmt(km * 100000)} cm; ${fmt(km * 100000)} : ${d} = ${fmt(S)}.`,
            langkah: [`Samakan satuan: ${fmt(km)} km = ${fmt(km * 100000)} cm.`, `${d} cm di peta mewakili ${fmt(km * 100000)} cm, jadi 1 cm mewakili ${fmt(km * 100000)} : ${d} = ${fmt(S)} cm.`, `Skalanya 1 : ${fmt(S)}.`, bJwb(`1 : ${fmt(S)}`)] }); },
      () => { const [x, y] = dua(), [p, q] = rpk(true, 7), k = acak(2, 12) * 1000;
        return isian(`Perbandingan tabungan ${x} dan ${y} adalah ${p} : ${q}. Jumlah tabungan mereka ${rp((p + q) * k)}. Selisih tabungan mereka adalah Rp…`, (q - p) * k,
          { petunjuk: "Cari 1 bagian, lalu kalikan dengan selisih bagian.", bahas: `1 bagian = ${rp(k)}; selisih = (${q} − ${p}) × ${rp(k)} = ${rp((q - p) * k)}.`,
            langkah: [`Jumlah bagian = ${p} + ${q} = ${p + q}; 1 bagian = ${fmt((p + q) * k)} : ${p + q} = ${rp(k)}.`, `Selisih bagian = ${q} − ${p} = ${q - p}.`, `Selisih tabungan = ${q - p} × ${fmt(k)} = ${rp((q - p) * k)}.`, bJwb(rp((q - p) * k))] }); },
      () => { const r = acak(8, 15), l = acak(2, 6), l2 = acak(l + 1, 12);
        return isian(`Sebuah mobil menghabiskan ${l} liter bensin untuk menempuh jarak ${r * l} km. Untuk menempuh jarak ${r * l2} km, bensin yang diperlukan adalah … liter.`, l2,
          { satuan: "liter", petunjuk: "Cari dulu jarak yang ditempuh dengan 1 liter.", bahas: `1 liter = ${r * l} : ${l} = ${r} km; ${r * l2} : ${r} = ${l2} liter.`,
            langkah: [`1 liter bensin untuk ${r * l} : ${l} = ${r} km.`, `Untuk ${r * l2} km: ${r * l2} : ${r} = ${l2} liter.`, bJwb(`${l2} liter`)] }); },
    ],
    8: [
      () => { const [p, q, r] = kocok([1, 2, 3, 4, 5]).slice(0, 3), k = acak(2, 6), T = (p + q + r) * k;
        return isian(`Kelereng merah, biru, dan hijau di dalam kotak berbanding ${p} : ${q} : ${r}. Jumlah seluruh kelereng ${T} butir. Banyak kelereng biru adalah … butir.`, q * k,
          { satuan: "butir", petunjuk: "Jumlahkan ketiga bagian.", bahas: `Jumlah bagian ${p + q + r}; 1 bagian = ${T} : ${p + q + r} = ${k}; biru = ${q} × ${k} = ${q * k}.`,
            langkah: [`Jumlah bagian = ${p} + ${q} + ${r} = ${p + q + r}.`, `1 bagian = ${T} : ${p + q + r} = ${k} butir.`, `Kelereng biru = ${q} bagian = ${q} × ${k} = ${q * k} butir.`, bJwb(`${q * k} butir`)] }); },
      () => { const S = pilih([100, 200, 500]), pd = acak(3, 8), ld = acak(2, pd - 1), P = pd * S / 100, L = ld * S / 100, luas = bulat(P * L);
        return pg(`Sebuah kebun berbentuk persegi panjang digambar pada denah berskala 1 : ${S} dengan ukuran ${pd} cm × ${ld} cm. Luas kebun sebenarnya adalah …`, `${fmt(luas)} m²`,
          [...new Set([pd * ld * S / 10000, 2 * (P + L), luas * 10, luas / 10, P + L].map(v => bulat(v)))].filter(v => v > 0 && v !== luas).slice(0, 3).map(v => `${fmt(v)} m²`),
          { petunjuk: "Ubah panjang dan lebar ke ukuran sebenarnya DULU, baru hitung luasnya.", bahas: `Panjang ${fmt(P)} m, lebar ${fmt(L)} m; luas = ${fmt(P)} × ${fmt(L)} = ${fmt(luas)} m².`,
            langkah: [`Panjang sebenarnya = ${pd} × ${S} = ${fmt(pd * S)} cm = ${fmt(P)} m.`, `Lebar sebenarnya = ${ld} × ${S} = ${fmt(ld * S)} cm = ${fmt(L)} m.`, `Luas = ${fmt(P)} × ${fmt(L)} = ${fmt(luas)} m².`,
              "Hati-hati: luas di denah tidak boleh hanya dikali skala satu kali.", bJwb(`${fmt(luas)} m²`)] }); },
      () => { const [p, q] = rpk(true, 7), k = acak(2, 6), T = (p + q) * k;
        return bs(`Perbandingan banyak siswa laki-laki dan perempuan di kelas 6 adalah ${p} : ${q}. Jumlah siswa kelas 6 ada ${T} anak. Tentukan benar atau salah setiap pernyataan berikut.`, [
          { t: `Banyak siswa laki-laki ${p * k} anak.`, b: true },
          { t: `Siswa perempuan ${(q - p) * k} anak lebih banyak daripada siswa laki-laki.`, b: true },
          { t: `Perbandingan siswa perempuan dan seluruh siswa adalah ${q} : ${p}.`, b: false },
          { t: `Banyak siswa perempuan ${q * k + p} anak.`, b: false }],
          { petunjuk: "Cari nilai 1 bagian dulu.", bahas: `1 bagian = ${T} : ${p + q} = ${k}; laki-laki ${p * k}, perempuan ${q * k}, selisih ${(q - p) * k}; perempuan : seluruh = ${q} : ${p + q}.`,
            langkah: [...bagian(p, q, k), `Laki-laki = ${p} × ${k} = ${p * k}; perempuan = ${q} × ${k} = ${q * k}.`, `Selisih = ${q * k} − ${p * k} = ${(q - p) * k}.`, `Perempuan : seluruh = ${q} : ${p + q}, bukan ${q} : ${p}.`] }); },
      () => { const [x, y] = dua(), [p, q] = rpk(true, 7), k = acak(2, 10) * 1000;
        return isian(`Perbandingan uang ${x} dan ${y} adalah ${p} : ${q}. Uang ${y} ${rp((q - p) * k)} lebih banyak daripada uang ${x}. Jumlah uang mereka adalah Rp…`, (p + q) * k,
          { petunjuk: "Selisih bagian → nilai 1 bagian → jumlah bagian.", bahas: `1 bagian = ${rp((q - p) * k)} : ${q - p} = ${rp(k)}; jumlah = ${p + q} × ${rp(k)} = ${rp((p + q) * k)}.`,
            langkah: [`Selisih bagian = ${q} − ${p} = ${q - p}.`, `1 bagian = ${fmt((q - p) * k)} : ${q - p} = ${rp(k)}.`, `Jumlah bagian = ${p + q}, jadi jumlah uang = ${p + q} × ${fmt(k)} = ${rp((p + q) * k)}.`, bJwb(rp((p + q) * k))] }); },
      () => { const [p, q] = rpk(false, 6), [k1, k2] = kocok([2, 3, 4, 5]).slice(0, 2);
        return pgk(`Pilih <b>semua</b> perbandingan yang senilai dengan ${p} : ${q}.`, [
          { t: `${p * k1} : ${q * k1}`, b: true }, { t: `${p * k2} : ${q * k2}`, b: true }, { t: `${p + k1} : ${q + k1}`, b: false }, { t: `${q * k2} : ${p * k2}`, b: false }],
          { petunjuk: "Senilai = kedua angka dikali bilangan yang sama.", bahas: `${p * k1} : ${q * k1} (× ${k1}) dan ${p * k2} : ${q * k2} (× ${k2}) senilai; yang ditambah atau terbalik tidak.`,
            langkah: [`${p} : ${q} dikali ${k1} → ${p * k1} : ${q * k1} ✔.`, `${p} : ${q} dikali ${k2} → ${p * k2} : ${q * k2} ✔.`, `${p + k1} : ${q + k1} hanya ditambah ✘; ${q * k2} : ${p * k2} urutannya terbalik ✘.`] }); },
    ],
    9: [
      () => { const [p, q] = rpk(true, 7), k = acak(2, 6), tambah = (q - p) * k;
        return isian(`Perbandingan banyak siswa laki-laki dan perempuan dalam sebuah klub adalah ${p} : ${q}. Setelah ${tambah} siswa laki-laki baru bergabung, banyak siswa laki-laki dan perempuan menjadi sama. Banyak siswa perempuan adalah … anak.`, q * k,
          { satuan: "anak", petunjuk: "Siswa yang bergabung menutup selisih bagian.", bahas: `Selisih ${q - p} bagian = ${tambah} anak, jadi 1 bagian = ${k}; perempuan = ${q} × ${k} = ${q * k}.`,
            langkah: [`Supaya sama, tambahan siswa laki-laki = selisih banyak keduanya.`, `Selisih bagian = ${q} − ${p} = ${q - p} bagian = ${tambah} anak.`, `1 bagian = ${tambah} : ${q - p} = ${k} anak.`, `Perempuan = ${q} × ${k} = ${q * k} anak.`, bJwb(`${q * k} anak`)] }); },
      () => { let S, d, v, t, km; do { v = pilih([40, 50, 60, 80]); t = pilih([1.5, 2, 2.5, 3, 4]); km = v * t; S = pilih(SKALA_PETA); d = km * 100000 / S; } while (!Number.isInteger(d) || d < 2 || d > 25);
        const n = nama();
        return isian(`Jarak kota P dan kota Q pada peta berskala 1 : ${fmt(S)} adalah ${d} cm. ${n} berangkat dari kota P ke kota Q naik mobil dengan kecepatan rata-rata ${v} km/jam. Lama perjalanan ${n} adalah … jam.`, t,
          { satuan: "jam", petunjuk: "Cari jarak sebenarnya (km) dulu, lalu waktu = jarak : kecepatan.", bahas: `Jarak = ${d} × ${fmt(S)} cm = ${fmt(km)} km; waktu = ${fmt(km)} : ${v} = ${fmt(t)} jam.`,
            langkah: [`Jarak sebenarnya = ${d} × ${fmt(S)} = ${fmt(d * S)} cm = ${fmt(km)} km.`, `Waktu = jarak : kecepatan = ${fmt(km)} : ${v} = ${fmt(t)} jam.`, bJwb(`${fmt(t)} jam`)] }); },
      () => { let p, q, k, n; do { [p, q] = rpk(true, 9); k = acak(3, 8); n = pilih([2, 4, 5, 6, 10]); } while (q * k > 50 || p * k < 6);
        const A = q * k, B = p * k, [a2, b2] = [A + n, B + n], g = fpb(a2, b2), x = nama();
        const salahR = `${q + n} : ${p + n}`, benarR = `${a2 / g} : ${b2 / g}`;
        return bs(`Perbandingan umur ayah dan ${x} sekarang ${q} : ${p}. Jumlah umur mereka sekarang ${A + B} tahun. Tentukan benar atau salah setiap pernyataan berikut.`, [
          { t: `Umur ayah sekarang ${A} tahun.`, b: true },
          { t: `Selisih umur ayah dan ${x} ${A - B} tahun, dan ${n} tahun lagi selisihnya tetap ${A - B} tahun.`, b: true },
          { t: `${n} tahun lagi, perbandingan umur ayah dan ${x} menjadi ${benarR}.`, b: true },
          ...(salahR !== benarR ? [{ t: `${n} tahun lagi, perbandingan umur ayah dan ${x} menjadi ${salahR}.`, b: false }] : [{ t: `Umur ${x} sekarang ${B + n} tahun.`, b: false }])],
          { petunjuk: "Hitung umur masing-masing sekarang. Beberapa tahun lagi, KEDUANYA bertambah sama banyak.", bahas: `Ayah ${A}, ${x} ${B}. ${n} tahun lagi: ${a2} : ${b2} = ${benarR}.`,
            langkah: [`1 bagian = ${A + B} : ${p + q} = ${k} tahun; ayah = ${q} × ${k} = ${A}, ${x} = ${p} × ${k} = ${B}.`, `${n} tahun lagi: ayah ${a2} tahun, ${x} ${b2} tahun; selisihnya tetap ${A - B}.`,
              `${a2} : ${b2} disederhanakan (bagi ${g}) = ${benarR}.`, `Menambah ${n} pada angka perbandingan (${salahR}) adalah cara yang salah.`] }); },
      () => { let p, q, r; do { [p, q, r] = [acak(1, 5), acak(1, 5), acak(2, 7)]; } while (r <= p || p === q || q === r); const k = acak(2, 8) * 1000, [x, y] = dua(); let z; do z = nama(); while (z === x || z === y);
        return isian(`Uang ${x}, ${y}, dan ${z} berbanding ${p} : ${q} : ${r}. Uang ${z} ${rp((r - p) * k)} lebih banyak daripada uang ${x}. Jumlah uang mereka bertiga adalah Rp…`, (p + q + r) * k,
          { petunjuk: "Selisih bagian uang " + z + " dan " + x + " → nilai 1 bagian.", bahas: `1 bagian = ${rp((r - p) * k)} : ${r - p} = ${rp(k)}; jumlah = ${p + q + r} × ${rp(k)} = ${rp((p + q + r) * k)}.`,
            langkah: [`Selisih bagian ${z} dan ${x} = ${r} − ${p} = ${r - p}.`, `1 bagian = ${fmt((r - p) * k)} : ${r - p} = ${rp(k)}.`, `Jumlah bagian = ${p} + ${q} + ${r} = ${p + q + r}.`, `Jumlah uang = ${p + q + r} × ${fmt(k)} = ${rp((p + q + r) * k)}.`, bJwb(rp((p + q + r) * k))] }); },
    ],
    10: [   // Matematika: Level 10 diambil dari Level 8 & 9 (daftarMisi); diisi supaya tidak kosong
      () => isian("2 : 3 = 8 : …", 12, { bahas: "2 × 4 = 8, jadi 3 × 4 = 12.", langkah: ["2 dikali 4 menjadi 8.", "3 juga dikali 4: 12.", bJwb(12)] }),
    ],
  });

  /* ================= Materi singkat & contoh bertahap ================= */
  const batang = (n, w) => `<span style="display:inline-block;letter-spacing:2px">${(w === "b" ? "🟦" : "🟨").repeat(n)}</span>`;
  MATERI.r1 = {
    ringkas: [
      { judul: "Apa itu perbandingan (rasio)?",
        isi: `<p><b>Perbandingan</b> atau <b>rasio</b> membandingkan dua banyak benda, ditulis dengan tanda titik dua <b>:</b>.</p>
<p>Ada 3 apel dan 5 jeruk → perbandingan apel dan jeruk = <b>3 : 5</b> (dibaca "3 banding 5").</p>
<p>⚠️ <b>Urutan penting!</b> Perbandingan jeruk dan apel = <b>5 : 3</b>, bukan 3 : 5.</p>` },
      { judul: "Menyederhanakan & rasio senilai",
        isi: `<p>Perbandingan disederhanakan seperti pecahan: <b>bagi kedua angka dengan FPB-nya</b>.</p>
<p>12 : 18 → FPB 6 → 12 : 6 = 2 dan 18 : 6 = 3 → <b>2 : 3</b>.</p>
<p><b>Rasio senilai</b> didapat dengan <b>mengalikan</b> (atau membagi) kedua angka dengan bilangan yang sama: 2 : 3 = 4 : 6 = 10 : 15.</p>
<p>⚠️ Menambah angka yang sama <b>tidak</b> menghasilkan rasio senilai: 2 : 3 ≠ 4 : 5.</p>` },
      { judul: "Mencari banyak tiap bagian (model batang)",
        isi: `<p>Kelereng Ali dan Budi berbanding 3 : 5, jumlahnya 40.</p>
<p>Ali ${batang(3, "b")}<br>Budi ${batang(5, "k")}</p>
<ol><li>Jumlah bagian = 3 + 5 = <b>8 kotak</b>.</li><li>1 kotak = 40 : 8 = <b>5</b>.</li><li>Ali = 3 × 5 = <b>15</b>, Budi = 5 × 5 = <b>25</b>.</li></ol>
<p>Bila yang diketahui <b>selisihnya</b>, pakai selisih kotak: 5 − 3 = 2 kotak.</p>` },
      { judul: "Skala peta & denah",
        isi: `<p>Skala <b>1 : 100.000</b> artinya <b>1 cm</b> di peta = <b>100.000 cm</b> sebenarnya = <b>1 km</b>.</p>
<ul><li><b>Jarak sebenarnya</b> = jarak peta × skala.</li><li><b>Jarak peta</b> = jarak sebenarnya : skala.</li><li><b>Skala</b> = jarak peta : jarak sebenarnya (satuan disamakan dulu).</li></ul>
<p>Ingat: 1 m = 100 cm, 1 km = 100.000 cm.</p>` },
    ],
    contoh: [
      { soal: "Sederhanakan perbandingan 16 : 24.",
        langkah: ["Cari FPB dari 16 dan 24: 8.", "16 : 8 = 2 dan 24 : 8 = 3.", "Jadi 16 : 24 = 2 : 3."], jawab: "2 : 3" },
      { soal: "Perbandingan buku Rina dan Sari 2 : 7. Jika buku Rina 8 buah, berapa buku Sari?",
        langkah: ["Rina = 2 bagian = 8 buah.", "1 bagian = 8 : 2 = 4 buah.", "Sari = 7 bagian = 7 × 4 = 28 buah."], jawab: "28 buah" },
      { soal: "Uang Dani dan Eka berbanding 3 : 4. Jumlah uang mereka Rp56.000. Berapa uang Eka?",
        langkah: ["Jumlah bagian = 3 + 4 = 7.", "1 bagian = 56.000 : 7 = Rp8.000.", "Uang Eka = 4 × 8.000 = Rp32.000."], jawab: "Rp32.000" },
      { soal: "Pada peta berskala 1 : 250.000, jarak dua kota 6 cm. Berapa km jarak sebenarnya?",
        langkah: ["Jarak sebenarnya = 6 × 250.000 = 1.500.000 cm.", "1 km = 100.000 cm.", "1.500.000 : 100.000 = 15 km."], jawab: "15 km" },
    ],
  };
})();
