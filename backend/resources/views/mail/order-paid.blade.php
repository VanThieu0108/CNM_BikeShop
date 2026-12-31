@extends('mail.layouts.branded')

@section('content')
    @php
        $paidAt = $order->payments->sortByDesc('paid_at')->first()?->paid_at ?? $order->updated_at;
        $shippingAddress = collect([$order->shipping_address_line, $order->shipping_ward, $order->shipping_district, $order->shipping_city])->filter()->implode(', ');
    @endphp
    <h1 style="margin-top:0">Cảm ơn {{ $order->shipping_name }}!</h1>
    <p>Thanh toán cho đơn hàng <strong>{{ $order->order_number }}</strong> đã được xác nhận.</p>
    <p>Thời gian: {{ $paidAt?->timezone('Asia/Ho_Chi_Minh')->format('d/m/Y H:i') }}</p>
    <h2 style="font-size:18px">Xe đạp trong đơn</h2>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse">
        <thead><tr style="background:#ecfdf5;text-align:left"><th>Tên xe</th><th>Số lượng</th><th>Thành tiền</th></tr></thead>
        <tbody>
            @foreach ($order->items as $item)
                <tr style="border-bottom:1px solid #e2e8f0"><td>{{ $item->product_name }}</td><td>{{ $item->quantity }}</td><td>{{ number_format($item->line_total_vnd, 0, ',', '.') }} ₫</td></tr>
            @endforeach
            @if ($order->shipping_fee_vnd > 0)
                <tr><td colspan="2">Phí vận chuyển</td><td>{{ number_format($order->shipping_fee_vnd, 0, ',', '.') }} ₫</td></tr>
            @endif
        </tbody>
    </table>
    <p style="font-size:18px;font-weight:bold">Tổng thanh toán: {{ number_format($order->total_vnd, 0, ',', '.') }} ₫</p>
    <h2 style="font-size:18px">Địa chỉ giao hàng</h2>
    <p>{{ $order->shipping_name }}<br>{{ $order->shipping_phone }}<br>{{ $shippingAddress }}</p>
@endsection
