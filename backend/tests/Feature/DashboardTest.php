<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/v1/admin/dashboard';

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2026-03-10 09:00:00');
    }

    public function test_only_admin_can_read_statistics(): void
    {
        foreach (['summary', 'sales', 'products'] as $section) {
            $this->getJson(self::URL."/{$section}")->assertUnauthorized();
        }

        $this->actingAs(User::factory()->create());
        foreach (['summary', 'sales', 'products'] as $section) {
            $this->getJson(self::URL."/{$section}")->assertForbidden();
        }
    }

    public function test_summary_counts_only_paid_orders_that_are_not_cancelled(): void
    {
        $customer = User::factory()->create();
        $this->order($customer, '2026-03-10 08:00:00', [['A', 2, 100000]], shippingFee: 30000);
        $this->order($customer, '2026-03-09 08:00:00', [['B', 1, 500000]]);
        $this->order(User::factory()->create(), '2026-03-08 08:00:00', [['A', 1, 100000]], ['status' => 'completed']);
        $this->order($customer, '2026-03-10 08:00:00', [['A', 9, 100000]], ['payment_status' => 'unpaid']);
        $this->order($customer, '2026-03-10 08:00:00', [['A', 9, 100000]], ['payment_status' => 'refunded']);
        $this->order($customer, '2026-03-10 08:00:00', [['A', 9, 100000]], ['status' => 'cancelled']);

        $this->asAdmin()->getJson(self::URL.'/summary?days=7')->assertOk()->assertJsonPath('data', [
            'revenue_vnd' => 830000, 'orders_count' => 3, 'items_sold' => 4, 'customers_count' => 2,
        ]);
    }

    public function test_sales_has_one_row_per_day_within_the_period(): void
    {
        $customer = User::factory()->create();
        $this->order($customer, '2026-03-07 23:59:59', [['A', 1, 999999]]);
        $this->order($customer, '2026-03-08 00:00:00', [['A', 1, 100000]]);
        $this->order($customer, '2026-03-10 00:30:00', [['A', 1, 200000]]);
        $this->order($customer, '2026-03-10 08:30:00', [['A', 1, 300000]]);

        $this->asAdmin()->getJson(self::URL.'/sales?days=3')->assertOk()->assertJsonPath('data', [
            ['date' => '2026-03-08', 'revenue_vnd' => 100000, 'orders_count' => 1],
            ['date' => '2026-03-09', 'revenue_vnd' => 0, 'orders_count' => 0],
            ['date' => '2026-03-10', 'revenue_vnd' => 500000, 'orders_count' => 2],
        ]);
    }

    public function test_products_lists_the_five_best_sellers(): void
    {
        $customer = User::factory()->create();
        $this->order($customer, '2026-03-10 08:00:00', [['A', 1, 100], ['B', 4, 100], ['C', 3, 100], ['D', 2, 100]]);
        $this->order($customer, '2026-03-09 08:00:00', [['A', 4, 100], ['E', 2, 900], ['F', 1, 100]]);
        $this->order($customer, '2026-03-09 08:00:00', [['F', 50, 100]], ['payment_status' => 'failed']);

        $response = $this->asAdmin()->getJson(self::URL.'/products?days=7')->assertOk()->assertJsonPath('data.0', [
            'product_id' => null, 'name' => 'Bike A', 'sku' => 'A', 'quantity_sold' => 5, 'revenue_vnd' => 500,
        ]);
        $this->assertSame(['A', 'B', 'C', 'E', 'D'], array_column($response->json('data'), 'sku'));
    }

    public function test_empty_shop_default_period_and_invalid_days(): void
    {
        $this->asAdmin()->getJson(self::URL.'/summary')->assertOk()->assertJsonPath('data', [
            'revenue_vnd' => 0, 'orders_count' => 0, 'items_sold' => 0, 'customers_count' => 0,
        ]);
        $this->getJson(self::URL.'/sales')->assertOk()->assertJsonCount(30, 'data');
        $this->getJson(self::URL.'/products')->assertOk()->assertJsonPath('data', []);

        foreach ([0, 366, 'abc'] as $days) {
            $this->getJson(self::URL."/summary?days={$days}")->assertUnprocessable()->assertJsonPath('code', 'VALIDATION_ERROR');
        }
    }

    private function asAdmin(): static
    {
        return $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    /** @param array<int, array{string, int, int}> $items SKU, quantity and unit price */
    private function order(User $customer, string $createdAt, array $items, array $attributes = [], int $shippingFee = 0): void
    {
        $subtotal = array_sum(array_map(fn (array $item): int => $item[1] * $item[2], $items));
        $order = new Order($attributes + [
            'user_id' => $customer->id, 'order_number' => uniqid('BS-', true), 'status' => 'confirmed', 'payment_status' => 'paid',
            'subtotal_vnd' => $subtotal, 'shipping_fee_vnd' => $shippingFee, 'total_vnd' => $subtotal + $shippingFee,
            'shipping_name' => 'Test', 'shipping_phone' => '0900000000', 'shipping_address_line' => '1 Test', 'shipping_city' => 'HCM',
        ]);
        $order->created_at = $createdAt;
        $order->save();

        foreach ($items as [$sku, $quantity, $price]) {
            $order->items()->create([
                'product_name' => "Bike {$sku}", 'sku' => $sku, 'unit_price_vnd' => $price,
                'quantity' => $quantity, 'line_total_vnd' => $quantity * $price,
            ]);
        }
    }
}
