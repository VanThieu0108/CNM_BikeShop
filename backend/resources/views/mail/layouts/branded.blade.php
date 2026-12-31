<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? config('app.name') }}</title>
</head>
<body style="margin:0;background:#f1f5f9;color:#0f172a;font-family:Arial,sans-serif;line-height:1.6">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px;background:#f1f5f9">
        <tr><td align="center">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#fff;border-radius:16px;overflow:hidden">
                <tr><td style="padding:22px 28px;background:#047857;color:#fff;font-size:20px;font-weight:bold">Bike Shop</td></tr>
                <tr><td style="padding:28px">@yield('content')</td></tr>
                <tr><td style="padding:18px 28px;background:#f8fafc;color:#64748b;font-size:12px">Email tự động từ Bike Shop. Vui lòng không trả lời email này.</td></tr>
            </table>
        </td></tr>
    </table>
</body>
</html>
