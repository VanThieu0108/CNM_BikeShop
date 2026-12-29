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

    private function createCartProduct(
        array $overrides = []
    ): Product {
        return Product::create(array_merge([
            'sku' => 'TEST-CART-BIKE',
            'name' => 'Test Cart Bike',
            'slug' => 'test-cart-bike',
            'price_vnd' => 2500000,
            'stock_quantity' => 10,
            'status' => 'active',
        ], $overrides));
    }

    public function test_guest_cannot_add_cart_item(): void
    {
        $product = $this->createCartProduct();

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 1,
        ])->assertUnauthorized();
    }

    public function test_user_can_add_product_to_cart(): void
    {
        $user = User::factory()->create();
        $product = $this->createCartProduct();

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_quantity', 2)
            ->assertJsonPath('data.subtotal_vnd', 5000000)
            ->assertJsonPath(
                'data.items.0.product_id',
                $product->id
            );

        $cart = Cart::where('user_id', $user->id)
            ->firstOrFail();

        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        // Thêm vào giỏ hàng không được trừ tồn kho.
        $this->assertSame(
            10,
            $product->fresh()->stock_quantity
        );
    }

    public function test_adding_same_product_increases_quantity(): void
    {
        $user = User::factory()->create();
        $product = $this->createCartProduct();

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ])->assertOk();

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 3,
        ])
            ->assertOk()
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.total_quantity', 5)
            ->assertJsonPath('data.subtotal_vnd', 12500000);

        $this->assertDatabaseCount('cart_items', 1);

        $this->assertDatabaseHas('cart_items', [
            'product_id' => $product->id,
            'quantity' => 5,
        ]);
    }

    public function test_cannot_add_quantity_exceeding_stock(): void
    {
        $user = User::factory()->create();

        $product = $this->createCartProduct([
            'stock_quantity' => 3,
        ]);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ])->assertOk();

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('quantity');

        $this->assertDatabaseHas('cart_items', [
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $this->assertSame(
            3,
            $product->fresh()->stock_quantity
        );
    }

    public function test_cart_item_quantity_must_be_valid(): void
    {
        $user = User::factory()->create();
        $product = $this->createCartProduct();

        $this->actingAs($user, 'web');

        foreach ([0, -1, 1.5, 'abc'] as $quantity) {
            $this->postJson('/api/v1/cart/items', [
                'product_id' => $product->id,
                'quantity' => $quantity,
            ])
                ->assertUnprocessable()
                ->assertJsonValidationErrors('quantity');
        }

        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_inactive_product_cannot_be_added(): void
    {
        $user = User::factory()->create();

        $product = $this->createCartProduct([
            'status' => 'draft',
        ]);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 1,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('product_id');

        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_converted_cart_is_reactivated(): void
    {
        $user = User::factory()->create();
        $product = $this->createCartProduct();

        $cart = Cart::create([
            'user_id' => $user->id,
            'status' => 'converted',
        ]);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/cart/items', [
            'product_id' => $product->id,
            'quantity' => 1,
        ])
            ->assertOk()
            ->assertJsonPath('data.id', $cart->id)
            ->assertJsonPath('data.status', 'active');

        $this->assertDatabaseCount('carts', 1);

        $this->assertDatabaseHas('carts', [
            'id' => $cart->id,
            'status' => 'active',
        ]);
    }

    public function test_nonexistent_product_cannot_be_added(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/cart/items', [
            'product_id' => 999999,
            'quantity' => 1,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('product_id');

        $this->assertDatabaseCount('cart_items', 0);
    }

}