<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_view_cart(): void
    {
        $this->getJson('/api/v1/cart')
            ->assertUnauthorized();
    }

    public function test_user_without_cart_gets_empty_cart(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/cart')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.id', null)
            ->assertJsonPath('data.items', [])
            ->assertJsonPath('data.total_quantity', 0)
            ->assertJsonPath('data.subtotal_vnd', 0);

        $this->assertDatabaseMissing('carts', [
            'user_id' => $user->id,
        ]);
    }

    public function test_user_can_only_view_own_cart(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $product = Product::create([
            'sku' => 'TEST-BIKE-01',
            'name' => 'Test Bike',
            'slug' => 'test-bike',
            'price_vnd' => 2500000,
            'stock_quantity' => 10,
            'status' => 'active',
        ]);

        $cart = Cart::create([
            'user_id' => $user->id,
            'status' => 'active',
        ]);

        $otherCart = Cart::create([
            'user_id' => $otherUser->id,
            'status' => 'active',
        ]);

        $item = CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        CartItem::create([
            'cart_id' => $otherCart->id,
            'product_id' => $product->id,
            'quantity' => 3,
        ]);

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/cart')
            ->assertOk()
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.id', $cart->id)
            ->assertJsonPath('data.items.0.id', $item->id)
            ->assertJsonPath('data.total_quantity', 2)
            ->assertJsonPath('data.subtotal_vnd', 5000000);
    }
}