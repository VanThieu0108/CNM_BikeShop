<?php

namespace App\Http\Controllers\Api\Order;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\StoreCartItemRequest;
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

    public function store(StoreCartItemRequest $request)
    {
        $data = $request->validated();

        $cart = $this->cartService->addItem(
            $request->user(),
            (int) $data['product_id'],
            (int) $data['quantity']
        );

        return ApiResponse::success(
            $cart,
            'Product added to cart successfully'
        );
    }
}