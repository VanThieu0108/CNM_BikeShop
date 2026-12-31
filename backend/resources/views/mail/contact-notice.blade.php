@extends('mail.layouts.branded')

@section('content')
    <h1 style="margin-top:0">Liên hệ mới từ website</h1>
    <p><strong>Người gửi:</strong> {{ $contactMessage->name }} ({{ $contactMessage->email }})</p>
    <p><strong>Chủ đề:</strong> {{ $contactMessage->subject }}</p>
    <p style="white-space:pre-wrap">{{ $contactMessage->message }}</p>
@endsection
