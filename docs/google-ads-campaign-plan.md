# Blueprint Google Ads — Link Manekin Indonesia

Disusun 7 Desember 2026. Situs: `https://jualmanekin.com/` · WhatsApp resmi: `+62 856-7840-534` (`https://wa.me/628567840534`) · Studio/workshop: Kota Tangerang, Banten (kunjungan dengan janji temu via WhatsApp) · Pengiriman Jabodetabek & seluruh Indonesia · Official Tokopedia & Shopee.

File impor pendamping: `docs/google-ads-editor-import.csv`. Belum ada perubahan apa pun di akun Google Ads.

## 0. Status launch — baca dulu

Jangan ubah campaign ke `Enabled` sebelum tiga blocker ini beres.

| # | Blocker | Fakta (dicek 7 Des 2026) | Dampak | Tindakan |
| --- | --- | --- | --- | --- |
| 1 | 4 landing page baru belum live | `/grosir-manekin/`, `/manekin-full-body/`, `/jual-manekin-tangerang/`, `/manekin-hijab-gamis/` membalas **HTTP 404** (pukul 23.30 WIB). File `.astro` dan entri sitemap sudah ada di working copy lokal, belum di-commit | AG02, AG03 (Fase 1), AG05, seluruh Campaign 2, dan 3 sitelink akan ditolak atau membuang klik | Review, commit, deploy, lalu pastikan keempatnya HTTP 200 |
| 2 | Conversion tracking belum terpasang | Tidak ada GTM/gtag di source maupun di HTML homepage live | Tidak bisa tahu keyword mana yang menghasilkan chat | Pasang sesuai bagian 7 |
| 3 | Billing akun | Belum diverifikasi dari sini | Iklan tidak jalan | Aktifkan billing, baru posting |

Delapan URL lain (`/`, `/katalog/`, `/manekin-wanita/`, `/manekin-pria/`, `/manekin-jahit/`, `/sports-mannequin/`, `/kustom-finishing/`, `/perlengkapan-display-toko-baju/`) dan `/lookbook/` membalas HTTP 200.

**Kalau mau launch sebelum LP baru di-deploy:** aktifkan `AG01` saja (homepage sudah live), biarkan `AG02` dan `AG03` di-pause, dan pause sitelink `Grosir B2B`, `Manekin Full Body`, `Workshop Tangerang`.

## 1. Arsitektur campaign

### Campaign 1 — `LM | SEARCH | ID | HIGH INTENT`

| Setting | Nilai |
| --- | --- |
| Goal | Leads |
| Type | Search |
| Network | Google Search ONLY. `Include search partners = Disabled`, `Include Display Network = Disabled` |
| Budget | Rp33.000/hari (~Rp1.000.000/bulan) |
| Location | Indonesia |
| Location option | Presence (orang yang berada atau rutin berada di lokasi target) |
| Languages | Indonesian + English |
| Bidding | Maximize Clicks, `Maximum CPC bid limit = Rp2.000` |
| Broad Match | OFF (hanya Exact + Phrase) |
| AI Max for Search | OFF |
| Final URL Expansion | OFF |
| Conversion goal | WhatsApp Lead |
| Audience | Observation |
| Ad schedule | 24 jam dulu |
| Auto-apply recommendations | OFF untuk bidding, keyword, dan budget |
| Status | Paused sampai blocker beres |

### Campaign 2 — `LM | SEARCH | JABODETABEK | LOCAL`

| Setting | Nilai |
| --- | --- |
| Budget | Rp25.000/hari |
| Location (Presence) | Kota Tangerang, Kabupaten Tangerang, Tangerang Selatan, Jakarta, Bekasi, Depok, Bogor |
| Bidding | Maximize Clicks, Max CPC Rp2.000 |
| Network, bahasa, Broad Match, AI Max, URL expansion | Sama dengan Campaign 1 |
| Status | Paused, siap untuk rollout lokal |

Catatan: `Bekasi` dan `Bogor` di sini adalah kota. Kabupaten Bekasi dan Kabupaten Bogor tidak masuk; tambahkan manual kalau pengiriman ke sana mau dikejar.

### Peta ad group (12)

| Campaign | Ad Group | Fase | Status di CSV | Final URL |
| --- | --- | --- | --- | --- |
| C1 | `AG01 - General & Toko Manekin` | Phase 1 - Ready | Enabled | `https://jualmanekin.com/` |
| C1 | `AG02 - Grosir & Supplier B2B` | Phase 1 - Ready | Enabled | `https://jualmanekin.com/grosir-manekin/` |
| C1 | `AG03 - Manekin Full Body` | Phase 1 - Ready | Enabled | `https://jualmanekin.com/manekin-full-body/` |
| C1 | `AG04 - Katalog & Harga Manekin` | Phase 2 - Scale | Paused | `https://jualmanekin.com/katalog/` |
| C1 | `AG05 - Manekin Hijab & Gamis` | Phase 2 - Scale | Paused | `https://jualmanekin.com/manekin-hijab-gamis/` |
| C1 | `AG06 - Manekin Wanita` | Phase 2 - Scale | Paused | `https://jualmanekin.com/manekin-wanita/` |
| C1 | `AG07 - Manekin Pria` | Phase 2 - Scale | Paused | `https://jualmanekin.com/manekin-pria/` |
| C1 | `AG08 - Manekin Jahit & Atelier` | Phase 2 - Scale | Paused | `https://jualmanekin.com/manekin-jahit/` |
| C1 | `AG09 - Sports Mannequin` | Phase 2 - Scale | Paused | `https://jualmanekin.com/sports-mannequin/` |
| C1 | `AG10 - Custom Finishing` | Phase 2 - Scale | Paused | `https://jualmanekin.com/kustom-finishing/` |
| C1 | `AG11 - Perlengkapan Display Toko` | Phase 2 - Scale | Paused | `https://jualmanekin.com/perlengkapan-display-toko-baju/` |
| C2 | `AG01 - Toko Manekin Tangerang & Terdekat` | Campaign 2 - Ready | Enabled | `https://jualmanekin.com/jual-manekin-tangerang/` |

Kedua campaign berstatus `Paused`, jadi ad group `Enabled` tidak membelanjakan apa pun sampai campaign dinyalakan.

**Fase 1** hanya `AG01`, `AG02`, `AG03` (29 Exact + 9 Phrase). Tiga ad group ini berisi intent komersial tertinggi, dan budget Rp33.000/hari pada CPC maksimum Rp2.000 hanya menghasilkan sekitar 16 klik/hari kalau CPC menyentuh batas. Kalau dibagi ke 11 ad group, data per ad group terlalu tipis untuk dievaluasi.

**Syarat menyalakan Fase 2** (satu atau dua ad group per minggu): tracking `whatsapp_click` sudah terverifikasi, Search Terms Fase 1 sudah dibersihkan minimal 14 hari, dan budget harian masih tersisa atau dinaikkan. Urutan saran: `AG04` → `AG05` → `AG06` → `AG07` → `AG10` → `AG08` → `AG09` → `AG11`.

### Biaya tersembunyi yang perlu diketahui

- **Dua campaign aktif = Rp58.000/hari** (~Rp1,76 juta/bulan, belum termasuk pajak). Rp1 juta/bulan hanya menutup Campaign 1. Google juga bisa membelanjakan sampai 2x budget harian pada hari ramai, dengan batas bulanan 30,4x budget harian.
- **Max CPC Rp2.000 bisa terlalu rendah** untuk sebagian keyword. Estimasi Semrush: `toko manekin terdekat` US$0,48 (sekitar Rp7.000–8.000 dengan asumsi kurs, belum diverifikasi). Kalau impresi Campaign 2 nyaris nol setelah 7 hari, naikkan limit bertahap (Rp3.000, lalu Rp4.000).
- **Banyak long-tail tanpa data volume.** Sebagian bisa berstatus "Low search volume". Biarkan; jangan diganti Broad.
- **Halaman katalog tidak menampilkan harga.** Klik dari keyword "harga" (AG04) berisiko pantul tinggi. Tampilkan "harga mulai dari" hanya kalau owner sudah mengonfirmasi angkanya.

## 2. Cek zero keyword cannibalization

Setiap teks keyword hanya ada di **satu** ad group (Exact dan Phrase dari teks yang sama berada di ad group yang sama). Diverifikasi oleh skrip.

| Keluarga keyword | Pemilik tunggal |
| --- | --- |
| `toko manekin terdekat`, `jual manekin terdekat`, kota Tangerang/Jakarta/BSD/Jabodetabek | C2 `AG01` |
| grosir, supplier, distributor, pabrik, reseller | C1 `AG02` |
| `manekin full body` dan turunan generiknya | C1 `AG03` |
| harga generik, katalog | C1 `AG04` |
| hijab, gamis, abaya, busana muslim | C1 `AG05` |
| wanita, perempuan, butik umum (termasuk `manekin wanita full body`) | C1 `AG06` |
| pria, laki laki, distro (termasuk `manekin pria full body`) | C1 `AG07` |
| `paket display butik`, `paket display toko fashion` (di riset menuju `/lookbook/`) | C1 `AG11` |

`pabrik manekin tangerang` dari riset tidak dimasukkan sebagai keyword terpisah: sudah terjangkau `[pabrik manekin]` dan tidak boleh bercampur dengan routing lokal.

**Routing negative.** Unik teks keyword belum menjamin search term tidak bocor: Phrase `"toko manekin"` di C1 tetap bisa menangkap "toko manekin terdekat". Karena itu CSV menambahkan **1 negative di luar 102**: Campaign Negative Phrase `terdekat` pada Campaign 1. Selama Campaign 2 masih Paused, traffic "terdekat" memang tidak dilayani (sesuai riset: jangan dibuka nasional). Hapus baris itu kalau Bos ingin sebaliknya.

**Saat Campaign 2 dinyalakan**, tambahkan juga ke Campaign 1 sebagai Campaign Negative Phrase: `tangerang`, `tangsel`, `bsd`, `jakarta`, `jabodetabek`. Konsekuensinya, pencari dengan kata kota tersebut dari luar area target C2 tidak dilayani.

**Saat Fase 2 dinyalakan**, tambahkan negative tingkat ad group (Phrase) supaya query masuk ke halaman yang tepat:

| Ad group yang diberi negative | Negative | Aktifkan ketika |
| --- | --- | --- |
| AG01, AG02, AG04 | `full body` | AG03 aktif. Pada AG02, ini juga mengalihkan "grosir/supplier manekin full body" ke AG03 |
| AG01 | `grosir`, `supplier`, `distributor` | AG02 aktif |
| AG01, AG02, AG03, AG06 | `hijab`, `gamis`, `abaya` | AG05 aktif |
| AG01, AG04 | `wanita`, `pria`, `jahit` | AG06–AG08 aktif |

Negative ad group ini sengaja tidak ada di CSV: kalau ad group tujuannya masih Paused, traffic-nya akan hilang.

## 3. Keyword & iklan per ad group

Total: 111 Exact + 33 Phrase, 12 Responsive Search Ads, 180 headline, 48 deskripsi. Notasi `[...]` = Exact, `"..."` = Phrase. Angka di kolom kanan adalah jumlah karakter.

### C1 · AG01 - General & Toko Manekin

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 1 - Ready** (`Ad Group Status: Enabled`)
- Final URL: `https://jualmanekin.com/`
- Path 1: `Manekin` (7/15)
- Path 2: `Toko-Baju` (9/15)

**Exact (7)**

```text
[jual manekin]
[toko manekin]
[beli manekin]
[jual patung manekin]
[toko patung manekin]
[jual manekin baju]
[manekin toko baju]
```

**Phrase (3)**

```text
"jual manekin"
"toko manekin"
"beli manekin"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Jual Manekin Indonesia | 22/30 |
| H2 | Toko Manekin Online | 19/30 |
| H3 | Link Manekin Indonesia | 22/30 |
| H4 | Manekin Pria & Wanita | 21/30 |
| H5 | Manekin Untuk Toko Baju | 23/30 |
| H6 | Manekin Display Butik | 21/30 |
| H7 | Manekin Untuk Brand Fashion | 27/30 |
| H8 | Pesan Manekin via WhatsApp | 26/30 |
| H9 | Kirim ke Seluruh Indonesia | 26/30 |
| H10 | Pilihan Custom Finishing | 24/30 |
| H11 | Studio di Kota Tangerang | 24/30 |
| H12 | Minta Penawaran Manekin | 23/30 |
| H13 | Manekin Sports & Jahit | 22/30 |
| H14 | Satuan & Volume Proyek | 22/30 |
| H15 | Konsultasi Kebutuhan Display | 28/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Jual manekin pria, wanita, sports dan jahit. Cek model dan harga melalui WhatsApp. | 82/90 |
| D2 | Pesan manekin untuk butik, distro dan brand fashion. Pengiriman seluruh Indonesia. | 82/90 |
| D3 | Pilih pose, ukuran dan finishing manekin sesuai kebutuhan display toko Anda. | 76/90 |
| D4 | Butuh satuan atau banyak unit? Hubungi Link Manekin untuk meminta penawaran. | 76/90 |

### C1 · AG02 - Grosir & Supplier B2B

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 1 - Ready** (`Ad Group Status: Enabled`)
- Final URL: `https://jualmanekin.com/grosir-manekin/`
- Path 1: `Grosir` (6/15)
- Path 2: `Supplier` (8/15)

**Exact (12)**

```text
[grosir manekin]
[supplier manekin]
[distributor manekin]
[pabrik manekin]
[produsen manekin]
[manekin grosir]
[jual manekin grosir]
[supplier manekin butik]
[grosir patung manekin]
[supplier manekin indonesia]
[harga manekin grosir]
[manekin untuk reseller]
```

**Phrase (3)**

```text
"grosir manekin"
"supplier manekin"
"distributor manekin"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Grosir Manekin Indonesia | 24/30 |
| H2 | Supplier Manekin Indonesia | 26/30 |
| H3 | Supplier Manekin Butik | 22/30 |
| H4 | Manekin Untuk Reseller | 22/30 |
| H5 | Pengadaan Manekin B2B | 21/30 |
| H6 | Manekin Untuk Banyak Cabang | 27/30 |
| H7 | Manekin Untuk Brand Fashion | 27/30 |
| H8 | Minta Penawaran Grosir | 22/30 |
| H9 | Pesan Manekin Volume Proyek | 27/30 |
| H10 | Pilih Model & Finishing | 23/30 |
| H11 | Kirim ke Seluruh Indonesia | 26/30 |
| H12 | Studio di Kota Tangerang | 24/30 |
| H13 | Konsultasi via WhatsApp | 23/30 |
| H14 | Link Manekin Indonesia | 22/30 |
| H15 | Penawaran Sesuai Kebutuhan | 26/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Pengadaan manekin untuk butik, brand fashion dan reseller. Minta penawaran via WhatsApp. | 88/90 |
| D2 | Sebutkan tipe, jumlah unit, finishing dan kota kirim. Penawaran disusun sesuai proyek. | 86/90 |
| D3 | Untuk satu toko hingga beberapa cabang. Pengiriman Jabodetabek dan seluruh Indonesia. | 85/90 |
| D4 | Studio di Kota Tangerang. Kunjungan dengan janji temu melalui WhatsApp. | 71/90 |

### C1 · AG03 - Manekin Full Body

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 1 - Ready** (`Ad Group Status: Enabled`)
- Final URL: `https://jualmanekin.com/manekin-full-body/`
- Path 1: `Full-Body` (9/15)
- Path 2: `Display` (7/15)

**Exact (10)**

```text
[manekin full body]
[jual manekin full body]
[harga manekin full body]
[patung manekin full body]
[beli manekin full body]
[manekin seluruh badan]
[manekin badan penuh]
[manekin full body butik]
[supplier manekin full body]
[grosir manekin full body]
```

**Phrase (3)**

```text
"manekin full body"
"jual manekin full body"
"harga manekin full body"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Jual Manekin Full Body | 22/30 |
| H2 | Manekin Full Body Pria | 22/30 |
| H3 | Manekin Full Body Wanita | 24/30 |
| H4 | Full Body Untuk Butik | 21/30 |
| H5 | Full Body Untuk Toko Baju | 25/30 |
| H6 | Manekin Seluruh Badan | 21/30 |
| H7 | Cek Harga Full Body | 19/30 |
| H8 | Cek Model Full Body | 19/30 |
| H9 | Pilih Pose & Finishing | 22/30 |
| H10 | Konsultasi Ukuran Manekin | 25/30 |
| H11 | Satuan & Volume Proyek | 22/30 |
| H12 | Kirim ke Seluruh Indonesia | 26/30 |
| H13 | Studio di Kota Tangerang | 24/30 |
| H14 | Pesan via WhatsApp | 18/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Manekin full body pria dan wanita untuk butik dan toko fashion. Tanya harga via WhatsApp. | 89/90 |
| D2 | Pilih bentuk, pose dan finishing sesuai jenis busana yang Anda jual. | 68/90 |
| D3 | Konsultasikan ukuran, jumlah unit dan kota pengiriman sebelum pemesanan. | 72/90 |
| D4 | Studio di Kota Tangerang, melayani pengiriman Jabodetabek dan seluruh Indonesia. | 80/90 |

### C1 · AG04 - Katalog & Harga Manekin

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/katalog/`
- Path 1: `Katalog` (7/15)
- Path 2: `Harga` (5/15)

**Exact (6)**

```text
[harga manekin]
[harga patung manekin]
[katalog manekin]
[katalog patung manekin]
[daftar harga manekin]
[display manekin]
```

**Phrase (2)**

```text
"harga manekin"
"katalog manekin"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Katalog Manekin Indonesia | 25/30 |
| H2 | Cek Harga Manekin | 17/30 |
| H3 | Harga Patung Manekin | 20/30 |
| H4 | Lihat Katalog Manekin | 21/30 |
| H5 | Bandingkan Model Manekin | 24/30 |
| H6 | Cek Ukuran Referensi | 20/30 |
| H7 | Susun Penawaran Manekin | 23/30 |
| H8 | Manekin Sports & Casual | 23/30 |
| H9 | Manekin Jahit Atelier | 21/30 |
| H10 | Hanger & Rak Display | 20/30 |
| H11 | Minta Harga via WhatsApp | 24/30 |
| H12 | Pilihan Custom Finishing | 24/30 |
| H13 | Kirim ke Seluruh Indonesia | 26/30 |
| H14 | Studio di Kota Tangerang | 24/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Lihat kategori, material dan ukuran referensi. Minta harga manekin melalui WhatsApp. | 84/90 |
| D2 | Susun kebutuhan beberapa item sekaligus, lalu kirim permintaan penawaran Anda. | 78/90 |
| D3 | Sports, casual, dressmaker, hanger dan rak display untuk kebutuhan toko fashion. | 80/90 |
| D4 | Harga mengikuti model, jumlah unit dan finishing. Konsultasikan kebutuhan Anda. | 79/90 |

### C1 · AG05 - Manekin Hijab & Gamis

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/manekin-hijab-gamis/`
- Path 1: `Hijab` (5/15)
- Path 2: `Gamis` (5/15)

**Exact (12)**

```text
[manekin hijab]
[jual manekin hijab]
[harga manekin hijab]
[manekin gamis]
[jual manekin gamis]
[manekin butik muslim]
[manekin baju muslim]
[manekin abaya]
[manekin display gamis]
[manekin full body hijab]
[manekin wanita untuk gamis]
[manekin butik hijab]
```

**Phrase (3)**

```text
"manekin hijab"
"manekin gamis"
"manekin abaya"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Jual Manekin Hijab | 18/30 |
| H2 | Jual Manekin Gamis | 18/30 |
| H3 | Manekin Untuk Butik Muslim | 26/30 |
| H4 | Manekin Display Abaya | 21/30 |
| H5 | Manekin Display Gamis | 21/30 |
| H6 | Manekin Baju Muslim | 19/30 |
| H7 | Display Modest Fashion | 22/30 |
| H8 | Konsultasi Pose & Proporsi | 26/30 |
| H9 | Pilihan Custom Finishing | 24/30 |
| H10 | Minta Rekomendasi Manekin | 25/30 |
| H11 | Satuan & Volume Proyek | 22/30 |
| H12 | Kirim ke Seluruh Indonesia | 26/30 |
| H13 | Studio di Kota Tangerang | 24/30 |
| H14 | Pesan via WhatsApp | 18/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Manekin untuk display hijab, gamis dan abaya di butik muslim. Konsultasi via WhatsApp. | 86/90 |
| D2 | Pilih proporsi sesuai panjang busana dan jatuh kain koleksi gamis Anda. | 71/90 |
| D3 | Diskusikan pose, finishing dan jumlah unit untuk satu toko atau beberapa cabang. | 80/90 |
| D4 | Studio di Kota Tangerang. Melayani pengiriman Jabodetabek dan seluruh Indonesia. | 80/90 |

### C1 · AG06 - Manekin Wanita

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/manekin-wanita/`
- Path 1: `Wanita` (6/15)
- Path 2: `Butik` (5/15)

**Exact (7)**

```text
[manekin wanita]
[jual manekin wanita]
[harga manekin wanita]
[manekin wanita full body]
[jual manekin perempuan]
[manekin butik]
[jual manekin butik]
```

**Phrase (2)**

```text
"manekin wanita"
"jual manekin wanita"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Jual Manekin Wanita | 19/30 |
| H2 | Manekin Wanita Untuk Butik | 26/30 |
| H3 | Manekin Perempuan Display | 25/30 |
| H4 | Manekin Butik Wanita | 20/30 |
| H5 | Manekin Untuk Dress | 19/30 |
| H6 | Manekin Untuk Kebaya | 20/30 |
| H7 | Display Modest Fashion | 22/30 |
| H8 | Bandingkan Pose & Proporsi | 26/30 |
| H9 | Pilihan Custom Finishing | 24/30 |
| H10 | Cek Harga via WhatsApp | 22/30 |
| H11 | Satuan & Volume Proyek | 22/30 |
| H12 | Kirim ke Seluruh Indonesia | 26/30 |
| H13 | Studio di Kota Tangerang | 24/30 |
| H14 | Minta Penawaran Manekin | 23/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Manekin wanita untuk butik, dress, modest fashion dan kebaya. Cek harga via WhatsApp. | 85/90 |
| D2 | Bandingkan proporsi, pose, material dan finishing sebelum meminta penawaran. | 76/90 |
| D3 | Sesuaikan ukuran manekin dengan size sample koleksi yang sering Anda pajang. | 76/90 |
| D4 | Studio di Kota Tangerang. Pengiriman Jabodetabek dan seluruh Indonesia. | 71/90 |

### C1 · AG07 - Manekin Pria

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/manekin-pria/`
- Path 1: `Pria` (4/15)
- Path 2: `Distro` (6/15)

**Exact (7)**

```text
[manekin pria]
[jual manekin pria]
[harga manekin pria]
[manekin pria full body]
[manekin laki laki]
[manekin distro]
[jual manekin laki laki]
```

**Phrase (2)**

```text
"manekin pria"
"jual manekin pria"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Jual Manekin Pria | 17/30 |
| H2 | Manekin Pria Untuk Distro | 25/30 |
| H3 | Manekin Laki Laki Display | 25/30 |
| H4 | Manekin Untuk Menswear | 22/30 |
| H5 | Manekin Untuk Kemeja & Jas | 26/30 |
| H6 | Manekin Untuk Streetwear | 24/30 |
| H7 | Cek Bahu & Proporsi | 19/30 |
| H8 | Pilih Pose & Finishing | 22/30 |
| H9 | Cek Harga via WhatsApp | 22/30 |
| H10 | Satuan & Volume Proyek | 22/30 |
| H11 | Kirim ke Seluruh Indonesia | 26/30 |
| H12 | Studio di Kota Tangerang | 24/30 |
| H13 | Minta Penawaran Manekin | 23/30 |
| H14 | Pesan Manekin Pria | 18/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Manekin pria untuk distro, kemeja, tailoring dan streetwear. Cek harga via WhatsApp. | 84/90 |
| D2 | Bandingkan proporsi bahu, pose, material dan finishing sebelum memesan. | 71/90 |
| D3 | Pose dipilih sesuai kategori busana dan ruang toko Anda. Konsultasikan dulu. | 76/90 |
| D4 | Studio di Kota Tangerang. Pengiriman Jabodetabek dan seluruh Indonesia. | 71/90 |

### C1 · AG08 - Manekin Jahit & Atelier

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/manekin-jahit/`
- Path 1: `Jahit` (5/15)
- Path 2: `Atelier` (7/15)

**Exact (9)**

```text
[manekin jahit]
[jual manekin jahit]
[harga manekin jahit]
[patung manekin jahit]
[manekin torso jahit]
[boneka jahit baju]
[dressmaker mannequin]
[jual dressmaker mannequin]
[manekin fitting baju]
```

**Phrase (2)**

```text
"manekin jahit"
"jual manekin jahit"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Jual Manekin Jahit | 18/30 |
| H2 | Dressmaker Mannequin | 20/30 |
| H3 | Manekin Untuk Atelier | 21/30 |
| H4 | Manekin Torso Jahit | 19/30 |
| H5 | Manekin Fitting Baju | 20/30 |
| H6 | Torso Untuk Draping | 19/30 |
| H7 | Manekin Untuk Pola Busana | 25/30 |
| H8 | Torso Berlapis Linen | 20/30 |
| H9 | Cek Ukuran Torso | 16/30 |
| H10 | Cek Harga via WhatsApp | 22/30 |
| H11 | Untuk Penjahit & Desainer | 25/30 |
| H12 | Kirim ke Seluruh Indonesia | 26/30 |
| H13 | Studio di Kota Tangerang | 24/30 |
| H14 | Konsultasi Sebelum Pesan | 24/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Manekin jahit untuk draping, fitting dan pengembangan pola. Tanya harga via WhatsApp. | 85/90 |
| D2 | Bandingkan ukuran torso, material pinstickable, stand dan finishing sebelum pesan. | 82/90 |
| D3 | Pilih berdasarkan cara Anda bekerja: permukaan torso, proporsi dan stabilitas stand. | 84/90 |
| D4 | Studio di Kota Tangerang. Pengiriman Jabodetabek dan seluruh Indonesia. | 71/90 |

### C1 · AG09 - Sports Mannequin

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/sports-mannequin/`
- Path 1: `Sports` (6/15)
- Path 2: `Activewear` (10/15)

**Exact (7)**

```text
[jual manekin olahraga]
[manekin olahraga]
[manekin sports]
[sports mannequin]
[manekin pose lari]
[manekin display baju olahraga]
[jual sports mannequin]
```

**Phrase (2)**

```text
"manekin olahraga"
"sports mannequin"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Jual Manekin Olahraga | 21/30 |
| H2 | Sports Mannequin Indonesia | 26/30 |
| H3 | Manekin Pose Lari | 17/30 |
| H4 | Manekin Untuk Activewear | 24/30 |
| H5 | Manekin Display Sportswear | 26/30 |
| H6 | Manekin Untuk Yoga Wear | 23/30 |
| H7 | Display Toko Olahraga | 21/30 |
| H8 | Pose Dinamis & Atletis | 22/30 |
| H9 | Pilihan Custom Finishing | 24/30 |
| H10 | Cek Ukuran Referensi | 20/30 |
| H11 | Cek Harga via WhatsApp | 22/30 |
| H12 | Kirim ke Seluruh Indonesia | 26/30 |
| H13 | Studio di Kota Tangerang | 24/30 |
| H14 | Minta Penawaran Manekin | 23/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Manekin atletis untuk running, yoga dan athleisure. Tanya harga melalui WhatsApp. | 81/90 |
| D2 | Bandingkan pose, ukuran referensi, material dan finishing untuk display sportswear. | 83/90 |
| D3 | Tampilkan gerak dan potongan activewear lewat pose yang sesuai koleksi Anda. | 76/90 |
| D4 | Ukuran final dan ketersediaan dikonfirmasi pada penawaran. Konsultasikan dulu. | 78/90 |

### C1 · AG10 - Custom Finishing

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/kustom-finishing/`
- Path 1: `Custom` (6/15)
- Path 2: `Finishing` (9/15)

**Exact (7)**

```text
[custom manekin]
[manekin custom]
[pesan manekin custom]
[jasa custom manekin]
[custom finishing manekin]
[manekin custom warna]
[manekin custom finishing]
```

**Phrase (2)**

```text
"custom manekin"
"manekin custom"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Custom Finishing Manekin | 24/30 |
| H2 | Pesan Manekin Custom | 20/30 |
| H3 | Jasa Custom Manekin | 19/30 |
| H4 | Manekin Custom Warna | 20/30 |
| H5 | Finishing Sesuai Brand | 22/30 |
| H6 | Matte Noir & Gloss White | 24/30 |
| H7 | Warm Sand & Raw Linen | 21/30 |
| H8 | Pilihan Base Manekin | 20/30 |
| H9 | Detail Logo Untuk Brand | 23/30 |
| H10 | Untuk Proyek Retail | 19/30 |
| H11 | Konsultasi via WhatsApp | 23/30 |
| H12 | Minta Penawaran Custom | 22/30 |
| H13 | Kirim ke Seluruh Indonesia | 26/30 |
| H14 | Studio di Kota Tangerang | 24/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Sesuaikan warna, base dan detail logo manekin dengan identitas brand Anda. | 74/90 |
| D2 | Kirim referensi warna, logo dan jumlah unit. Kelayakan dikonfirmasi sebelum pesan. | 82/90 |
| D3 | Pilihan Matte Noir, Gloss White, Raw Linen dan lainnya. Konsultasi via WhatsApp. | 80/90 |
| D4 | Biaya, sampel bila perlu dan waktu produksi dibahas sebelum Anda memesan. | 73/90 |

### C1 · AG11 - Perlengkapan Display Toko

- Campaign: `LM | SEARCH | ID | HIGH INTENT`
- Fase: **Phase 2 - Scale** (`Ad Group Status: Paused`)
- Final URL: `https://jualmanekin.com/perlengkapan-display-toko-baju/`
- Path 1: `Display` (7/15)
- Path 2: `Toko-Baju` (9/15)

**Exact (15)**

```text
[jual hanger kayu]
[grosir hanger kayu]
[supplier hanger kayu]
[hanger kayu butik]
[jual gawangan baju]
[gawangan baju toko]
[jual rak display baju]
[rak display baju toko]
[gantungan baju display toko]
[jual perlengkapan toko baju]
[perlengkapan display butik]
[rak gantungan baju butik]
[paket perlengkapan toko baju]
[paket display butik]
[paket display toko fashion]
```

**Phrase (4)**

```text
"jual hanger kayu"
"jual gawangan baju"
"gantungan baju display toko"
"rak display baju toko"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Perlengkapan Toko Baju | 22/30 |
| H2 | Jual Hanger Kayu Butik | 22/30 |
| H3 | Jual Gawangan Baju | 18/30 |
| H4 | Rak Display Baju Toko | 21/30 |
| H5 | Gantungan Baju Display | 22/30 |
| H6 | Hanger Jepit Celana | 19/30 |
| H7 | Gawangan Knock-Down Bazar | 25/30 |
| H8 | Paket Display Butik | 19/30 |
| H9 | Paket Buka Toko Baju | 20/30 |
| H10 | Manekin, Rak & Hanger | 21/30 |
| H11 | Konsultasi Layout Toko | 22/30 |
| H12 | Cek Harga via WhatsApp | 22/30 |
| H13 | Kirim ke Seluruh Indonesia | 26/30 |
| H14 | Studio di Kota Tangerang | 24/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Manekin, gawangan dan hanger untuk butik, distro dan bazaar. Tanya via WhatsApp. | 80/90 |
| D2 | Kirim ukuran area dan foto ruang, lalu bahas susunan display yang sesuai toko. | 78/90 |
| D3 | Hanger kayu, hanger jepit celana dan gawangan baju untuk kebutuhan toko fashion. | 80/90 |
| D4 | Jumlah, material dan finishing dikonfirmasi sesuai ruang dan kebutuhan Anda. | 76/90 |

### C2 · AG01 - Toko Manekin Tangerang & Terdekat

- Campaign: `LM | SEARCH | JABODETABEK | LOCAL`
- Fase: **Campaign 2 - Ready** (`Ad Group Status: Enabled`)
- Final URL: `https://jualmanekin.com/jual-manekin-tangerang/`
- Path 1: `Tangerang` (9/15)
- Path 2: `Jabodetabek` (11/15)

**Exact (12)**

```text
[toko manekin terdekat]
[jual manekin terdekat]
[jual manekin tangerang]
[toko manekin tangerang]
[manekin tangerang]
[supplier manekin tangerang]
[grosir manekin tangerang]
[toko manekin tangsel]
[jual manekin bsd]
[toko manekin jakarta]
[jual manekin jakarta]
[jual manekin jabodetabek]
```

**Phrase (5)**

```text
"toko manekin tangerang"
"jual manekin tangerang"
"toko manekin jakarta"
"jual manekin jakarta"
"supplier manekin tangerang"
```

| # | Headline | Karakter |
| --- | --- | --- |
| H1 | Toko Manekin Tangerang | 22/30 |
| H2 | Jual Manekin Tangerang | 22/30 |
| H3 | Studio Manekin Tangerang | 24/30 |
| H4 | Melayani Jakarta & Sekitar | 26/30 |
| H5 | Kirim Area Jabodetabek | 22/30 |
| H6 | Manekin Untuk Toko Jakarta | 26/30 |
| H7 | Manekin Untuk Toko di BSD | 25/30 |
| H8 | Kunjungan Dengan Janji Temu | 27/30 |
| H9 | Jadwalkan Kunjungan Studio | 26/30 |
| H10 | Manekin Pria & Wanita | 21/30 |
| H11 | Supplier Manekin Tangerang | 26/30 |
| H12 | Cek Produk via WhatsApp | 23/30 |
| H13 | Satuan & Volume Proyek | 22/30 |
| H14 | Pilihan Custom Finishing | 24/30 |
| H15 | Link Manekin Indonesia | 22/30 |

| # | Description | Karakter |
| --- | --- | --- |
| D1 | Studio manekin di Kota Tangerang. Kunjungan dengan janji temu melalui WhatsApp. | 79/90 |
| D2 | Melayani Tangerang, Jakarta dan Jabodetabek. Cek model dan biaya kirim via WhatsApp. | 84/90 |
| D3 | Manekin pria, wanita dan perlengkapan display untuk butik dan toko fashion Anda. | 80/90 |
| D4 | Butuh satuan atau banyak unit? Hubungi Link Manekin untuk meminta penawaran. | 76/90 |

## 4. Master Negative Keyword List (102)

Diterapkan ke **kedua** campaign. Match type mengikuti riset: tanpa tanda = Broad, `"..."` = Phrase, `[...]` = Exact.

Di CSV, negative ditulis per campaign dengan `Criterion Type` = `Campaign Negative Broad / Phrase / Exact` dan teks tanpa tanda kurung/kutip. Setelah impor, boleh dipindah ke Shared Negative Keyword List di UI; jangan dipasang dobel.

### Barang bekas, sewa & nonkomersial (14)

```text
bekas
second
secondhand
seken
preloved
sewa
rental
rent
pinjam
gratis
free
donasi
loakan
rongsokan
```

### Tutorial, edukasi & DIY (21)

```text
"cara membuat"
"cara bikin"
tutorial
diy
"do it yourself"
prakarya
kerajinan
"bikin sendiri"
pengertian
definisi
"apa itu"
"arti kata"
makalah
skripsi
jurnal
wikipedia
pdf
ppt
"tugas sekolah"
"bahan kardus"
"dari botol bekas"
```

### Gambar, aset digital & desain (23)

```text
[gambar manekin]
[foto manekin]
"gambar kartun"
kartun
anime
manga
png
svg
clipart
wallpaper
"gambar mewarnai"
sketsa
ilustrasi
"3d model"
stl
obj
blender
sketchup
"free download"
"template gratis"
"mannequin drawing"
"manekin AI"
"manekin virtual"
```

### Game, hiburan & konten viral (13)

```text
game
roblox
minecraft
"the sims"
"mannequin challenge"
"patung hidup"
horor
hantu
film
"mannequin movie"
"manekin bergerak sendiri"
meme
cosplay
```

### Lowongan pekerjaan (11)

```text
lowongan
loker
karir
career
vacancy
rekrutmen
"lamaran kerja"
"gaji karyawan"
magang
internship
"kerja part time"
```

### Manekin medis & produk tidak relevan (20)

```text
"manekin cpr"
"manekin rjp"
"manekin medis"
"manekin keperawatan"
"manekin kebidanan"
"manekin persalinan"
"manekin resusitasi"
"manekin dental"
"manekin infus"
"manekin anatomi"
"manekin salon"
"manekin makeup"
"kepala latihan rambut"
"boneka bayi"
"boneka mainan"
barbie
"boneka seks"
"sex doll"
"crash test dummy"
"boneka tinju"
```

Negative tidak otomatis mencakup sinonim, jamak, atau salah ketik. Tambah variasi dari Search Terms aktual.

**Jangan diblokir:** `murah`, `harga`, `grosir`, `satuan`, `custom`, `ukuran`, `model`, `warna`, `katalog`, `ongkir`, `pabrik`, `Tokopedia`, `Shopee`.

### Negative kondisional (11) — TIDAK ada di CSV

Cara pakai: konfirmasi ke owner apakah produk/layanannya dijual. Kalau **tidak** dijual, tambahkan sebagai Phrase ke kedua campaign. Kalau dijual atau belum pasti, jangan diblokir.

| # | Negative (Phrase) | Blokir hanya jika | Catatan dari isi website |
| --- | --- | --- | --- |
| 1 | `"manekin anak"` | Tidak menjual manekin anak | Tidak ada di katalog website. Tanya owner; kalau tidak jual, tambahkan. |
| 2 | `"manekin bayi"` | Tidak menjual manekin bayi | Tidak ada di katalog website. Tanya owner; kalau tidak jual, tambahkan. |
| 3 | `"manekin kepala"` | Tidak menjual head display | Tidak ada di katalog website. Tanya owner dulu. |
| 4 | `"manekin kaki"` | Tidak menjual display kaki | Tidak ada di katalog website. Tanya owner dulu. |
| 5 | `"manekin plastik"` | Tidak menyediakan produk plastik | JANGAN blokir dulu: katalog memuat material Polyethylene (jenis plastik). |
| 6 | `"manekin setengah badan"` | Tidak menjual torso display non-jahit | JANGAN blokir dulu: halaman display menyebut torso manekin. |
| 7 | `"hanger plastik"` | Tidak menjual hanger plastik | Website hanya menampilkan hanger kayu & jepit. Tanya owner. |
| 8 | `"hanger kawat"` | Tidak menjual hanger kawat | Website hanya menampilkan hanger kayu & jepit. Tanya owner. |
| 9 | `"rak laundry"` | Tidak menyediakan rak laundry | Tidak ada di website. Aman ditambahkan setelah konfirmasi singkat. |
| 10 | `"reparasi manekin"` | Tidak menerima perbaikan | Layanan tidak disebut di website. Tanya owner. |
| 11 | `"cat ulang manekin"` | Tidak menerima refinishing | Custom finishing tersedia untuk pesanan; refinishing barang lama belum dikonfirmasi. |

## 5. Ad assets

Dipasang di level campaign untuk kedua campaign.

### Sitelinks (8)

| Link text | Kar. (≤25) | Description 1 | Kar. (≤35) | Description 2 | Kar. (≤35) | Final URL |
| --- | --- | --- | --- | --- | --- | --- |
| Lookbook Display | 16 | Inspirasi suasana display toko | 30 | Referensi butik dan showroom | 28 | `https://jualmanekin.com/lookbook/` |
| Katalog Manekin | 15 | Kategori, material dan ukuran | 29 | Susun penawaran multi item | 26 | `https://jualmanekin.com/katalog/` |
| Grosir B2B | 10 | Untuk brand, butik dan reseller | 31 | Minta penawaran sesuai jumlah | 29 | `https://jualmanekin.com/grosir-manekin/` |
| Manekin Full Body | 17 | Pria dan wanita untuk display | 29 | Konsultasi pose dan finishing | 29 | `https://jualmanekin.com/manekin-full-body/` |
| Custom Finishing | 16 | Warna, base dan detail logo | 27 | Sesuaikan identitas brand | 25 | `https://jualmanekin.com/kustom-finishing/` |
| Workshop Tangerang | 18 | Studio di Kota Tangerang | 24 | Kunjungan dengan janji temu | 27 | `https://jualmanekin.com/jual-manekin-tangerang/` |
| Manekin Wanita | 14 | Untuk butik, dress dan kebaya | 29 | Bandingkan proporsi dan pose | 28 | `https://jualmanekin.com/manekin-wanita/` |
| Manekin Pria | 12 | Untuk distro dan menswear | 25 | Cek bahu, pose dan finishing | 28 | `https://jualmanekin.com/manekin-pria/` |

`/lookbook/` hanya dipakai di sitelink, tidak pernah sebagai Final URL iklan.

### Callouts

| Callout | Kar. (≤25) |
| --- | --- |
| Workshop Kota Tangerang | 23 |
| Kirim Seluruh Indonesia | 23 |
| Pilihan Custom Finishing | 24 |
| Satuan & Volume Proyek | 22 |
| Konsultasi via WhatsApp | 23 |

### Structured snippet

Header `Types`: `Manekin Wanita`, `Manekin Pria`, `Sports Mannequin`, `Manekin Jahit`, `Hanger & Gawangan`.

### Call asset

`+62 856-7840-534` (negara: Indonesia). Pasang **hanya jika nomor ini menerima telepon suara**; nomor yang hanya dipakai chat WhatsApp akan membuang klik. Kalau tidak diangkat, hapus baris call asset sebelum posting, atau batasi jadwalnya ke jam kerja.

### Location asset

Tambahkan setelah Google Business Profile workshop terverifikasi. Tidak ada di CSV.

## 6. Cara impor ke Google Ads Editor

1. Buka Google Ads Editor, pilih akun yang benar, lalu **Get recent changes**.
2. **Account → Import → From file**, pilih `google-ads-editor-import.csv`.
3. Di layar pemetaan kolom: `Search Partners` dan `Display Network` boleh tidak terpetakan. Pengendali sebenarnya adalah kolom `Networks`.
4. **Review sebelum Post.** Cek satu per satu:
   - [ ] 2 campaign berstatus Paused, budget Rp33.000 dan Rp25.000 (pastikan mata uang akun IDR).
   - [ ] Networks hanya Google Search.
   - [ ] Location option = **Presence**, bukan "Presence or interest".
   - [ ] Maximum CPC bid limit = 2000 pada kedua campaign.
   - [ ] 8 lokasi ter-resolve tanpa peringatan (1 di C1, 7 di C2).
   - [ ] Negative muncul sebagai negative **campaign**, bukan keyword aktif.
   - [ ] Sitelink, callout, structured snippet, call asset terpasang. Jika ada yang ditolak parser, tambahkan manual dari bagian 5.
5. Jalankan **Check changes**, perbaiki error, lalu **Post**.
6. Set manual di UI karena tidak diatur CSV: Goal `Leads`, conversion goal `WhatsApp Lead`, AI Max OFF, Final URL expansion OFF, setting broad match campaign OFF, auto-apply OFF. Jika diminta deklarasi iklan politik Uni Eropa, jawab tidak.

Header kolom mengikuti dokumentasi resmi [CSV file columns](https://support.google.com/google-ads/editor/answer/57747) dan [import sitelinks](https://support.google.com/google-ads/editor/answer/56366). File ini **belum diuji impor** di Editor, jadi langkah review di atas wajib.

## 7. Conversion tracking: GTM → GA4 → Google Ads

### Urutan pasang

1. Buat container GTM, pasang di `src/layouts/Layout.astro` (berlaku untuk semua halaman yang memakai layout itu).
2. Di GTM: Google tag (GA4) pada semua halaman, plus **Conversion Linker**.
3. Aktifkan variabel bawaan `Click URL`. Buat trigger **Click - Just Links** dengan `Click URL` contains `wa.me/628567840534`.
4. Tag GA4 event `whatsapp_click` pada trigger tersebut, dengan parameter `page_path` dan `link_url`.
5. Tandai `whatsapp_click` sebagai key event di GA4, tautkan GA4 ke Google Ads, lalu buat conversion action (impor GA4 **atau** tag Google Ads langsung, pilih satu agar tidak terhitung dobel).
6. Aktifkan auto-tagging (GCLID).
7. Uji dengan Tag Assistant pada: floating WhatsApp, tombol di `/kontak/`, tombol paket di `/perlengkapan-display-toko-baju/`, **dan form penawaran** (form ini membuka `wa.me` lewat link sementara dari `src/scripts/showroom.ts`, jadi harus dipastikan ikut tertangkap).

### Tangga konversi

| Event | Arti | Sumber data | Peran di Google Ads |
| --- | --- | --- | --- |
| `whatsapp_click` | Micro: tombol WA diklik, belum tentu chat terkirim | GTM | Primary sementara |
| `whatsapp_inquiry` | Pesan benar-benar masuk | Catatan admin WA / CRM | Primary begitu bisa diimpor; `whatsapp_click` turun ke Secondary |
| `qualified_lead` | Produk, jumlah unit, dan kota kirim jelas | Admin / CRM, impor offline via GCLID | Target optimasi utama B2B |
| `quotation_sent` | Penawaran dikirim | CRM | Secondary |
| `purchase` | Pembayaran | CRM | Evaluasi ROAS |

Website tidak bisa mendeteksi pesan yang terkirim di WhatsApp. Untuk `whatsapp_inquiry` dan `qualified_lead`, simpan GCLID saat pengunjung mendarat dan sisipkan kode referensi pendek ke teks pesan WA, supaya admin bisa mencocokkan chat dengan klik. Sebelum itu ada, catat manual di spreadsheet: tanggal, halaman asal, produk, jumlah, kota, status.

Dengan Maximize Clicks, konversi belum memengaruhi bidding. Pertimbangkan Maximize Conversions setelah data konversi stabil (patokan praktis: sekitar 15–30 konversi dalam 30 hari).

### Pesan WhatsApp per intent

| Intent | Teks awal |
| --- | --- |
| General | Halo Link Manekin, saya ingin menanyakan harga dan ketersediaan manekin. |
| Grosir B2B | Halo Link Manekin, saya ingin meminta penawaran pengadaan manekin. Jenis: / Jumlah unit: / Finishing: / Kota kirim: |
| Custom | Halo Link Manekin, saya ingin memesan manekin dengan finishing custom. Model: / Warna: / Jumlah: / Kota kirim: |
| Lokal | Halo Link Manekin, saya ingin mengecek produk dan menjadwalkan kunjungan ke Kota Tangerang. |
| Perlengkapan | Halo Link Manekin, saya membutuhkan perlengkapan display toko. Jenis: / Jumlah: / Ukuran: / Kota kirim: |

## 8. Checklist launch 30 hari

### Hari 0 — sebelum menyalakan

- [ ] 4 LP baru live (HTTP 200), CTA WhatsApp terlihat tanpa scroll di mobile
- [ ] Cocokkan H1 hasil deploy: `/grosir-manekin/` (H1 "Supplier & Grosir Manekin untuk Toko, Brand dan Reseller"), `/manekin-full-body/` ("Jual Manekin Full Body untuk Display Toko Fashion"), `/jual-manekin-tangerang/` ("Toko Manekin Tangerang – Melayani Jakarta dan Jabodetabek"), `/manekin-hijab-gamis/` ("Jual Manekin Hijab dan Gamis untuk Butik Muslim")
- [ ] LP tidak memuat MOQ, harga satuan, klaim stok, atau status produksi yang belum dikonfirmasi owner
- [ ] GTM, GA4, conversion action terpasang dan lolos uji
- [ ] Billing aktif, CSV diimpor dan direview (bagian 6)
- [ ] Negative kondisional sudah dikonfirmasi ke owner

### Hari 1–3 — nyalakan Campaign 1 (AG01–AG03)

- [ ] Enable campaign, cek status iklan (Approved / Disapproved) dalam 24 jam
- [ ] Cek keyword "Low search volume" dan "Below first page bid"
- [ ] Pastikan klik berasal dari Google Search saja

### Hari 4–14 — Search Term mining **setiap hari** (10 menit)

- [ ] Query nonkomersial → tambah negative
- [ ] Query relevan dengan chat → tambah sebagai Exact di ad group yang tepat (cek tabel kepemilikan bagian 2)
- [ ] Query relevan tapi masuk ad group salah → tambah negative routing
- [ ] Cocokkan jumlah chat WA nyata dengan `whatsapp_click`

### Hari 15–21 — Search Term mining **3x seminggu**

- [ ] Evaluasi CPC rata-rata terhadap limit Rp2.000 dan Search impression share
- [ ] Keyword dengan ≥30 klik tanpa satu pun chat: periksa halaman tujuan, lalu pause bila memang tidak relevan (ambang ini patokan kerja, sesuaikan dengan data)
- [ ] Putuskan rollout Campaign 2 (tambahkan negative kota di C1 saat menyalakan)

### Hari 22–30 — keputusan

- [ ] Hitung cost per inquiry dan cost per qualified lead
- [ ] Nyalakan 1–2 ad group Fase 2 sesuai urutan di bagian 1
- [ ] Ganti headline berperforma "Low" setelah impresinya cukup
- [ ] Setelah itu Search Term mining **mingguan**

## 9. Dasar data & batasan

- Keyword, volume, CPC: `docs/keyword-research-ads.md` (Semrush Indonesia). Belum divalidasi dengan Keyword Planner akun ini.
- Klaim iklan diambil dari brief owner dan isi halaman website. Tidak ada klaim harga, promo, jumlah minimum, jumlah stok, atau status produksi.
- AG05 dan AG03 menawarkan konsultasi untuk hijab/gamis dan full body; pastikan produknya memang tersedia dan LP menampilkan foto aslinya.
- ID lokasi: daftar [Google Ads geo targets](https://developers.google.com/google-ads/api/data/geotargets) versi 2026-10-06.
- Budget, batas CPC, urutan fase, dan ambang evaluasi adalah rekomendasi untuk diuji, bukan prediksi hasil.
