<?php

namespace App\Http\Controllers\Api\Payment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Payment\CheckoutSessionRequest;
use App\Http\Requests\Payment\ListPaymentsRequest;
use App\Models\Order;
use App\Models\Payment;
use App\Services\Payment\PaymentGateway;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Throwable;

class PaymentController extends Controller
{
    public function __construct(private readonly PaymentGateway $gateway) {}

    public function checkoutSession(CheckoutSessionRequest $request)
    {
        $order = Order::query()->with('items')->findOrFail($request->integer('order_id'));
        if ($order->user_id !== $request->user()->id) {
            return response()->json(ApiResponse::error('You cannot pay for this order.', 'PAYMENT_FORBIDDEN'), 403);
        }
        if ($order->status !== 'pending' || $order->payment_status !== 'unpaid' || $order->stock_restored_at !== null) {
            return response()->json(ApiResponse::error('This order is not payable.', 'ORDER_NOT_PAYABLE'), 422);
        }
        if ($order->items->isEmpty() || $order->items->sum('line_total_vnd') + $order->shipping_fee_vnd !== $order->total_vnd) {
            return response()->json(ApiResponse::error('Order totals are invalid.', 'INVALID_ORDER_TOTAL'), 422);
        }

        $payment = DB::transaction(function () use ($order): Payment {
            $locked = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            if ($locked->status !== 'pending' || $locked->payment_status !== 'unpaid' || $locked->stock_restored_at !== null) {
                throw ValidationException::withMessages(['order_id' => ['This order is no longer payable.']]);
            }

            return Payment::query()->where('order_id', $locked->id)->whereIn('status', ['pending'])->latest('id')->lockForUpdate()->first()
                ?? $locked->payments()->create([
                    'provider' => 'stripe', 'amount_vnd' => $locked->total_vnd,
                    'currency' => strtolower((string) config('services.stripe.currency', 'vnd')),
                    'status' => 'pending', 'metadata' => [],
                ]);
        }, attempts: 3);

        if ($payment->provider_session_id) {
            try {
                $existing = $this->gateway->retrieveCheckoutSession($payment->provider_session_id);
                if (($existing['status'] ?? null) === 'open' && ($existing['expires_at'] ?? 0) > time()) {
                    return ApiResponse::success(['payment' => $this->publicPayment($payment), 'checkout_url' => $existing['url']], 'Checkout session reused');
                }

                return response()->json(ApiResponse::error('The previous checkout session has expired. Refresh the order before retrying.', 'CHECKOUT_SESSION_EXPIRED'), 409);
            } catch (Throwable) {
                return response()->json(ApiResponse::error('Could not verify the existing checkout session.', 'STRIPE_UNAVAILABLE'), 503);
            }
        }

        $successUrl = (string) config('services.stripe.success_url');
        $cancelUrl = (string) config('services.stripe.cancel_url');
        if ($successUrl === '' || $cancelUrl === '') {
            return response()->json(ApiResponse::error('Stripe return URLs are not configured.', 'STRIPE_NOT_CONFIGURED'), 503);
        }
        $lineItems = $order->items->map(fn ($item) => [
            'price_data' => ['currency' => $payment->currency, 'unit_amount' => $item->unit_price_vnd,
                'product_data' => ['name' => $item->product_name, 'metadata' => ['sku' => (string) $item->sku]]],
            'quantity' => $item->quantity,
        ])->all();
        if ($order->shipping_fee_vnd > 0) {
            $lineItems[] = ['price_data' => ['currency' => $payment->currency, 'unit_amount' => $order->shipping_fee_vnd,
                'product_data' => ['name' => 'Phí vận chuyển']], 'quantity' => 1];
        }

        try {
            $session = $this->gateway->createCheckoutSession([
                'mode' => 'payment', 'line_items' => $lineItems,
                'success_url' => $successUrl.(str_contains($successUrl, '?') ? '&' : '?').'payment_id='.$payment->id.'&session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => $cancelUrl.(str_contains($cancelUrl, '?') ? '&' : '?').'payment_id='.$payment->id,
                'metadata' => ['order_id' => (string) $order->id, 'payment_id' => (string) $payment->id],
                'payment_intent_data' => ['metadata' => ['order_id' => (string) $order->id, 'payment_id' => (string) $payment->id]],
            ], 'bike-shop-payment-'.$payment->id);
        } catch (Throwable) {
            return response()->json(ApiResponse::error('Stripe could not create a checkout session.', 'STRIPE_UNAVAILABLE'), 503);
        }
        $payment->update(['provider_session_id' => $session['id'], 'metadata' => ['expires_at' => $session['expires_at'] ?? null]]);

        return ApiResponse::success(['payment' => $this->publicPayment($payment->fresh()), 'checkout_url' => $session['url']], 'Checkout session created', 201);
    }

    public function show(Request $request, int $id)
    {
        $payment = Payment::query()->with('order:id,user_id,order_number,status,payment_status')->findOrFail($id);
        if ($request->user()->role !== 'admin' && $payment->order->user_id !== $request->user()->id) {
            return response()->json(ApiResponse::error('You cannot view this payment.', 'PAYMENT_FORBIDDEN'), 403);
        }

        return ApiResponse::success($this->publicPayment($payment), 'Payment retrieved');
    }

    public function index(ListPaymentsRequest $request)
    {
        $payments = Payment::query()->with('order:id,order_number,user_id,status,payment_status')
            ->when($request->validated('status'), fn ($query, $status) => $query->where('status', $status))
            ->latest('id')->paginate($request->integer('per_page', 15));

        return ApiResponse::success($payments, 'Payments retrieved');
    }

    private function publicPayment(Payment $payment): array
    {
        return [
            'id' => $payment->id, 'order_id' => $payment->order_id,
            'order_number' => $payment->order?->order_number,
            'amount_vnd' => $payment->amount_vnd, 'currency' => $payment->currency,
            'status' => $payment->status, 'paid_at' => $payment->paid_at,
            'order_status' => $payment->order?->status,
            'order_payment_status' => $payment->order?->payment_status,
        ];
    }
}
