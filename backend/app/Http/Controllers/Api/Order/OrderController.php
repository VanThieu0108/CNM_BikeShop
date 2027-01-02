<?php

namespace App\Http\Controllers\Api\Order;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Services\Order\OrderInventoryService;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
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

        return response()->json([
            'success' => true,
            'message' => 'Tạo đơn hàng thành công.',
            'data' => $order,
        ], 201);
    }
}