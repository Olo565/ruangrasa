<!doctype html>
<html lang="id">
<body style="margin:0;background:#f7f4ec;font-family:Arial,sans-serif;color:#344638;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f4ec;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;border:1px solid #dfe5db;">
        <tr><td style="background:#82977a;padding:20px 24px;color:#ffffff;"><strong>RuangRasa</strong></td></tr>
        <tr><td style="padding:24px;">
          <h1 style="font-size:20px;margin-top:0;">Terima kasih, {{ $data['name'] }}</h1>
          <p style="line-height:1.6;">Pesanmu telah diterima dan berhasil dikirim kepada pengelola RuangRasa. Pengelola akan meninjau pesan tersebut.</p>
          <p><strong>Kategori:</strong> {{ $data['category'] }}</p>
          <p><strong>Subjek:</strong> {{ $data['subject'] }}</p>
          <p style="color:#667267;font-size:13px;">Pesan ini adalah konfirmasi pengiriman otomatis.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
