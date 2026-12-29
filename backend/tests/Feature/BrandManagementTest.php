<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BrandManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function brand(array $data = []): Brand
    {
        static $i = 0;
        $i++;

        return Brand::create($data + ['name' => 'Brand '.$i, 'slug' => 'brand-'.$i, 'is_active' => true]);
    }

    public function test_crud_slug_generation_own_slug_and_status_preserve_description(): void
    {
        $brand = $this->postJson('/api/v1/admin/brands', ['name' => ' Xe đạp Việt ', 'is_active' => true, 'description' => 'Mô tả'])
            ->assertCreated()->assertJsonPath('data.slug', 'xe-dap-viet')->assertJsonPath('data.name', 'Xe đạp Việt')->json('data');
        $url = '/api/v1/admin/brands/'.$brand['id'];
        $this->getJson($url)->assertOk()->assertJsonPath('data.products_count', 0);
        $this->putJson($url, ['name' => 'Đổi tên', 'slug' => $brand['slug'], 'is_active' => true, 'description' => 'Giữ mô tả'])->assertOk();
        $this->patchJson($url.'/status', ['is_active' => false])->assertOk()->assertJsonPath('data.is_active', false)->assertJsonPath('data.description', 'Giữ mô tả');
        $this->deleteJson($url)->assertOk();
        $this->getJson($url)->assertNotFound();
    }

    public function test_validation_duplicates_and_non_unique_brand_name(): void
    {
        $brand = $this->brand();
        $this->postJson('/api/v1/admin/brands', ['name' => '  ', 'slug' => 'bad slug', 'is_active' => 'bad'])->assertUnprocessable()->assertJsonValidationErrors(['name', 'slug', 'is_active']);
        $this->postJson('/api/v1/admin/brands', ['name' => 'Test', 'slug' => $brand->slug, 'is_active' => true])->assertUnprocessable()->assertJsonValidationErrors('slug');
        $this->postJson('/api/v1/admin/brands', ['name' => $brand->name, 'slug' => 'another-slug', 'is_active' => true])->assertCreated();
        $this->patchJson('/api/v1/admin/brands/'.$brand->id.'/status', ['is_active' => 'bad'])->assertUnprocessable();
        $this->putJson('/api/v1/admin/brands/'.$brand->id, ['name' => 'Test', 'slug' => 'UPPER', 'is_active' => true])->assertUnprocessable();
    }

    public function test_search_status_sort_pagination_counts_and_options(): void
    {
        for ($i = 0; $i < 23; $i++) {
            $this->brand(['name' => sprintf('Trail %02d', $i), 'is_active' => $i < 18]);
        }
        $this->getJson('/api/v1/admin/brands?search=Trail&status=active&sort=name_desc&per_page=10&page=2')->assertOk()->assertJsonCount(8, 'data')->assertJsonPath('data.0.name', 'Trail 07')->assertJsonPath('meta.total', 18)->assertJsonPath('meta.statistics', ['total' => 23, 'active' => 18, 'inactive' => 5]);
        $this->getJson('/api/v1/admin/brands?sort=name_asc&per_page=20')->assertJsonCount(20, 'data')->assertJsonPath('data.0.name', 'Trail 00');
        $this->getJson('/api/v1/admin/brands?per_page=50')->assertJsonCount(23, 'data');
        $this->getJson('/api/v1/admin/brands?page=99')->assertJsonPath('meta.current_page', 3);
        $this->getJson('/api/v1/admin/brands/options')->assertJsonCount(23, 'data');
        $this->getJson('/api/v1/brands')->assertJsonCount(18, 'data');
        $old = $this->brand(['name' => 'Discount 50%']);
        $old->forceFill(['created_at' => now()->subYear()])->save();
        $this->getJson('/api/v1/admin/brands?sort=oldest')->assertJsonPath('data.0.id', $old->id);
        $this->getJson('/api/v1/admin/brands?sort=newest')->assertJsonPath('data.0.name', 'Trail 22');
        $this->getJson('/api/v1/admin/brands?search=%25')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/brands?search='.$old->slug)->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/brands?search=missing')->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/admin/brands?sort=sql&per_page=999&status=bad&page=0')->assertUnprocessable()->assertJsonValidationErrors(['sort', 'per_page', 'status', 'page']);
    }

    public function test_deletion_is_blocked_when_any_product_references_brand(): void
    {
        $brand = $this->brand();
        Product::create(['brand_id' => $brand->id, 'sku' => 'BR-1', 'name' => 'Test', 'slug' => 'test', 'price_vnd' => 1, 'stock_quantity' => 0, 'status' => 'draft']);
        $this->getJson('/api/v1/admin/brands/'.$brand->id)->assertJsonPath('data.products_count', 1);
        $this->deleteJson('/api/v1/admin/brands/'.$brand->id)->assertUnprocessable();
        $this->assertDatabaseHas('products', ['brand_id' => $brand->id]);
    }

    public function test_all_admin_endpoints_require_admin_and_guest_is_unauthorized(): void
    {
        $brand = $this->brand();
        $url = '/api/v1/admin/brands/'.$brand->id;
        $endpoints = [['GET', '/api/v1/admin/brands'], ['GET', '/api/v1/admin/brands/options'], ['GET', $url], ['POST', '/api/v1/admin/brands'], ['PUT', $url], ['DELETE', $url], ['PATCH', $url.'/status']];
        auth()->forgetGuards();
        foreach ($endpoints as [$method, $path]) {
            $this->json($method, $path)->assertUnauthorized();
        }
        $this->actingAs(User::factory()->create(['role' => 'user']));
        foreach ($endpoints as [$method, $path]) {
            $this->json($method, $path)->assertForbidden();
        }
    }

    public function test_empty_list_and_clamped_page_after_deletion(): void
    {
        $this->getJson('/api/v1/admin/brands?page=4')->assertOk()->assertJsonCount(0, 'data')->assertJsonPath('meta.current_page', 1)->assertJsonPath('meta.statistics.total', 0);
        for ($i = 0; $i < 11; $i++) {
            $brand = $this->brand();
        }
        $this->deleteJson('/api/v1/admin/brands/'.$brand->id)->assertOk();
        $this->getJson('/api/v1/admin/brands?page=2')->assertJsonPath('meta.current_page', 1);
    }
}
