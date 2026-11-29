"use strict";
const KATA_DASAR = ("yang dan di itu dengan untuk tidak ini dari dalam akan pada juga saya ke karena ada mereka bisa kita satu sudah atau kami harus oleh lebih telah dapat orang tahun dia bahwa seperti saat hanya kata jika baik saja lalu masih hari lain baru anak buku rumah air api batu kayu jalan kota desa pagi siang malam makan minum tidur lari main baca tulis lihat dengar pikir rasa hati mata kaki tangan kepala besar kecil panjang pendek tinggi rendah cepat lambat jauh dekat lama muda tua penuh ringan berat panas dingin merah putih hitam hijau biru ibu ayah adik kakak teman guru murid kelas meja kursi pintu jendela pohon bunga daun buah ikan ayam burung kuda laut gunung sungai hutan awan hujan angin bulan bintang").split(" ");
const KATA_LANJUT = ("memang pernah sesuai kemudian pertama terlalu tengah secara seluruh jelas pula naik yaitu belajar bekerja bermain berjalan berpikir membaca menulis mendengar membuat membawa memberi mencari menemukan pendidikan kebersihan kesehatan perjalanan pengalaman pengetahuan lingkungan masyarakat pemerintah teknologi komputer jaringan semangat keberanian persahabatan kejujuran kebudayaan perpustakaan pertandingan kemenangan latihan kecepatan ketepatan perhatian tantangan keberhasilan kesempatan perubahan pertanyaan jawaban sederhana penting berbagai beberapa sekarang sebelumnya selanjutnya meskipun sehingga walaupun sementara terhadap antara tanpa sampai sejak ketika apabila namun tetapi bahkan hampir selalu sering jarang mungkin tentu benar salah mudah sulit").split(" ");

/* Target kecepatan tiap level (kata per menit, 1 kata = 5 ketukan) */
const LEVEL = [
 {kpm:50,  kata:14, lawan:"Si Pemula",      warna:"#e8552f"},
 {kpm:55,  kata:16, lawan:"Pengintai",      warna:"#d9480f"},
 {kpm:60,  kata:18, lawan:"Penjaga Bukit",  warna:"#c2255c"},
 {kpm:65,  kata:20, lawan:"Pendekar Sungai",warna:"#9c36b5"},
 {kpm:70,  kata:22, lawan:"Si Kilat",       warna:"#6741d9"},
 {kpm:75,  kata:24, lawan:"Bayangan Hutan", warna:"#3b5bdb"},
 {kpm:80,  kata:26, lawan:"Jagoan Pelabuhan",warna:"#0b7285"},
 {kpm:90,  kata:28, lawan:"Panglima Angin", warna:"#5c4033"},
 {kpm:100, kata:30, lawan:"Maha Guru",      warna:"#343a40"},
 {kpm:110, kata:32, lawan:"Raja Ketik",     warna:"#101113"}
];

const CERITA = [
 {judul:"Desa yang Sunyi", kpm:25, lawan:"Pencuri Huruf", warna:"#e8552f",
  intro:"Pagi itu semua papan nama di Desa Aksara mendadak kosong. Komo, si komodo kecil, meminta bantuanmu untuk merebut kembali huruf yang dicuri.",
  teks:"Pagi itu desa terasa sunyi. Semua huruf di papan nama hilang. Komo berlari ke rumahmu dan meminta bantuan. Kamu mengikat tali sepatu, lalu berangkat bersama.",
  akhir:"Pencuri Huruf kabur ke arah hutan. Ia menjatuhkan secarik peta."},
 {judul:"Jejak di Hutan", kpm:30, lawan:"Penjaga Semak", warna:"#c2255c",
  intro:"Peta itu menunjuk ke jalan setapak di Hutan Bisik. Seseorang menunggu di balik semak.",
  teks:"Jalan setapak itu licin dan gelap. Daun kering berbunyi di bawah kaki. Dari balik semak, seorang penjaga muncul dan menantangmu beradu cepat.",
  akhir:"Penjaga Semak menyerah. Katanya, huruf-huruf dibawa ke seberang sungai."},
 {judul:"Jembatan Bambu", kpm:35, lawan:"Pendekar Arus", warna:"#6741d9",
  intro:"Satu-satunya jalan menyeberang adalah jembatan bambu yang dijaga Pendekar Arus.",
  teks:"Air sungai mengalir deras di bawah jembatan. Pendekar Arus berdiri tegak di tengahnya. \"Siapa pun boleh lewat,\" katanya, \"asal jarinya tidak ragu.\"",
  akhir:"Pendekar Arus memberi hormat dan membuka jalan menuju gunung."},
 {judul:"Lereng Berkabut", kpm:40, lawan:"Si Kabut", warna:"#0b7285",
  intro:"Kabut tebal menutup lereng. Kamu harus tetap fokus agar tidak tersesat.",
  teks:"Kabut membuat pandangan terbatas, tetapi kamu terus melangkah. Komo mengingatkan agar tetap tenang. Perhatikan satu kata, selesaikan, lalu lanjutkan ke kata berikutnya.",
  akhir:"Kabut menipis. Di puncak terlihat menara tua yang menyala."},
 {judul:"Menara Aksara", kpm:45, lawan:"Panglima Tinta", warna:"#343a40",
  intro:"Menara tempat huruf disimpan dijaga Panglima Tinta, tangan kanan sang dalang.",
  teks:"Tangga menara berputar tanpa henti. Setiap anak tangga menyimpan satu huruf yang hilang. Panglima Tinta mengayunkan kuasnya, namun semangatmu tidak padam.",
  akhir:"Pintu paling atas terbuka. Sang dalang sudah menunggu."},
 {judul:"Duel Terakhir", kpm:50, lawan:"Raja Bisu", warna:"#101113",
  intro:"Raja Bisu ingin dunia tanpa kata. Inilah pertarungan penentuan.",
  teks:"Raja Bisu tertawa tanpa suara. Kamu menarik napas, meletakkan jari di tombol awal, lalu mulai mengetik. Kata demi kata kembali bersinar, dan desa pun bisa bercerita lagi.",
  akhir:"Semua huruf pulang. Desa Aksara merayakan kemenanganmu!"}
];

const TEKS = [
 {judul:"Pagi di Sawah", teks:"Matahari terbit perlahan di balik bukit. Para petani berjalan menyusuri pematang sambil membawa cangkul. Burung pipit terbang rendah, mencari bulir padi yang mulai menguning."},
 {judul:"Kebiasaan Membaca", teks:"Membaca sepuluh halaman setiap hari terdengar sederhana. Namun dalam setahun, kebiasaan kecil itu bisa menjadi belasan buku. Pengetahuan tumbuh sedikit demi sedikit."},
 {judul:"Pasar Tradisional", teks:"Di pasar, penjual dan pembeli saling menawar dengan ramah. Aroma rempah bercampur dengan wangi buah segar. Setiap lapak punya cerita dan pelanggan setia masing-masing."},
 {judul:"Laut dan Nelayan", teks:"Sebelum fajar, nelayan sudah mendorong perahu ke air. Mereka membaca arah angin dan warna langit. Jika cuaca bersahabat, jala akan pulang dalam keadaan penuh."},
 {judul:"Belajar dari Kesalahan", teks:"Kesalahan bukan tanda untuk berhenti. Ia menunjukkan bagian mana yang perlu dilatih. Ketiklah dengan tenang, jaga ketepatan, lalu kecepatan akan menyusul."}
];
