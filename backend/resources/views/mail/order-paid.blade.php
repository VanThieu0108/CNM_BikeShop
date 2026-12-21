<h1>Cảm ơn bạn đã thanh toán</h1>
<p>Đơn hàng <strong>{{ $order->order_number }}</strong> đã được xác nhận thanh toán.</p>
<ul>
    @foreach ($order->items as $item)
        <li>{{ $item->product_name }} × {{ $item->quantity }} — {{ number_format($item->line_total_vnd, 0, ',', '.') }} ₫</li>
    @endforeach
</ul>
<p>Tổng cộng: {{ number_format($order->total_vnd, 0, ',', '.') }} ₫</p>
