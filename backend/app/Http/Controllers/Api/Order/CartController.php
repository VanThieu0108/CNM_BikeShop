<?php

namespace App\Http\Controllers\Api\Order;

use App\Http\Controllers\Controller;
use App\Services\Order\CartService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(
        private readonly CartService $cartService
    ) {}

    public function show(Request $request)
    {
        $cart = $this->cartService->getCart(
            $request->user()
        );

        return ApiResponse::success(
            $cart,
            'Cart retrieved successfully'
        );
    }
}