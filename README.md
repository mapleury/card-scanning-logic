# ISC Attendance Versi Rebuild

Sistem absensi ISC dirancang menggunakan alur kiosk sederhana yang terdiri dari tiga tahap:

**Login → Input Nama → Pemindaian Kartu**

Versi ini merupakan hasil pembangunan ulang dari tiga berkas asli dengan pendekatan yang lebih terstruktur, konsisten, dan mudah dikembangkan. Seluruh halaman menggunakan sistem desain hitam putih yang seragam serta memanfaatkan satu modul Firebase yang digunakan bersama.

---

# Struktur Proyek

```text
isc-attendance/
├── login.html        Halaman login
├── input.html        Halaman pengisian nama
├── scan.html         Kamera, pemindaian, dan pencatatan absensi
├── css/
│   └── style.css     Sistem desain bersama
└── js/
    ├── firebase-config.js   Konfigurasi Firebase
    └── db.js                Modul pencatatan absensi
```

---

# Perubahan dari Versi Sebelumnya

Versi rebuild ini melakukan beberapa penyempurnaan penting.

### 1. Satu Berkas CSS untuk Seluruh Halaman

Pada versi sebelumnya, setiap halaman memiliki blok `<style>` masing-masing sehingga kode menjadi berulang dan sulit dipelihara.

Kini seluruh tampilan menggunakan satu berkas:

```text
css/style.css
```

Perubahan desain cukup dilakukan di satu tempat sehingga proses pengembangan menjadi lebih efisien.

---

### 2. Satu Modul Firebase Bersama

Sebelumnya setiap halaman melakukan inisialisasi Firebase secara terpisah.

Pada versi ini seluruh proses penyimpanan data ditangani oleh:

```text
js/db.js
```

Pendekatan ini membuat kode lebih rapi, mengurangi duplikasi, dan mempermudah proses pemeliharaan.

---

### 3. Menghapus Pemanggilan Otomatis `markAbsent()`

Pada versi lama, halaman `input.html` langsung menuliskan status:

```text
"absent"
```

ke Firebase ketika halaman dibuka, bahkan sebelum kartu dipindai.

Hal tersebut menyebabkan data absensi dapat tercatat secara tidak tepat.

Pada versi rebuild, data hanya disimpan ketika proses pemindaian kartu berhasil dilakukan.

---

### 4. Menghapus `opencv.js`

Berkas `opencv.js` sebelumnya dimuat pada halaman pemindaian, namun tidak digunakan untuk proses pengolahan citra apa pun.

Akibatnya halaman menjadi lebih berat tanpa memberikan fungsi tambahan.

Karena tidak digunakan, pustaka tersebut dihapus.

---

### 5. Menghapus Efek Kamera Terbalik

Versi sebelumnya menggunakan:

```css
transform: scaleX(-1);
```

Efek ini cocok untuk kamera swafoto, tetapi tidak sesuai untuk pembacaan kartu identitas karena teks pada kartu menjadi terbalik.

Kamera sekarang ditampilkan secara normal sehingga proses pemindaian lebih mudah dilakukan.

---

### 6. Tidak Menggunakan Aset Gambar Eksternal

Beberapa berkas gambar seperti:

```text
assets/*.svg
*.png
```

tidak tersedia pada proyek asli sehingga antarmuka dapat menampilkan gambar yang hilang.

Pada versi ini seluruh elemen antarmuka dibuat menggunakan CSS dan SVG bawaan sehingga tampilan tetap konsisten tanpa ketergantungan terhadap aset eksternal.

---

### 7. Dapat Dijalankan Tanpa Firebase

Aplikasi dapat langsung digunakan tanpa membuat proyek Firebase terlebih dahulu.

Sistem akan secara otomatis menggunakan mode simulasi (Mock Mode).

---

# Mode Simulasi (Mock Mode)

Berkas:

```text
js/firebase-config.js
```

masih berisi nilai contoh seperti:

```javascript
"YOUR_API_KEY"
```

Selama konfigurasi tersebut belum diisi, sistem akan menyimpan data absensi ke:

```text
localStorage
```

pada browser.

Setiap proses penyimpanan juga akan ditampilkan pada Console sehingga pengembang dapat melihat bahwa proses pencatatan berjalan dengan baik.

### Cara mencoba:

1. Buka `login.html`.
2. Masuk menggunakan akun demo:

```text
Username : admin
Password : isc2026
```

3. Masukkan nama.
4. Tekan tombol **Scan Kartu**.

Status akan ditampilkan pada layar dan Console browser akan menunjukkan:

```text
[MOCK FIREBASE]
```

Data simulasi dapat dilihat melalui:

```text
Developer Tools
→ Application
→ Local Storage
→ mockAttendance
```

---

# Menghubungkan Proyek ke Firebase

## 1. Membuat Proyek Firebase

Buka:

```text
https://console.firebase.google.com
```

Kemudian:

* Pilih **Add Project**
* Masukkan nama proyek
* Ikuti proses pembuatan hingga selesai

---

## 2. Membuat Realtime Database

Masuk ke:

```text
Build → Realtime Database
```

Lalu:

1. Pilih **Create Database**
2. Tentukan region terdekat
3. Gunakan **Test Mode** untuk tahap awal

Mode ini hanya digunakan untuk pengujian.

---

## 3. Mendaftarkan Aplikasi Web

Pada halaman proyek:

```text
Project Overview → </> (Web)
```

Kemudian:

* Beri nama aplikasi
* Hosting tidak wajib diaktifkan
* Pilih **Register App**

Firebase akan memberikan konfigurasi berikut:

```javascript
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  databaseURL: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "..."
};
```

---

## 4. Mengisi `firebase-config.js`

Salin seluruh konfigurasi yang diberikan Firebase ke:

```text
js/firebase-config.js
```

Ganti seluruh nilai:

```text
YOUR_...
```

dengan data yang sesuai.

Setelah halaman dimuat ulang, indikator pada sistem akan berubah dari:

```text
Mode Demo
```

menjadi:

```text
Terhubung ke Firebase
```

Tidak diperlukan perubahan pada berkas lainnya karena `db.js` akan mendeteksi konfigurasi secara otomatis.

---

## 5. Mengamankan Database

Mode pengujian memberikan izin baca dan tulis kepada siapa saja.

Aturan bawaan sebaiknya diganti menjadi:

```json
{
  "rules": {
    "attendance": {
      ".read": false,
      ".write": false
    }
  }
}
```

Setelah itu, sistem autentikasi dapat ditambahkan menggunakan Firebase Authentication agar akses database hanya diberikan kepada pengguna yang sah.

---

# Sistem Login

Halaman login saat ini masih menggunakan pasangan akun yang ditulis langsung pada JavaScript:

```text
admin / isc2026
```

Metode ini cukup untuk demonstrasi, tetapi tidak aman untuk penggunaan sebenarnya.

Siapa pun dapat membuka Developer Tools dan melihat kata sandi yang tersimpan di dalam kode.

Selain itu, perubahan kata sandi hanya dapat dilakukan dengan mengubah kode dan mengunggah ulang aplikasi.

Solusi yang disarankan adalah menggunakan:

```text
Firebase Authentication
```

Langkahnya:

```text
Build → Authentication
```

Kemudian aktifkan metode:

```text
Email/Password
```

Setelah akun pengguna dibuat, fungsi login dapat diganti menggunakan:

```javascript
signInWithEmailAndPassword()
```

Dengan pendekatan ini, autentikasi menjadi lebih aman dan mudah dikelola.

---

# Catatan Desain

Sistem antarmuka dirancang untuk memberikan kesan bersih, profesional, dan fokus terhadap proses pemindaian.

### Warna

* Hitam dan abu gelap sebagai warna utama.
* Putih untuk teks dan elemen penting.
* Merah digunakan khusus untuk kondisi kesalahan atau peringatan.

Pendekatan ini menjaga kontras dan memudahkan pembacaan.

---

### Tipografi

Tiga jenis huruf digunakan sesuai fungsinya:

* **Space Grotesk** untuk judul dan heading.
* **Inter** untuk isi teks dan formulir.
* **JetBrains Mono** untuk indikator status, label data, dan informasi sistem.

Penggunaan huruf monospace memberikan kesan teknis yang sesuai dengan perangkat pemindai.

---

### Tampilan Pemindai

Elemen utama pada halaman scan adalah area bidik kamera.

Empat sudut penanda mengelilingi area pemindaian dan akan bereaksi ketika proses scan berlangsung.

Garis pemindaian tipis bergerak secara perlahan untuk memberikan indikasi bahwa sistem sedang bekerja dan memantau objek yang berada di depan kamera.

Pendekatan ini membantu pengguna memahami bahwa perangkat sedang aktif dan siap melakukan proses absensi.
