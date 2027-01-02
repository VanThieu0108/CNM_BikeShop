<?php

namespace App\Http\Controllers\Api\Order;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\ListOrdersRequest;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Services\Order\OrderInventoryService;
use App\Services\Order\OrderQueryService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
    /**
     * Lấy lịch sử đơn hàng của người dùng.
     */
    public function index(
        ListOrdersRequest $request,
        OrderQueryService $orderQueryService
    ): JsonResponse {
        $validated = $request->validated();

        $orders = $orderQueryService->listForUser(
            user: $request->user(),
            page: (int) ($validated['page'] ?? 1),
            perPage: (int) ($validated['per_page'] ?? 10)
        );

        return ApiResponse::success(
            $orders,
            'Lấy lịch sử đơn hàng thành công.'
        );
    }

    /**
     * Tạo đơn hàng từ giỏ hàng.
     */
    public function store(
        StoreOrderRequest $request,
        OrderInventoryService $inventoryService
    ): JsonResponse {
        $validated = $request->validated();

        $order = $inventoryService->createFromCart(
            user: $request->user(),
            shippingAddress: $validated['shipping_address'],
            shippingFeeVnd: 0
        );

        $order->unsetRelation('user');

        return ApiResponse::success(
            $order,
            'Tạo đơn hàng thành công.',
            201
        );
    }
}