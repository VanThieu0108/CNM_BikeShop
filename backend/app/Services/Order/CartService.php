<?php

namespace App\Services\Order;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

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

    public function addItem(
        User $user,
        int $productId,
        int $quantity
    ): array {
        return DB::transaction(function () use (
            $user,
            $productId,
            $quantity
        ): array {

            // Tạo giỏ hàng nếu chưa tồn tại.
            Cart::query()->upsert(
                [
                    [
                        'user_id' => $user->id,
                        'status' => 'active',
                    ],
                ],
                ['user_id'],
                ['user_id']
            );

            // Khóa giỏ hàng trong quá trình cập nhật.
            $cart = Cart::query()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Tìm sản phẩm trong giỏ hàng.
            $item = $cart->items()
                ->where('product_id', $productId)
                ->lockForUpdate()
                ->first();

            // Lấy và khóa sản phẩm trong database.
            $product = Product::query()
                ->whereKey($productId)
                ->lockForUpdate()
                ->first();

            // Kiểm tra sản phẩm có đang hoạt động không.
            if (!$product || $product->status !== 'active') {
                throw ValidationException::withMessages([
                    'product_id' => [
                        'This product is not available.'
                    ],
                ]);
            }

            // Tính số lượng sau khi thêm.
            $newQuantity = ($item?->quantity ?? 0) + $quantity;

            // Kiểm tra tồn kho.
            if ($newQuantity > $product->stock_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => [
                        'Insufficient stock.'
                    ],
                ]);
            }

            // Cộng số lượng nếu sản phẩm đã tồn tại.
            if ($item) {
                $item->update([
                    'quantity' => $newQuantity,
                ]);
            } else {
                // Thêm sản phẩm mới vào giỏ hàng.
                $cart->items()->create([
                    'product_id' => $productId,
                    'quantity' => $quantity,
                ]);
            }

            // Kích hoạt lại giỏ hàng.
            $cart->update([
                'status' => 'active',
            ]);

            return $this->getCart($user);

        }, attempts: 3);
    }

    public function updateItem(
        User $user,
        int $itemId,
        int $quantity
    ): array {
        return DB::transaction(function () use (
            $user,
            $itemId,
            $quantity
        ): array {

            // Lấy và khóa giỏ hàng của người dùng.
            $cart = Cart::query()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Tìm sản phẩm thuộc giỏ hàng hiện tại.
            $item = $cart->items()
                ->whereKey($itemId)
                ->lockForUpdate()
                ->firstOrFail();

            // Lấy và khóa sản phẩm.
            $product = Product::query()
                ->whereKey($item->product_id)
                ->lockForUpdate()
                ->first();

            // Kiểm tra sản phẩm còn hoạt động không.
            if (!$product || $product->status !== 'active') {
                throw ValidationException::withMessages([
                    'product_id' => [
                        'This product is not available.'
                    ],
                ]);
            }

            // Kiểm tra số lượng tồn kho.
            if ($quantity > $product->stock_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => [
                        'Insufficient stock.'
                    ],
                ]);
            }

            // Cập nhật số lượng mới.
            $item->update([
                'quantity' => $quantity,
            ]);

            // Trả về giỏ hàng đã được cập nhật.
            return $this->getCart($user);

        }, attempts: 3);
    }

    public function removeItem(
        User $user,
        int $itemId
    ): array {
        return DB::transaction(function () use (
            $user,
            $itemId
        ): array {

            // Lấy và khóa giỏ hàng của người dùng.
            $cart = Cart::query()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Tìm sản phẩm thuộc giỏ hàng hiện tại.
            $item = $cart->items()
                ->whereKey($itemId)
                ->lockForUpdate()
                ->firstOrFail();

            // Xóa sản phẩm khỏi giỏ hàng.
            $item->delete();

            // Trả về giỏ hàng sau khi xóa.
            return $this->getCart($user);

        }, attempts: 3);
    }

}