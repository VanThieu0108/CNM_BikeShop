<?php

namespace App\Http\Controllers\Api\Order;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\StoreCartItemRequest;
use App\Services\Order\CartService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use App\Http\Requests\Order\UpdateCartItemRequest;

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

    public function update(
        UpdateCartItemRequest $request,
        int $id
    ) {
        $data = $request->validated();

        $cart = $this->cartService->updateItem(
            $request->user(),
            $id,
            (int) $data['quantity']
        );

        return ApiResponse::success(
            $cart,
            'Cart item updated successfully'
        );
    }

    public function destroy(
        Request $request,
        int $id
    ) {
        $cart = $this->cartService->removeItem(
            $request->user(),
            $id
        );

        return ApiResponse::success(
            $cart,
            'Cart item removed successfully'
        );
    }

}