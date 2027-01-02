<?php

namespace App\Services\Order;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class OrderQueryService
{
    /**
     * Lấy danh sách đơn hàng của người dùng đang đăng nhập.
     */
    public function listForUser(
        User $user,
        int $page = 1,
        int $perPage = 10
    ): LengthAwarePaginator {
        return $user->orders()
            ->select([
                'id',
                'order_number',
                'status',
                'payment_status',
                'subtotal_vnd',
                'shipping_fee_vnd',
                'total_vnd',
                'created_at',
            ])
            ->withCount('items')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(
                $perPage,
                ['*'],
                'page',
                $page
            );
    }
}