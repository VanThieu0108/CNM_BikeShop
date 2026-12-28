<?php

namespace App\Http\Controllers\Api\Payment;

use App\Events\OrderPaid;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\WebhookEvent;
use App\Services\Order\OrderInventoryService;
use App\Support\ApiResponse;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;
use UnexpectedValueException;

class StripeWebhookController extends Controller
{
    public function __construct(private readonly OrderInventoryService $inventoryService) {}

    public function handle(Request $request)
    {
        $secret = (string) config('services.stripe.webhook_secret');
        if ($secret === '') {
            return response()->json(ApiResponse::error('Stripe webhook is not configured.', 'STRIPE_WEBHOOK_NOT_CONFIGURED'), 503);
        }

        try {
            $event = Webhook::constructEvent(
                $request->getContent(),
                (string) $request->header('Stripe-Signature'),
                $secret,
            );
        } catch (UnexpectedValueException|SignatureVerificationException $exception) {
            return response()->json(ApiResponse::error('Invalid Stripe webhook signature or payload.', 'INVALID_STRIPE_SIGNATURE'), 400);
        }

        try {
            $duplicate = DB::transaction(function () use ($event): bool {
                if (WebhookEvent::query()->where('event_id', $event->id)->lockForUpdate()->exists()) {
                    return true;
                }

                $record = WebhookEvent::create([
                    'provider' => 'stripe',
                    'event_id' => $event->id,
                    'event_type' => $event->type,
                    // Keep only event identifiers and type; never persist card or secret-bearing payloads.
                    'payload' => null,
                ]);

                $object = $event->data->object;
                if ($event->type === 'checkout.session.expired') {
                    $payment = Payment::query()->where('provider_session_id', $object->id)->first();
                    if ($payment) {
                        $this->inventoryService->cancelUnpaidOrder(
                            $payment->order_id,
                            paymentFailed: true,
                            stripeSessionId: $object->id,
                        );
                    }
                } elseif (in_array($event->type, ['checkout.session.completed', 'checkout.session.async_payment_succeeded'], true)
                    && ($event->type === 'checkout.session.async_payment_succeeded' || ($object->payment_status ?? null) === 'paid')) {
                    $this->markPaymentPaidBySession($object->id, $object->payment_intent ?? null);
                } elseif ($event->type === 'checkout.session.async_payment_failed') {
                    $this->markPaymentFailedBySession($object->id);
                } elseif ($event->type === 'payment_intent.succeeded') {
                    $this->markPaymentPaidByIntent($object->id);
                }

                $record->update(['processed_at' => now()]);

                return false;
            }, attempts: 3);
        } catch (QueryException $exception) {
            // A concurrent delivery may win the unique event_id insert. Treat
            // only a confirmed duplicate as a successful replay.
            if (! WebhookEvent::query()->where('event_id', $event->id)->exists()) {
                throw $exception;
            }
            $duplicate = true;
        }

        return ApiResponse::success(['received' => true, 'duplicate' => $duplicate], 'Webhook received');
    }

    private function markPaymentPaidBySession(string $sessionId, ?string $intentId): void
    {
        $payment = Payment::query()->where('provider_session_id', $sessionId)->first();
        if ($payment) {
            $this->markPaymentPaid($payment, $intentId);
        }
    }

    private function markPaymentPaidByIntent(string $intentId): void
    {
        $payment = Payment::query()->where('provider_payment_intent_id', $intentId)->first();
        if ($payment) {
            $this->markPaymentPaid($payment, $intentId);
        }
    }

    private function markPaymentFailedBySession(string $sessionId): void
    {
        $payment = Payment::query()->where('provider_session_id', $sessionId)->first();
        if (! $payment) {
            return;
        }
        DB::transaction(function () use ($payment): void {
            $order = Order::query()->whereKey($payment->order_id)->lockForUpdate()->first();
            $lockedPayment = Payment::query()->whereKey($payment->id)->lockForUpdate()->first();
            if (! $order || ! $lockedPayment || $order->payment_status === 'paid') {
                return;
            }
            $lockedPayment->update(['status' => 'failed']);
            $order->update(['payment_status' => 'failed']);
        }, attempts: 3);
    }

    private function markPaymentPaid(Payment $payment, ?string $intentId): void
    {
        $order = Order::query()->whereKey($payment->order_id)->lockForUpdate()->first();
        if (! $order) {
            return;
        }

        // Cancellation/expiry locks order first, so payment success uses the
        // same order-then-payment lock order to avoid cross-webhook deadlocks.
        $payment = Payment::query()->whereKey($payment->id)->lockForUpdate()->first();
        if (! $payment) {
            return;
        }

        $alreadyPaid = $order->payment_status === 'paid';
        $payment->update([
            'status' => 'succeeded',
            'provider_payment_intent_id' => $intentId ?? $payment->provider_payment_intent_id,
            'paid_at' => $payment->paid_at ?? now(),
        ]);
        $order->payment_status = 'paid';
        if ($order->status === 'pending' && $order->stock_restored_at === null) {
            $order->status = 'confirmed';
        }
        $order->save();

        if (! $alreadyPaid && $order->status !== 'cancelled' && $order->stock_restored_at === null) {
            OrderPaid::dispatch($order->load(['user', 'items']));
        }
    }
}
