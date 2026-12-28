<?php

namespace Tests\Feature;

use App\Events\OrderPaid;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\User;
use App\Services\Payment\PaymentGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_create_checkout_session_using_database_vnd_total(): void
    {
        $user = User::factory()->create();
        $order = $this->makeOrder($user);
        $gateway = $this->createMock(PaymentGateway::class);
        $capturedParameters = null;
        $gateway->expects($this->once())->method('createCheckoutSession')->willReturnCallback(
            function (array $parameters, string $idempotencyKey) use (&$capturedParameters): array {
                $capturedParameters = $parameters;

                return ['id' => 'cs_test_1', 'url' => 'https://checkout.stripe.test/session', 'expires_at' => time() + 1800];
            },
        );
        $this->app->instance(PaymentGateway::class, $gateway);
        config(['services.stripe.success_url' => 'http://localhost:5173/payment/success', 'services.stripe.cancel_url' => 'http://localhost:5173/payment/cancel']);

        $this->actingAs($user)->postJson('/api/v1/payments/checkout-session', ['order_id' => $order->id])
            ->assertCreated()->assertJsonPath('data.payment.status', 'pending')
            ->assertJsonPath('data.checkout_url', 'https://checkout.stripe.test/session');
        $this->assertSame(2500000, $capturedParameters['line_items'][0]['price_data']['unit_amount']);
        $this->assertSame((string) $order->id, $capturedParameters['metadata']['order_id']);
        $this->assertDatabaseHas('payments', ['order_id' => $order->id, 'provider_session_id' => 'cs_test_1', 'amount_vnd' => 2500000]);
    }

    public function test_user_cannot_pay_or_view_another_users_payment(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $order = $this->makeOrder($owner);
        $payment = Payment::create(['order_id' => $order->id, 'provider' => 'stripe', 'amount_vnd' => 2500000, 'currency' => 'vnd', 'status' => 'pending']);
        $gateway = $this->createMock(PaymentGateway::class);
        $gateway->expects($this->never())->method('createCheckoutSession');
        $this->app->instance(PaymentGateway::class, $gateway);

        $this->actingAs($other)->postJson('/api/v1/payments/checkout-session', ['order_id' => $order->id])->assertForbidden();
        $this->actingAs($other)->getJson('/api/v1/payments/'.$payment->id)->assertForbidden();
    }

    public function test_invalid_webhook_signature_is_rejected(): void
    {
        config(['services.stripe.webhook_secret' => 'whsec_payment_test']);
        $this->call('POST', '/api/v1/payments/stripe/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json', 'HTTP_STRIPE_SIGNATURE' => 'invalid',
        ], '{"id":"evt_bad","type":"checkout.session.completed","data":{"object":{}}}')
            ->assertBadRequest()->assertJsonPath('code', 'INVALID_STRIPE_SIGNATURE');
    }

    public function test_signed_payment_webhook_is_idempotent_and_dispatches_order_paid_once(): void
    {
        Event::fake([OrderPaid::class]);
        $user = User::factory()->create();
        $order = $this->makeOrder($user);
        $payment = Payment::create(['order_id' => $order->id, 'provider' => 'stripe', 'provider_session_id' => 'cs_paid_1', 'amount_vnd' => 2500000, 'currency' => 'vnd', 'status' => 'pending']);
        $this->sendSignedWebhook('evt_paid_1', 'checkout.session.completed', ['id' => 'cs_paid_1', 'payment_status' => 'paid', 'payment_intent' => 'pi_paid_1']);
        $this->sendSignedWebhook('evt_paid_1', 'checkout.session.completed', ['id' => 'cs_paid_1', 'payment_status' => 'paid', 'payment_intent' => 'pi_paid_1'], true);

        $this->assertSame('paid', $order->fresh()->payment_status);
        $this->assertSame('confirmed', $order->fresh()->status);
        $this->assertSame('succeeded', $payment->fresh()->status);
        Event::assertDispatchedTimes(OrderPaid::class, 1);
        $this->assertDatabaseHas('webhook_events', ['event_id' => 'evt_paid_1', 'payload' => null]);
    }

    public function test_expired_webhook_restores_inventory_once(): void
    {
        $user = User::factory()->create();
        $product = Product::create(['sku' => 'PAY-TEST-1', 'name' => 'Test Bike', 'slug' => 'test-bike-pay', 'price_vnd' => 2500000, 'stock_quantity' => 3, 'status' => 'active']);
        $order = $this->makeOrder($user, $product);
        $payment = Payment::create(['order_id' => $order->id, 'provider' => 'stripe', 'provider_session_id' => 'cs_exp_1', 'amount_vnd' => 2500000, 'currency' => 'vnd', 'status' => 'pending']);
        $product->decrement('stock_quantity', 1);
        $this->sendSignedWebhook('evt_exp_1', 'checkout.session.expired', ['id' => 'cs_exp_1']);
        $this->sendSignedWebhook('evt_exp_2', 'checkout.session.expired', ['id' => 'cs_exp_1']);
        $this->assertSame(3, $product->fresh()->stock_quantity);
        $this->assertNotNull($order->fresh()->stock_restored_at);
        $this->assertSame('expired', $payment->fresh()->status);
    }

    private function makeOrder(User $user, ?Product $product = null): Order
    {
        $order = Order::create([
            'user_id' => $user->id, 'order_number' => 'BS-PAY-'.$user->id.'-'.(Order::count() + 1),
            'status' => 'pending', 'payment_status' => 'unpaid', 'subtotal_vnd' => 2500000,
            'shipping_fee_vnd' => 0, 'total_vnd' => 2500000, 'shipping_name' => 'Rider',
            'shipping_phone' => '0900000000', 'shipping_address_line' => '1 Road', 'shipping_city' => 'HCMC',
        ]);
        OrderItem::create(['order_id' => $order->id, 'product_id' => $product?->id, 'product_name' => 'Test Bike', 'sku' => 'PAY-TEST-1', 'unit_price_vnd' => 2500000, 'quantity' => 1, 'line_total_vnd' => 2500000]);

        return $order;
    }

    private function sendSignedWebhook(string $eventId, string $type, array $object, bool $duplicate = false): void
    {
        $secret = 'whsec_payment_test';
        config(['services.stripe.webhook_secret' => $secret]);
        $payload = json_encode(['id' => $eventId, 'object' => 'event', 'type' => $type, 'data' => ['object' => $object]], JSON_THROW_ON_ERROR);
        $timestamp = time();
        $signature = hash_hmac('sha256', $timestamp.'.'.$payload, $secret);
        $this->call('POST', '/api/v1/payments/stripe/webhook', [], [], [], [
            'CONTENT_TYPE' => 'application/json', 'HTTP_STRIPE_SIGNATURE' => "t={$timestamp},v1={$signature}",
        ], $payload)->assertOk()->assertJsonPath('data.duplicate', $duplicate);
    }
}
