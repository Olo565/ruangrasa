# Database

MySQL (InnoDB, `utf8mb4`, `utf8mb4_unicode_ci`). Semua foreign key `ON DELETE CASCADE` dari `users`, sehingga menghapus akun menghapus seluruh datanya.

```mermaid
erDiagram
    users ||--o| user_settings : memiliki
    users ||--o{ mood_entries : mencatat
    users ||--o{ journal_entries : menulis
    users ||--o{ chat_sessions : bercerita
    chat_sessions ||--o{ chat_messages : berisi
    users ||--o| music_preferences : memilih
    users ||--o{ saved_music_tracks : menyimpan
```

| Tabel | Kolom utama | Indeks / catatan |
|---|---|---|
| `users` | id, name, email (unik), password (hash), remember_token | `email` unik |
| `user_settings` | user_id (unik), save_chat_history (bool, bawaan true), ai_consent (bool, bawaan false), ai_consent_at | FK cascade |
| `mood_entries` | user_id, mood (sedih/lelah/kecewa/cemas/marah/tenang/bahagia), intensity 1–5 nullable, note (terenkripsi), entry_date | index `(user_id, entry_date)` |
| `journal_entries` | user_id, title (terenkripsi), body (longText, terenkripsi), mood nullable, entry_date | index `(user_id, entry_date)` |
| `chat_sessions` | user_id, title (terenkripsi), last_message_at | index `(user_id, last_message_at)` |
| `chat_messages` | chat_session_id, role (user/assistant), content (longText, terenkripsi) | FK cascade ke `chat_sessions`; hanya terisi untuk percakapan yang disimpan |
| `music_preferences` | user_id (unik), genres (JSON), instrumental_only | FK cascade |
| `saved_music_tracks` | user_id, provider (Spotify/Jamendo), track_id, title, artist, album, image_url, audio_url, source_url, license_url | Unik per pengguna, sumber, dan track; FK cascade. Menyimpan metadata dan tautan resmi, bukan berkas musik. |

Catatan:
- Kolom bertanda *terenkripsi* memakai cast `encrypted` Laravel (AES-256 dengan `APP_KEY`). Ukuran ciphertext lebih besar dari teks asli; kolom dibuat `text`/`longText`.
- `mood`, `role` disimpan sebagai string; validasi memakai `Rule::enum(Mood::class)`.
- Tabel sesi dan cache tidak dibuat: `SESSION_DRIVER=file`, `CACHE_STORE=file`.
- Percakapan sementara tidak punya tabel.
- Seeder produksi kosong. `DemoSeeder` hanya berjalan di `APP_ENV=local`, membuat akun `demo@ruangrasa.test` dengan password acak yang ditampilkan sekali.
