<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrderHistoryTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Tạo người dùng phục vụ kiểm thử.
     */
    private function createUser(): User
    {
        return User::create([
            'name' => 'Test Customer',
            'email' => Str::uuid().'@example.test',
            'password' => 'test-password-123',
            'role' => 'user',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
    }

    /**
     * Tạo đơn hàng mẫu cho người dùng.
     */
    private function createOrder(
        User $user,
        array $attributes = []
    ): Order {
        return $user->orders()->create(array_merge([
            'order_number' => 'BS-'.Str::ulid(),
            'status' => 'pending',
            'payment_status' => 'unpaid',
            'subtotal_vnd' => 5000000,
            'shipping_fee_vnd' => 0,
            'total_vnd' => 5000000,
            'shipping_name' => 'Test Customer',
            'shipping_phone' => '0901234567',
            'shipping_address_line' => '123 Test Street',
            'shipping_ward' => 'Phuong Test',
            'shipping_district' => 'Quan Test',
            'shipping_city' => 'Da Nang',
        ], $attributes));
    }

    // TC01: Khách chưa đăng nhập không thể xem lịch sử.
    public function test_guest_cannot_view_order_history(): void
    {
        $this->getJson('/api/v1/orders')
            ->assertUnauthorized();
    }

    // TC02: Người dùng chưa có đơn hàng nhận danh sách rỗng.
    public function test_user_without_orders_gets_empty_history(): void
    {
        $user = $this->createUser();

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.total', 0)
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 10);
    }

    // TC03: Người dùng chỉ được xem đơn hàng của chính mình.
    public function test_user_can_only_view_own_orders(): void
    {
        $user = $this->createUser();
        $otherUser = $this->createUser();

        $ownOrder = $this->createOrder($user);
        $otherOrder = $this->createOrder($otherUser);

        $this->actingAs($user, 'web');

        $this->getJson(
            '/api/v1/orders?user_id='.$otherUser->id
        )
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $ownOrder->id)
            ->assertJsonPath('meta.total', 1)
            ->assertJsonMissing([
                'order_number' => $otherOrder->order_number,
            ]);
    }

    // TC04: Kiểm tra thông tin đơn hàng trả về.
    public function test_order_history_returns_correct_order_data(): void
    {
        $user = $this->createUser();

        $order = $this->createOrder($user, [
            'status' => 'confirmed',
            'payment_status' => 'paid',
            'subtotal_vnd' => 5000000,
            'shipping_fee_vnd' => 20000,
            'total_vnd' => 5020000,
        ]);

        $order->items()->create([
            'product_id' => null,
            'product_name' => 'Test Bike',
            'sku' => 'TEST-BIKE',
            'unit_price_vnd' => 2500000,
            'quantity' => 2,
            'line_total_vnd' => 5000000,
        ]);

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.0.id', $order->id)
            ->assertJsonPath(
                'data.0.order_number',
                $order->order_number
            )
            ->assertJsonPath('data.0.status', 'confirmed')
            ->assertJsonPath('data.0.payment_status', 'paid')
            ->assertJsonPath('data.0.subtotal_vnd', 5000000)
            ->assertJsonPath('data.0.shipping_fee_vnd', 20000)
            ->assertJsonPath('data.0.total_vnd', 5020000)
            ->assertJsonPath('data.0.items_count', 1)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'order_number',
                        'status',
                        'payment_status',
                        'total_vnd',
                        'created_at',
                        'items_count',
                    ],
                ],
            ])
            ->assertJsonMissingPath('data.0.shipping_phone');
    }

    // TC05: Đơn hàng mới nhất được hiển thị trước.
    public function test_orders_are_sorted_by_newest_first(): void
    {
        $user = $this->createUser();

        $sameTime = now()->subDay();

        $firstOrder = $this->createOrder($user);
        $firstOrder->forceFill([
            'created_at' => $sameTime,
        ])->save();

        $secondOrder = $this->createOrder($user);
        $secondOrder->forceFill([
            'created_at' => $sameTime,
        ])->save();

        $oldOrder = $this->createOrder($user);
        $oldOrder->forceFill([
            'created_at' => now()->subDays(3),
        ])->save();

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.id', $secondOrder->id)
            ->assertJsonPath('data.1.id', $firstOrder->id)
            ->assertJsonPath('data.2.id', $oldOrder->id);
    }

    // TC06: Mặc định mỗi trang có tối đa 10 đơn hàng.
    public function test_order_history_uses_default_pagination(): void
    {
        $user = $this->createUser();

        for ($i = 0; $i < 12; $i++) {
            $this->createOrder($user);
        }

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.total', 12);
    }

    // TC07: Phân trang theo tham số người dùng.
    public function test_user_can_paginate_order_history(): void
    {
        $user = $this->createUser();

        $orders = [];

        for ($i = 0; $i < 5; $i++) {
            $orders[] = $this->createOrder($user);
        }

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/orders?page=2&per_page=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $orders[2]->id)
            ->assertJsonPath('data.1.id', $orders[1]->id)
            ->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.last_page', 3)
            ->assertJsonPath('meta.total', 5);
    }

    // TC08: Trang vượt giới hạn nhận danh sách rỗng.
    public function test_page_beyond_last_page_returns_empty_data(): void
    {
        $user = $this->createUser();

        $this->createOrder($user);

        $this->actingAs($user, 'web');

        $this->getJson('/api/v1/orders?page=5&per_page=10')
            ->assertOk()
            ->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.current_page', 5)
            ->assertJsonPath('meta.last_page', 1)
            ->assertJsonPath('meta.total', 1);
    }

    // TC09: Tham số page phải hợp lệ.
    public function test_page_must_be_valid(): void
    {
        $user = $this->createUser();

        $this->actingAs($user, 'web');

        foreach (['0', '-1', '1.5', 'abc', '1000001'] as $page) {
            $this->getJson('/api/v1/orders?page='.$page)
                ->assertUnprocessable()
                ->assertJsonValidationErrors('page');
        }
    }

    // TC10: Tham số per_page phải nằm trong giới hạn.
    public function test_per_page_must_be_valid(): void
    {
        $user = $this->createUser();

        $this->actingAs($user, 'web');

        foreach (['0', '-1', '1.5', 'abc', '51'] as $perPage) {
            $this->getJson(
                '/api/v1/orders?per_page='.$perPage
            )
                ->assertUnprocessable()
                ->assertJsonValidationErrors('per_page');
        }
    }
}