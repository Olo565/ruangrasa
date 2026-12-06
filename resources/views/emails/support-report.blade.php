<!doctype html>
<html lang="id">
<body style="margin:0;background:#f7f4ec;font-family:Arial,sans-serif;color:#344638;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f4ec;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #dfe5db;">
        <tr><td style="background:#344638;padding:20px 24px;color:#ffffff;"><strong>RuangRasa - Laporan Pengguna</strong></td></tr>
        <tr><td style="padding:24px;">
          <p><strong>Nama:</strong> {{ $data['name'] }}</p>
          <p><strong>Email:</strong> {{ $data['email'] }}</p>
          <p><strong>Kategori:</strong> {{ $data['category'] }}</p>
          <p><strong>Subjek:</strong> {{ $data['subject'] }}</p>
          <p><strong>Waktu pengiriman:</strong> {{ $data['sent_at']->timezone(config('app.timezone'))->format('d M Y H:i:s T') }}</p>
          <hr style="border:none;border-top:1px solid #dfe5db;margin:20px 0;">
          <p style="white-space:pre-wrap;line-height:1.6;">{{ $data['message'] }}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
