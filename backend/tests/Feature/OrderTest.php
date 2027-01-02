<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        app(DatabaseSeeder::class)->run();
    }

    private function customer(): User
    {
        return User::query()
            ->where('role', 'user')
            ->firstOrFail();
    }

    private function product(): Product
    {
        return Product::query()
            ->where('status', 'active')
            ->where('stock_quantity', '>=', 2)
            ->orderBy('id')
            ->firstOrFail();
    }

    private function shippingData(): array
    {
        return [
            'shipping_address' => [
                'name' => 'Test Customer',
                'phone' => '0901234567',
                'address_line' => '123 Nguyen Van Linh',
                'ward' => 'Phuong Test',
                'district' => 'Quan Test',
                'city' => 'Da Nang',
                'note' => 'Giao hang buoi chieu',
            ],
        ];
    }

    private function createCart(
        User $user,
        Product $product,
        int $quantity = 2
    ): Cart {
        $cart = Cart::create([
            'user_id' => $user->id,
            'status' => 'active',
        ]);

        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'quantity' => $quantity,
        ]);

        return $cart;
    }

    // TC01: Khách chưa đăng nhập không thể tạo đơn hàng.
    public function test_guest_cannot_create_order(): void
    {
        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertUnauthorized();

        $this->assertDatabaseCount('orders', 0);
    }

    // TC02: Người dùng có thể tạo đơn hàng thành công.
    public function test_user_can_create_order(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $this->createCart($user, $product);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.payment_status', 'unpaid')
            ->assertJsonPath('data.subtotal_vnd', $product->price_vnd * 2)
            ->assertJsonPath('data.total_vnd', $product->price_vnd * 2)
            ->assertJsonCount(1, 'data.items');

        $this->assertDatabaseHas('orders', [
            'user_id' => $user->id,
            'shipping_name' => 'Test Customer',
            'status' => 'pending',
            'payment_status' => 'unpaid',
        ]);
    }

    // TC03: Không thể tạo đơn khi giỏ hàng trống.
    public function test_cannot_create_order_from_empty_cart(): void
    {
        $this->actingAs($this->customer(), 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertUnprocessable()
            ->assertJsonValidationErrors('cart');

        $this->assertDatabaseCount('orders', 0);
    }

    // TC04: Thông tin giao hàng là bắt buộc.
    public function test_shipping_address_is_required(): void
    {
        $this->actingAs($this->customer(), 'web');

        $this->postJson('/api/v1/orders', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('shipping_address');

        $this->assertDatabaseCount('orders', 0);
    }

    // TC05: Số điện thoại không hợp lệ.
    public function test_invalid_phone_is_rejected(): void
    {
        $this->actingAs($this->customer(), 'web');

        $data = $this->shippingData();

        $data['shipping_address']['phone'] = 'abc';

        $this->postJson('/api/v1/orders', $data)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('shipping_address.phone');

        $this->assertDatabaseCount('orders', 0);
    }

    // TC06: Không đủ tồn kho thì không thể đặt hàng.
    public function test_insufficient_stock_prevents_order(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $cart = $this->createCart($user, $product, 2);

        $product->update(['stock_quantity' => 1]);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertUnprocessable()
            ->assertJsonValidationErrors('cart');

        $this->assertDatabaseCount('orders', 0);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => 1,
        ]);

        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $cart->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);
    }

    // TC07: Không thể đặt sản phẩm ngừng kinh doanh.
    public function test_inactive_product_prevents_order(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $this->createCart($user, $product);

        $product->update(['status' => 'inactive']);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertUnprocessable()
            ->assertJsonValidationErrors('cart');

        $this->assertDatabaseCount('orders', 0);
    }

    // TC08: Tồn kho giảm đúng sau khi đặt hàng.
    public function test_order_decrements_stock(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $initialStock = $product->stock_quantity;

        $this->createCart($user, $product, 2);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertCreated();

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => $initialStock - 2,
        ]);
    }

    // TC09: Chi tiết sản phẩm trong đơn hàng được lưu đúng.
    public function test_order_items_are_saved_correctly(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $this->createCart($user, $product, 2);

        $this->actingAs($user, 'web');

        $response = $this->postJson(
            '/api/v1/orders',
            $this->shippingData()
        )->assertCreated();

        $orderId = $response->json('data.id');

        $this->assertDatabaseHas('order_items', [
            'order_id' => $orderId,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'sku' => $product->sku,
            'unit_price_vnd' => $product->price_vnd,
            'quantity' => 2,
            'line_total_vnd' => $product->price_vnd * 2,
        ]);
    }

    // TC10: Giỏ hàng được làm trống sau khi tạo đơn.
    public function test_cart_is_cleared_after_order_creation(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $cart = $this->createCart($user, $product);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertCreated();

        $this->assertDatabaseMissing('cart_items', [
            'cart_id' => $cart->id,
        ]);

        $this->assertDatabaseHas('carts', [
            'id' => $cart->id,
            'status' => 'converted',
        ]);
    }

    // TC11: Không thể tạo đơn trùng từ cùng một giỏ hàng.
    public function test_cannot_checkout_same_cart_twice(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $initialStock = $product->stock_quantity;

        $this->createCart($user, $product, 2);

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertCreated();

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertUnprocessable();

        $this->assertDatabaseCount('orders', 1);

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock_quantity' => $initialStock - 2,
        ]);
    }

    // TC12: Tổng tiền phải do Backend tính.
    public function test_order_total_is_calculated_on_server(): void
    {
        $user = $this->customer();
        $product = $this->product();

        $this->createCart($user, $product, 2);

        $this->actingAs($user, 'web');

        $data = $this->shippingData();

        $data['subtotal_vnd'] = 1;
        $data['total_vnd'] = 1;
        $data['shipping_fee_vnd'] = 1;

        $this->postJson('/api/v1/orders', $data)
            ->assertCreated()
            ->assertJsonPath('data.subtotal_vnd', $product->price_vnd * 2)
            ->assertJsonPath('data.shipping_fee_vnd', 0)
            ->assertJsonPath('data.total_vnd', $product->price_vnd * 2);
    }

    // TC13: Không thể đặt hàng bằng giỏ của người dùng khác.
    public function test_cannot_checkout_another_users_cart(): void
    {
        $user = $this->customer();

        $otherUser = User::query()
            ->where('id', '!=', $user->id)
            ->firstOrFail();

        $product = $this->product();

        $cart = $this->createCart($otherUser, $product, 2);

        $this->actingAs($user, 'web');

        $data = $this->shippingData();

        $data['cart_id'] = $cart->id;

        $this->postJson('/api/v1/orders', $data)
            ->assertUnprocessable();

        $this->assertDatabaseCount('orders', 0);

        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $cart->id,
            'quantity' => 2,
        ]);
    }

    // TC14: Có thể tạo đơn hàng chứa nhiều sản phẩm.
    public function test_order_can_contain_multiple_products(): void
    {
        $user = $this->customer();

        $products = Product::query()
            ->where('status', 'active')
            ->where('stock_quantity', '>=', 2)
            ->orderBy('id')
            ->take(2)
            ->get();

        $this->assertCount(2, $products);

        $cart = $this->createCart($user, $products[0], 2);

        CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $products[1]->id,
            'quantity' => 1,
        ]);

        $expectedTotal =
            ($products[0]->price_vnd * 2)
            + $products[1]->price_vnd;

        $this->actingAs($user, 'web');

        $this->postJson('/api/v1/orders', $this->shippingData())
            ->assertCreated()
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.total_vnd', $expectedTotal);

        $this->assertDatabaseCount('order_items', 2);
    }
}