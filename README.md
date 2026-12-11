# Task Manager

Aplikasi pengelola tugas sederhana dengan Svelte 5, SvelteKit, TypeScript, Drizzle ORM, dan SQLite.
Panduan ini ditujukan untuk membantu developer baru memahami alur dan lokasi kode sebelum mengubahnya.

## Mulai menjalankan aplikasi

1. Pasang dependency:

   ```bash
   npm install
   ```

2. Buat file `.env` dari contoh:

   ```powershell
   Copy-Item .env.example .env
   ```

   Atur `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `.env`. Jangan commit file `.env` atau data database.

3. Buat schema database dan akun admin lokal:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

Buka URL lokal yang ditampilkan Vite di terminal.

## Cara membaca alur aplikasi

Contoh saat pengguna membuka daftar tugas:

```text
Browser
  -> src/routes/tasks/+page.server.ts (load)
  -> src/lib/features/tasks/server/queries.ts
  -> src/lib/server/db/index.ts
  -> SQLite
  -> data kembali ke +page.svelte dan komponen task
```

Contoh saat pengguna mengubah data melalui form:

```text
Form di halaman
  -> server action di +page.server.ts
  -> validasi dengan Zod
  -> fungsi mutation task
  -> operasi Drizzle
  -> SQLite
  -> hasil sukses atau error kembali ke halaman
```

Route server adalah batas antara browser dan backend. Komponen `.svelte` menampilkan data dan
mengirim form; komponen tidak boleh mengakses database atau mengimpor kode dari `src/lib/server/`.

## Tanggung jawab folder

| Lokasi                               | Tanggung jawab                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------------- |
| `src/routes/`                        | Halaman, pemuatan data, server actions, redirect, dan respons HTTP                 |
| `src/lib/features/tasks/components/` | Tampilan yang khusus untuk fitur task                                              |
| `src/lib/features/tasks/server/`     | Query dan fungsi task yang dipanggil route server                                  |
| `src/lib/server/db/`                 | Koneksi SQLite, definisi tabel, validasi server, dan operasi database              |
| `src/lib/server/auth.ts`             | Hash password dan pengelolaan session                                              |
| `drizzle/`                           | Riwayat perubahan schema database; jangan mengedit database produksi secara manual |
| `scripts/`                           | Perintah operasional yang dijalankan secara sengaja dari terminal                  |
| `tests/`                             | Unit test dan test browser                                                         |

### Route yang sering dibaca

- `/login`: `src/routes/login/+page.server.ts` memeriksa kredensial dan membuat session.
- `/tasks`: `src/routes/tasks/+page.server.ts` memuat daftar, filter, dan menangani aksi task.
- `/tasks/new`: `src/routes/tasks/new/+page.server.ts` memvalidasi dan membuat task.
- `/tasks/[id]`: `src/routes/tasks/[id]/+page.server.ts` memuat, mengubah, dan menghapus task.
- `src/hooks.server.ts`: membaca session pada request dan menerapkan kontrol global.

## Istilah penting

- **Route**: pasangan file SvelteKit yang membentuk halaman atau endpoint.
- **Load function**: fungsi server untuk mengambil data yang dibutuhkan halaman.
- **Server action**: fungsi server yang menerima form `POST` dan memproses perubahan.
- **Schema**: aturan bentuk dan validitas data, misalnya batas panjang judul task.
- **Query**: operasi membaca database.
- **Mutation**: operasi yang mengubah database, seperti membuat atau menghapus task.
- **Migration**: perubahan schema database yang disimpan sebagai file dan dapat diterapkan berurutan.
- **Session**: bukti login yang disimpan sebagai cookie aman dan diverifikasi server.
- **`ownerId`**: identitas pemilik task; setiap query/mutation harus membatasi data ke pemiliknya.

## Cara menambahkan perubahan kecil

Untuk menambah field pada form task:

1. Periksa tipe/schema task dan validasi server.
2. Tambahkan field ke form dan tampilkan error validasi bila input tidak valid.
3. Pastikan server action meneruskan field yang sudah tervalidasi ke mutation.
4. Ubah schema Drizzle dan buat migration dengan `npm run db:generate`.
5. Terapkan migration lokal dengan `npm run db:migrate`.
6. Tambahkan test untuk perilaku baru, lalu jalankan pemeriksaan di bawah.

Jangan menerima `ownerId` dari form. Ambil identitas pengguna dari `locals.user` di server. Untuk setiap
perubahan database, cari pola yang sudah ada sebelum membuat helper baru.

## Pemeriksaan sebelum selesai

```bash
npm run check
npm run lint
npm run test
npm run test:e2e
npm run build
```

- `check`: pemeriksaan tipe TypeScript dan Svelte.
- `lint`: pemeriksaan format Prettier dan aturan ESLint.
- `test`: unit test.
- `test:e2e`: test browser, termasuk alur login dan pemeriksaan aksesibilitas otomatis.
- `build`: memastikan aplikasi dapat dibangun untuk production.

E2E menggunakan nilai admin dari environment dan menyiapkan database sebelum tes. Jangan jalankan E2E
terhadap database production.

## Perintah database

```bash
npm run db:generate      # Buat file migration dari perubahan schema
npm run db:migrate       # Terapkan migration
npm run db:seed          # Buat admin lokal dan data contoh bila diperlukan
npm run db:reset-admin   # Perbarui password admin dari .env dan cabut session aktif
npm run db:backup        # Buat backup SQLite online dan periksa integritasnya
```

Backup disimpan di `backups/` dan tidak boleh dimasukkan ke Git. Untuk restore, hentikan aplikasi,
pulihkan file backup ke lokasi database, lalu jalankan migration dan verifikasi endpoint `/ready`.
Di production, simpan backup terenkripsi di luar host dan uji proses restore berkala.

## Batas penggunaan SQLite

SQLite sesuai untuk aplikasi lokal atau deployment satu instance dengan persistent storage. Jangan
menjalankan beberapa instance aplikasi yang masing-masing menulis ke file SQLite sendiri. Enkripsi
disk/backup, TLS, firewall/WAF, monitoring, dan pengujian penetrasi harus disediakan atau diverifikasi
di lingkungan deployment; source code saja tidak membuktikan kontrol tersebut.
