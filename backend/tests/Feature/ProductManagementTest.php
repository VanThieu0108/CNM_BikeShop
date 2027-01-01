<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Cart;
use App\Models\Category;
use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use App\Services\Order\OrderInventoryService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function payload(array $data = []): array
    {
        static $i = 0;
        $i++;

        return $data + ['name' => 'Xe đạp '.$i, 'sku' => 'BIKE-'.$i, 'slug' => 'xe-dap-'.$i, 'price_vnd' => 9000000, 'stock_quantity' => 5, 'status' => 'active', 'is_featured' => false, 'specifications' => ['Khung' => 'Nhôm', 'Tốc độ' => 21]];
    }

    private function product(array $data = []): Product
    {
        return Product::create($this->payload($data));
    }

    public function test_create_detail_edit_own_unique_keys_and_delete(): void
    {
        $payload = $this->payload(['name' => ' Xe đạp Việt ', 'slug' => null]);
        $data = $this->postJson('/api/v1/admin/products', $payload)->assertCreated()->assertJsonPath('data.slug', 'xe-dap-viet')->assertJsonPath('data.price_vnd', 9000000)->json('data');
        $url = '/api/v1/admin/products/'.$data['id'];
        $this->getJson($url)->assertOk()->assertJsonPath('data.specifications.Khung', 'Nhôm')->assertJsonPath('data.stock_quantity', 5);
        $this->putJson($url, $this->payload(['sku' => $data['sku'], 'slug' => $data['slug'], 'stock_original' => 5, 'price_vnd' => 8000000, 'description' => 'Cập nhật']))->assertOk()->assertJsonPath('data.description', 'Cập nhật');
        $this->deleteJson($url)->assertOk();
        $this->getJson($url)->assertNotFound()->assertJsonPath('code', 'NOT_FOUND');
    }

    public function test_duplicate_sku_slug_missing_name_and_whitespace_are_rejected(): void
    {
        $p = $this->product();
        $this->postJson('/api/v1/admin/products', $this->payload(['sku' => $p->sku, 'slug' => $p->slug]))->assertUnprocessable()->assertJsonValidationErrors(['sku', 'slug']);
        $this->postJson('/api/v1/admin/products', $this->payload(['name' => ' ', 'sku' => ' ', 'slug' => 'INVALID SLUG']))->assertUnprocessable()->assertJsonValidationErrors(['name', 'sku', 'slug']);
        $this->postJson('/api/v1/admin/products', $this->payload(['sku' => str_repeat('a', 81)]))->assertUnprocessable()->assertJsonValidationErrors('sku');
        $other = $this->product();
        $this->putJson('/api/v1/admin/products/'.$p->id, $this->payload(['sku' => $other->sku, 'slug' => $other->slug, 'stock_original' => 5]))->assertUnprocessable()->assertJsonValidationErrors(['sku', 'slug']);
    }

    public function test_price_stock_relations_specs_and_status_validation(): void
    {
        foreach ([-1, 1.5, 'invalid', 9007199254740992] as $price) {
            $this->postJson('/api/v1/admin/products', $this->payload(['price_vnd' => $price]))->assertUnprocessable()->assertJsonValidationErrors('price_vnd');
        }
        foreach ([-1, 2.5, 'invalid', 4294967296] as $stock) {
            $this->postJson('/api/v1/admin/products', $this->payload(['stock_quantity' => $stock]))->assertUnprocessable()->assertJsonValidationErrors('stock_quantity');
        }
        $this->postJson('/api/v1/admin/products', $this->payload(['category_id' => 999, 'brand_id' => 999, 'status' => 'out_of_stock', 'is_featured' => 'invalid']))->assertUnprocessable()->assertJsonValidationErrors(['category_id', 'brand_id', 'status', 'is_featured']);
        foreach ([['' => 'x'], ['Khung' => ''], ['Khung' => ['nested']], ['Khung' => 'a', ' khung ' => 'b'], 'bad json'] as $specs) {
            $this->postJson('/api/v1/admin/products', $this->payload(['specifications' => $specs]))->assertUnprocessable()->assertJsonValidationErrors('specifications');
        }
        $this->postJson('/api/v1/admin/products', $this->payload(['price_vnd' => 0, 'stock_quantity' => 0, 'status' => 'draft']))->assertCreated()->assertJsonPath('data.stock_quantity', 0)->assertJsonPath('data.status', 'draft');
    }

    public function test_search_name_sku_filters_and_real_counts(): void
    {
        $category = Category::create(['name' => 'MTB', 'slug' => 'mtb']);
        $brand = Brand::create(['name' => 'Giant', 'slug' => 'giant']);
        $match = $this->product(['name' => 'Giant Trail 50%', 'sku' => 'TRAIL-001', 'category_id' => $category->id, 'brand_id' => $brand->id, 'is_featured' => true]);
        $this->product(['status' => 'draft', 'stock_quantity' => 0]);
        $this->product(['status' => 'inactive']);
        $this->getJson('/api/v1/admin/products?search=Trail&category_id='.$category->id.'&brand_id='.$brand->id.'&status=active&price_min=8000000&price_max=10000000&stock=in_stock&is_featured=1')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $match->id)->assertJsonPath('data.0.category.name', 'MTB')->assertJsonPath('data.0.brand.name', 'Giant')->assertJsonPath('meta.statistics', ['total' => 3, 'active' => 1, 'draft' => 1, 'inactive' => 1]);
        $this->getJson('/api/v1/admin/products?search=TRAIL-001')->assertJsonPath('data.0.id', $match->id);
        $this->getJson('/api/v1/admin/products?search=%25')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/products?stock=out_of_stock')->assertJsonCount(1, 'data')->assertJsonPath('data.0.stock_quantity', 0);
        $this->getJson('/api/v1/admin/products?is_featured=0')->assertJsonCount(2, 'data');
        $this->getJson('/api/v1/admin/products?price_max=8000000')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/admin/products?search=missing')->assertJsonCount(0, 'data');
    }

    public function test_sorting_and_all_pagination_sizes(): void
    {
        for ($i = 0; $i < 23; $i++) {
            $this->product(['name' => sprintf('Bike %02d', $i), 'price_vnd' => $i * 1000]);
        }
        foreach (['name_asc' => 'Bike 00', 'name_desc' => 'Bike 22', 'price_asc' => 'Bike 00', 'price_desc' => 'Bike 22', 'oldest' => 'Bike 00', 'newest' => 'Bike 22'] as $sort => $expected) {
            $this->getJson('/api/v1/admin/products?sort='.$sort)->assertOk()->assertJsonPath('data.0.name', $expected);
        }
        $this->getJson('/api/v1/admin/products?per_page=10&page=2')->assertJsonCount(10, 'data')->assertJsonPath('meta.total', 23)->assertJsonPath('meta.current_page', 2);
        $this->getJson('/api/v1/admin/products?per_page=20')->assertJsonCount(20, 'data');
        $this->getJson('/api/v1/admin/products?per_page=50')->assertJsonCount(23, 'data');
        $this->getJson('/api/v1/admin/products?page=99')->assertJsonPath('meta.current_page', 3);
    }

    public function test_invalid_price_range_and_sort_are_rejected(): void
    {
        $this->getJson('/api/v1/admin/products?price_min=100&price_max=10&sort=sql&per_page=999&stock=bad&status=bad')->assertUnprocessable()->assertJsonValidationErrors(['price_max', 'sort', 'per_page', 'stock', 'status']);
    }

    public function test_flags_do_not_change_inventory_and_public_only_returns_active(): void
    {
        $p = $this->product(['status' => 'draft']);
        $url = '/api/v1/admin/products/'.$p->id;
        $this->getJson('/api/v1/products/'.$p->slug)->assertNotFound();
        $this->patchJson($url.'/status', ['status' => 'active'])->assertOk()->assertJsonPath('data.stock_quantity', 5);
        $this->patchJson($url.'/featured', ['is_featured' => true])->assertOk()->assertJsonPath('data.is_featured', true);
        $this->getJson('/api/v1/products')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/products/'.$p->slug)->assertOk();
        $this->patchJson($url.'/status', ['status' => 'inactive'])->assertOk();
        $this->getJson('/api/v1/products')->assertJsonCount(0, 'data');
        $this->patchJson($url.'/status', ['status' => 'bad'])->assertUnprocessable();
        $this->patchJson($url.'/featured', ['is_featured' => 'bad'])->assertUnprocessable();
    }

    public function test_stock_edit_uses_expected_quantity_and_other_edits_preserve_latest_stock(): void
    {
        $p = $this->product();
        $url = '/api/v1/admin/products/'.$p->id;
        $p->update(['stock_quantity' => 3]);
        $payload = $this->payload(['sku' => $p->sku, 'slug' => $p->slug, 'stock_original' => 5, 'stock_quantity' => 10, 'name' => 'Không được lưu']);
        $this->putJson($url, $payload)->assertStatus(409)->assertJsonPath('code', 'STOCK_CONFLICT')->assertJsonPath('meta.current_stock', 3);
        $this->assertNotSame('Không được lưu', $p->fresh()->name);
        unset($payload['stock_quantity'], $payload['stock_original']);
        $this->putJson($url, $payload)->assertOk()->assertJsonPath('data.stock_quantity', 3);
        $this->putJson($url, $payload + ['stock_quantity' => 0, 'stock_original' => 3])->assertOk()->assertJsonPath('data.stock_quantity', 0);
        $this->putJson($url, $payload + ['stock_quantity' => 8])->assertUnprocessable()->assertJsonValidationErrors('stock_original');
    }

    public function test_related_cart_review_and_order_block_deletion_and_order_snapshot_stays_immutable(): void
    {
        $p = $this->product();
        $user = User::factory()->create();
        $cart = Cart::create(['user_id' => $user->id]);
        $item = $cart->items()->create(['product_id' => $p->id, 'quantity' => 1]);
        $this->deleteJson('/api/v1/admin/products/'.$p->id)->assertUnprocessable();
        $review = Review::create(['user_id' => $user->id, 'product_id' => $p->id, 'rating' => 5]);
        $item->delete();
        $this->deleteJson('/api/v1/admin/products/'.$p->id)->assertUnprocessable();
        $review->delete();
        $cart->items()->create(['product_id' => $p->id, 'quantity' => 1]);
        $order = app(OrderInventoryService::class)->createFromCart($user, ['name' => 'Test', 'phone' => '0900000000', 'address_line' => 'Test', 'city' => 'HCM']);
        $snapshot = $order->items->first()->only(['product_name', 'sku', 'unit_price_vnd', 'image_url']);
        $payload = $this->payload(['sku' => 'CHANGED', 'stock_original' => 4]);
        unset($payload['stock_quantity']);
        $this->putJson('/api/v1/admin/products/'.$p->id, $payload)->assertOk();
        $this->deleteJson('/api/v1/admin/products/'.$p->id)->assertUnprocessable();
        $this->assertSame($snapshot, $order->items()->first()->only(array_keys($snapshot)));
        $this->assertDatabaseHas('order_items', ['product_id' => $p->id]);
    }

    public function test_permissions_missing_ids_and_configuration(): void
    {
        $p = $this->product();
        $url = '/api/v1/admin/products/'.$p->id;
        $this->getJson('/api/v1/admin/products/config')->assertOk()->assertJsonPath('data.max_images', 8);
        $this->getJson('/api/v1/admin/products/999999')->assertNotFound();
        $endpoints = [['GET', '/api/v1/admin/products'], ['GET', '/api/v1/admin/products/config'], ['GET', $url], ['POST', '/api/v1/admin/products'], ['PUT', $url], ['DELETE', $url], ['PATCH', $url.'/status'], ['PATCH', $url.'/featured']];
        auth()->forgetGuards();
        foreach ($endpoints as [$method, $path]) {
            $this->json($method, $path)->assertUnauthorized();
        }
        $this->actingAs(User::factory()->create(['role' => 'user']));
        foreach ($endpoints as [$method, $path]) {
            $this->json($method, $path)->assertForbidden();
        }
    }

    public function test_empty_results_and_page_clamp_after_last_item_is_deleted(): void
    {
        $this->getJson('/api/v1/admin/products?page=99')->assertOk()->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.current_page', 1)->assertJsonPath('meta.statistics.total', 0);
        for ($i = 0; $i < 11; $i++) {
            $last = $this->product();
        }
        $this->deleteJson('/api/v1/admin/products/'.$last->id)->assertOk();
        $this->getJson('/api/v1/admin/products?page=2')->assertOk()->assertJsonCount(10, 'data')->assertJsonPath('meta.current_page', 1);
    }

    public function test_edit_can_change_or_clear_category_brand_and_specs(): void
    {
        $p = $this->product();
        $category = Category::create(['name' => 'MTB', 'slug' => 'mtb-edit']);
        $brand = Brand::create(['name' => 'Brand', 'slug' => 'brand-edit']);
        $payload = $this->payload(['sku' => $p->sku, 'slug' => $p->slug, 'category_id' => $category->id, 'brand_id' => $brand->id]);
        unset($payload['stock_quantity']);
        $url = '/api/v1/admin/products/'.$p->id;
        $this->putJson($url, $payload)->assertOk()->assertJsonPath('data.category.id', $category->id)->assertJsonPath('data.brand.id', $brand->id);
        $payload['category_id'] = null;
        $payload['brand_id'] = null;
        $payload['specifications'] = [];
        $this->putJson($url, $payload)->assertOk()->assertJsonPath('data.category', null)->assertJsonPath('data.brand', null)->assertJsonPath('data.specifications', []);
    }
}
