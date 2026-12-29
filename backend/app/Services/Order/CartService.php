<?php

namespace App\Services\Order;

use App\Models\CartItem;
use App\Models\User;

class CartService
{
    public function getCart(User $user): array
    {
        // Lấy giỏ hàng của người đang đăng nhập.
        $cart = $user->cart()
            ->with('items.product.images')
            ->first();

        // Chuyển dữ liệu giỏ hàng sang cấu trúc trả về API.
        $items = ($cart?->items ?? collect())
            ->map(function (CartItem $item): array {
                $product = $item->product;

                $image = $product->images
                    ->firstWhere('is_primary', true)
                    ?? $product->images->first();

                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'unit_price_vnd' => $product->price_vnd,
                    'line_total_vnd' => 
                        $product->price_vnd * $item->quantity,

                    'product' => [
                        'id' => $product->id,
                        'name' => $product->name,
                        'sku' => $product->sku,
                        'slug' => $product->slug,
                        'price_vnd' => $product->price_vnd,
                        'stock_quantity' => $product->stock_quantity,
                        'status' => $product->status,
                        'image_url' => $image?->image_url,
                    ],
                ];
            })
            ->values();

        return [
            'id' => $cart?->id,
            'status' => $cart?->status ?? 'active',
            'items' => $items->all(),
            'total_quantity' => $items->sum('quantity'),
            'subtotal_vnd' => $items->sum('line_total_vnd'),
        ];
    }
}