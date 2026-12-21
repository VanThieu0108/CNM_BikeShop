<?php

namespace App\Services\Order;

use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** Shared transactional inventory operations for order creation/cancellation. */
class OrderInventoryService
{
    public function createFromCart(User $user, array $shippingAddress, int $shippingFeeVnd = 0): Order
    {
        return DB::transaction(function () use ($user, $shippingAddress, $shippingFeeVnd): Order {
            $cart = Cart::query()->where('user_id', $user->id)->lockForUpdate()->first();

            if (! $cart) {
                throw ValidationException::withMessages(['cart' => ['Your cart is empty.']]);
            }

            $cartItems = $cart->items()->orderBy('id')->lockForUpdate()->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages(['cart' => ['Your cart is empty.']]);
            }

            $productIds = $cartItems->pluck('product_id')->unique()->sort()->values();
            $lockedProducts = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($cartItems as $cartItem) {
                $product = $lockedProducts->get($cartItem->product_id);
                if (! $product || $product->status !== 'active') {
                    throw ValidationException::withMessages(['cart' => ['A product in your cart is no longer available.']]);
                }
                if ($product->stock_quantity < $cartItem->quantity) {
                    throw ValidationException::withMessages(['cart' => ["Insufficient stock for {$product->name}."]]);
                }
            }

            $subtotalVnd = 0;
            foreach ($cartItems as $cartItem) {
                $product = $lockedProducts->get($cartItem->product_id);
                $lineTotal = $product->price_vnd * $cartItem->quantity;
                $subtotalVnd += $lineTotal;
                $product->decrement('stock_quantity', $cartItem->quantity);
            }

            $order = $user->orders()->create([
                'order_number' => 'BS-'.strtoupper((string) Str::ulid()),
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'subtotal_vnd' => $subtotalVnd,
                'shipping_fee_vnd' => $shippingFeeVnd,
                'total_vnd' => $subtotalVnd + $shippingFeeVnd,
                'shipping_name' => $shippingAddress['name'],
                'shipping_phone' => $shippingAddress['phone'],
                'shipping_address_line' => $shippingAddress['address_line'],
                'shipping_ward' => $shippingAddress['ward'] ?? null,
                'shipping_district' => $shippingAddress['district'] ?? null,
                'shipping_city' => $shippingAddress['city'],
                'customer_note' => $shippingAddress['note'] ?? null,
            ]);

            foreach ($cartItems as $cartItem) {
                $product = $lockedProducts->get($cartItem->product_id);
                $image = $product->images()->where('is_primary', true)->first() ?? $product->images()->first();
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'sku' => $product->sku,
                    'image_url' => $image?->image_url,
                    'unit_price_vnd' => $product->price_vnd,
                    'quantity' => $cartItem->quantity,
                    'line_total_vnd' => $product->price_vnd * $cartItem->quantity,
                ]);
            }

            $cart->items()->delete();
            $cart->update(['status' => 'converted']);

            return $order->load(['user', 'items']);
        }, attempts: 3);
    }

    /**
     * Cancels an unpaid order and restores every surviving product once.
     * Repeated calls return the order without incrementing inventory again.
     */
    public function cancelUnpaidOrder(int $orderId, bool $paymentFailed = false, ?string $stripeSessionId = null): Order
    {
        return DB::transaction(function () use ($orderId, $paymentFailed, $stripeSessionId): Order {
            $order = Order::query()->whereKey($orderId)->lockForUpdate()->firstOrFail();

            if ($order->payment_status === 'paid') {
                throw ValidationException::withMessages(['order' => ['A paid order cannot use the unpaid cancellation flow.']]);
            }

            if ($stripeSessionId !== null) {
                $payment = Payment::query()
                    ->where('order_id', $order->id)
                    ->where('provider_session_id', $stripeSessionId)
                    ->lockForUpdate()
                    ->first();

                if (! $payment) {
                    throw (new ModelNotFoundException())->setModel(Payment::class);
                }

                $payment->update(['status' => 'expired']);
            }

            if ($order->stock_restored_at === null) {
                $items = $order->items()->orderBy('id')->lockForUpdate()->get();
                foreach ($items as $item) {
                    if ($item->product_id === null) {
                        continue;
                    }
                    $product = Product::query()->whereKey($item->product_id)->lockForUpdate()->first();
                    if ($product) {
                        $product->increment('stock_quantity', $item->quantity);
                    }
                }
                $order->stock_restored_at = now();
            }

            $order->status = 'cancelled';
            if ($paymentFailed) {
                $order->payment_status = 'failed';
            }
            $order->save();

            return $order->load(['user', 'items']);
        }, attempts: 3);
    }
}
