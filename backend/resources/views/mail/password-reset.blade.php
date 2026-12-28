@extends('mail.layouts.branded')

@section('content')
    <h1 style="margin-top:0">Đặt lại mật khẩu</h1>
    <p>Chào {{ $user->name }}, chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản Bike Shop của bạn.</p>
    <p><a href="{{ $resetUrl }}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#047857;color:#fff;text-decoration:none">Đặt lại mật khẩu</a></p>
    <p>Nếu nút không hoạt động, mở đường dẫn sau:<br><a href="{{ $resetUrl }}">{{ $resetUrl }}</a></p>
    <p>Liên kết có hiệu lực đến {{ $expiresAt->timezone('Asia/Ho_Chi_Minh')->format('d/m/Y H:i') }}. Nếu bạn không yêu cầu, có thể bỏ qua email này.</p>
@endsection
