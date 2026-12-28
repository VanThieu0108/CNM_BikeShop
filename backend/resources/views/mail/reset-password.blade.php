<h1>Đặt lại mật khẩu</h1>
<p>Xin chào <strong>{{ $user->name }}</strong>,</p>
<p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản Bike Shop của bạn.</p>
<p>
    <a href="{{ $resetUrl }}" style="display:inline-block;padding:10px 18px;background-color:#047857;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">
        Đặt lại mật khẩu
    </a>
</p>
<p>Nếu nút trên không hoạt động, hãy sao chép và dán đường dẫn sau vào trình duyệt:</p>
<p><a href="{{ $resetUrl }}">{{ $resetUrl }}</a></p>
<p>Liên kết này sẽ hết hạn sau {{ $expireMinutes }} phút. Nếu bạn không yêu cầu đặt lại mật khẩu, bạn có thể bỏ qua email này.</p>
