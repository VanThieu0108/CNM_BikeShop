<?php

namespace Tests\Feature;

use App\Events\ContactSubmitted;
use App\Models\Brand;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Product;
use App\Models\Payment;
use App\Models\User;
use App\Services\Auth\SocialAccountLinkPolicy;
use App\Services\Order\OrderInventoryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Event;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class FoundationTest extends TestCase
{
    use RefreshDatabase;

    public function test_health_route_uses_the_api_envelope(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'ok');
    }

    public function test_email_registration_creates_a_user_session(): void
    {
        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/v1/auth/register', [
                'name' => 'Test Rider',
                'email' => 'rider@example.com',
                'password' => 'safe-password-123',
                'password_confirmation' => 'safe-password-123',
            ])
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.email', 'rider@example.com');

        $this->assertDatabaseHas('users', ['email' => 'rider@example.com', 'role' => 'user']);
    }

    public function test_product_route_returns_paginated_database_results(): void
    {
        $this->getJson('/api/v1/products')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.total', 0);
    }

    public function test_invalid_stripe_webhook_signature_is_rejected(): void
    {
        config(['services.stripe.webhook_secret' => 'whsec_test_secret']);

        $this->postJson('/api/v1/payments/stripe/webhook', ['type' => 'checkout.session.expired'], [
            'Stripe-Signature' => 'invalid-signature',
        ])->assertBadRequest()->assertJsonPath('code', 'INVALID_STRIPE_SIGNATURE');
    }

    public function test_signed_expired_checkout_webhook_restores_stock_once(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Trail', 'slug' => 'trail', 'is_active' => true]);
        $brand = Brand::create(['name' => 'Webhook Brand', 'slug' => 'webhook-brand', 'is_active' => true]);
        $product = Product::create([
            'category_id' => $category->id,
            'brand_id' => $brand->id,
            'sku' => 'WEBHOOK-BIKE-1',
            'name' => 'Webhook Bike',
            'slug' => 'webhook-bike',
            'price_vnd' => 3000000,
            'stock_quantity' => 4,
            'status' => 'active',
        ]);
        $cart = Cart::create(['user_id' => $user->id, 'status' => 'active']);
        CartItem::create(['cart_id' => $cart->id, 'product_id' => $product->id, 'quantity' => 2]);
        $order = app(OrderInventoryService::class)->createFromCart($user, [
            'name' => 'Webhook Rider', 'phone' => '0900000000', 'address_line' => '2 Test Street', 'city' => 'HCMC',
        ]);
        Payment::create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'provider_session_id' => 'cs_test_expired_123',
            'amount_vnd' => $order->total_vnd,
            'currency' => 'vnd',
            'status' => 'pending',
        ]);

        $secret = 'whsec_expiration_test';
        config(['services.stripe.webhook_secret' => $secret]);
        $payload = json_encode([
            'id' => 'evt_test_expired_123',
            'object' => 'event',
            'type' => 'checkout.session.expired',
            'data' => ['object' => ['id' => 'cs_test_expired_123', 'object' => 'checkout.session']],
        ], JSON_THROW_ON_ERROR);
        $timestamp = time();
        $signature = hash_hmac('sha256', $timestamp.'.'.$payload, $secret);
        $headers = [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => "t={$timestamp},v1={$signature}",
        ];

        $this->call('POST', '/api/v1/payments/stripe/webhook', [], [], [], $headers, $payload)
            ->assertOk()
            ->assertJsonPath('data.duplicate', false);
        $this->call('POST', '/api/v1/payments/stripe/webhook', [], [], [], $headers, $payload)
            ->assertOk()
            ->assertJsonPath('data.duplicate', true);

        $this->assertSame(4, $product->fresh()->stock_quantity);
        $this->assertSame('cancelled', $order->fresh()->status);
        $this->assertSame('failed', $order->fresh()->payment_status);
    }

    public function test_social_policy_rejects_unverified_or_duplicate_email_linking(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);
        $policy = app(SocialAccountLinkPolicy::class);

        try {
            $policy->findOrReject('google', 'new-provider-id', 'existing@example.com', true);
            $this->fail('Expected duplicate email linking to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('email', $exception->errors());
        }

        try {
            $policy->findOrReject('facebook', 'without-email', null, false);
            $this->fail('Expected provider profiles without verified email to be rejected.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('email', $exception->errors());
        }
    }

    public function test_contact_submission_is_persisted_and_dispatches_mail_event(): void
    {
        Event::fake([ContactSubmitted::class]);

        $this->postJson('/api/v1/contact', [
            'name' => 'Test Rider',
            'email' => 'rider@example.com',
            'subject' => 'Bike question',
            'message' => 'I would like help choosing a bike.',
        ])->assertCreated()->assertJsonPath('success', true);

        $this->assertDatabaseHas('contact_messages', ['email' => 'rider@example.com', 'status' => 'new']);
        Event::assertDispatched(ContactSubmitted::class);
    }

    public function test_order_creation_decrements_stock_and_cancellation_restores_once(): void
    {
        $user = User::factory()->create();
        $category = Category::create(['name' => 'Road', 'slug' => 'road', 'is_active' => true]);
        $brand = Brand::create(['name' => 'Test Brand', 'slug' => 'test-brand', 'is_active' => true]);
        $product = Product::create([
            'category_id' => $category->id,
            'brand_id' => $brand->id,
            'sku' => 'TEST-BIKE-1',
            'name' => 'Test Bike',
            'slug' => 'test-bike',
            'price_vnd' => 2500000,
            'stock_quantity' => 5,
            'status' => 'active',
        ]);
        $cart = Cart::create(['user_id' => $user->id, 'status' => 'active']);
        CartItem::create(['cart_id' => $cart->id, 'product_id' => $product->id, 'quantity' => 2]);

        $service = app(OrderInventoryService::class);
        $order = $service->createFromCart($user, [
            'name' => 'Test Rider',
            'phone' => '0900000000',
            'address_line' => '1 Test Street',
            'city' => 'Ho Chi Minh City',
        ]);

        $this->assertSame(3, $product->fresh()->stock_quantity);
        $this->assertSame(5000000, $order->total_vnd);

        $service->cancelUnpaidOrder($order->id, paymentFailed: true);
        $service->cancelUnpaidOrder($order->id, paymentFailed: true);

        $this->assertSame(5, $product->fresh()->stock_quantity);
        $this->assertNotNull($order->fresh()->stock_restored_at);
        $this->assertSame('cancelled', $order->fresh()->status);
        $this->assertSame('failed', $order->fresh()->payment_status);
    }
}
