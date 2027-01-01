<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame('testing', app()->environment());
        $this->assertSame('sqlite', config('database.default'));
        $this->assertSame(':memory:', config('database.connections.sqlite.database'));
        $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function category(array $attributes = []): Category
    {
        static $number = 0;
        $number++;

        return Category::create($attributes + [
            'name' => 'Danh mục '.$number, 'slug' => 'danh-muc-'.$number, 'is_active' => true,
        ]);
    }

    private function payload(array $attributes = []): array
    {
        return $attributes + [
            'name' => 'Xe đạp địa hình', 'slug' => 'xe-dap-dia-hinh',
            'parent_id' => null, 'description' => 'Dành cho đường địa hình.', 'is_active' => true,
        ];
    }

    public function test_admin_list_contains_pagination_relations_and_direct_counts(): void
    {
        $parent = $this->category();
        $child = $this->category(['parent_id' => $parent->id]);
        $this->product($parent);
        $this->product($child);

        $this->getJson('/api/v1/admin/categories?sort=oldest')
            ->assertOk()->assertJsonPath('success', true)->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 2)->assertJsonPath('meta.per_page', 10)
            ->assertJsonPath('data.0.products_count', 1)->assertJsonPath('data.0.children_count', 1)
            ->assertJsonPath('data.1.parent.id', $parent->id)
            ->assertJsonPath('data.1.products_count', 1);
    }

    public function test_detail_returns_description_parent_and_counts(): void
    {
        $parent = $this->category();
        $child = $this->category(['parent_id' => $parent->id, 'description' => 'Mô tả thử nghiệm']);
        $this->getJson('/api/v1/admin/categories/'.$child->id)->assertOk()
            ->assertJsonPath('data.id', $child->id)->assertJsonPath('data.parent.name', $parent->name)
            ->assertJsonPath('data.description', 'Mô tả thử nghiệm')->assertJsonPath('data.children_count', 0);
        $this->getJson('/api/v1/admin/categories/999999')->assertNotFound()->assertJsonPath('code', 'NOT_FOUND');
    }

    public function test_create_trims_fields_and_persists_a_root_category(): void
    {
        $this->postJson('/api/v1/admin/categories', $this->payload(['name' => '  Xe đạp địa hình  ', 'slug' => '  xe-dap-dia-hinh  ']))
            ->assertCreated()->assertJsonPath('data.name', 'Xe đạp địa hình')
            ->assertJsonPath('data.parent_id', null)->assertJsonPath('data.is_active', true);
        $this->assertDatabaseHas('categories', ['slug' => 'xe-dap-dia-hinh', 'name' => 'Xe đạp địa hình']);
    }

    public function test_create_child_uses_an_existing_parent(): void
    {
        $parent = $this->category();
        $this->postJson('/api/v1/admin/categories', $this->payload(['parent_id' => $parent->id]))
            ->assertCreated()->assertJsonPath('data.parent.id', $parent->id);
    }

    public function test_omitted_slug_is_generated_from_vietnamese_name(): void
    {
        $payload = $this->payload();
        unset($payload['slug']);
        $this->postJson('/api/v1/admin/categories', $payload)->assertCreated()->assertJsonPath('data.slug', 'xe-dap-dia-hinh');
    }

    public function test_whitespace_name_and_duplicate_slug_are_rejected(): void
    {
        $category = $this->category();
        $this->postJson('/api/v1/admin/categories', $this->payload(['name' => '   ']))
            ->assertUnprocessable()->assertJsonPath('code', 'VALIDATION_ERROR')->assertJsonValidationErrors('name');
        $this->postJson('/api/v1/admin/categories', $this->payload(['slug' => $category->slug]))
            ->assertUnprocessable()->assertJsonValidationErrors('slug');
    }

    public function test_names_may_be_duplicated_when_slugs_are_different(): void
    {
        $category = $this->category();
        $this->postJson('/api/v1/admin/categories', $this->payload(['name' => $category->name]))->assertCreated();
    }

    public function test_invalid_slug_length_parent_and_boolean_are_rejected(): void
    {
        foreach (['UPPER', '-leading', 'trailing-', 'two--dashes', 'có-dấu', 'has space', 'a/b', str_repeat('a', 256)] as $slug) {
            $this->postJson('/api/v1/admin/categories', $this->payload(['slug' => $slug]))->assertUnprocessable()->assertJsonValidationErrors('slug');
        }
        $this->postJson('/api/v1/admin/categories', $this->payload(['name' => str_repeat('a', 256)]))
            ->assertUnprocessable()->assertJsonValidationErrors('name');
        $this->postJson('/api/v1/admin/categories', $this->payload(['parent_id' => 99999, 'is_active' => 'wrong', 'description' => []]))
            ->assertUnprocessable()->assertJsonValidationErrors(['parent_id', 'is_active', 'description']);
    }

    public function test_edit_preserves_own_unique_slug_and_can_change_parent(): void
    {
        $category = $this->category();
        $parent = $this->category();
        $this->putJson('/api/v1/admin/categories/'.$category->id, $this->payload([
            'slug' => $category->slug, 'parent_id' => $parent->id, 'is_active' => false,
        ]))->assertOk()->assertJsonPath('data.parent.id', $parent->id)->assertJsonPath('data.is_active', false);
        $this->putJson('/api/v1/admin/categories/'.$category->id, $this->payload(['slug' => $parent->slug]))
            ->assertUnprocessable()->assertJsonValidationErrors('slug');
    }

    public function test_edit_rejects_self_parent_and_deep_descendant(): void
    {
        $root = $this->category();
        $child = $this->category(['parent_id' => $root->id]);
        $grandchild = $this->category(['parent_id' => $child->id]);
        foreach ([$root->id, $child->id, $grandchild->id] as $parentId) {
            $this->putJson('/api/v1/admin/categories/'.$root->id, $this->payload(['parent_id' => $parentId]))
                ->assertUnprocessable()->assertJsonValidationErrors('parent_id');
        }
        $this->assertNull($root->fresh()->parent_id);
    }

    public function test_delete_empty_category_succeeds(): void
    {
        $category = $this->category();
        $this->deleteJson('/api/v1/admin/categories/'.$category->id)->assertOk()->assertJsonPath('data', null);
        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_delete_category_with_children_is_blocked_without_detaching_children(): void
    {
        $parent = $this->category();
        $child = $this->category(['parent_id' => $parent->id]);
        $this->deleteJson('/api/v1/admin/categories/'.$parent->id)->assertUnprocessable()->assertJsonValidationErrors('category');
        $this->assertSame($parent->id, $child->fresh()->parent_id);
    }

    public function test_delete_category_with_products_is_blocked_without_removing_products(): void
    {
        $category = $this->category();
        $product = $this->product($category);
        $this->deleteJson('/api/v1/admin/categories/'.$category->id)->assertUnprocessable()->assertJsonValidationErrors('category');
        $this->assertSame($category->id, $product->fresh()->category_id);
    }

    public function test_status_endpoint_changes_only_the_selected_category(): void
    {
        $category = $this->category();
        $child = $this->category(['parent_id' => $category->id]);
        $this->patchJson('/api/v1/admin/categories/'.$category->id.'/status', ['is_active' => false])
            ->assertOk()->assertJsonPath('data.is_active', false);
        $this->assertTrue($child->fresh()->is_active);
        $this->patchJson('/api/v1/admin/categories/'.$category->id.'/status', ['is_active' => 'invalid'])
            ->assertUnprocessable()->assertJsonValidationErrors('is_active');
    }

    public function test_search_by_name_or_slug_combines_with_type_status_parent_and_sort(): void
    {
        $parent = $this->category();
        $a = $this->category(['name' => 'Trail Alpha', 'slug' => 'alpha-trail', 'parent_id' => $parent->id]);
        $z = $this->category(['name' => 'Trail Zulu', 'slug' => 'zulu-trail', 'parent_id' => $parent->id]);
        $this->category(['name' => 'Trail Inactive', 'parent_id' => $parent->id, 'is_active' => false]);
        $url = '/api/v1/admin/categories?search=Trail&status=active&type=child&parent_id='.$parent->id.'&sort=name_desc';
        $this->getJson($url)->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.id', $z->id)->assertJsonPath('data.1.id', $a->id);
        $this->getJson('/api/v1/admin/categories?search=alpha-trail')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $a->id);
        $this->getJson('/api/v1/admin/categories?type=root')->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $parent->id);
    }

    public function test_search_treats_sql_wildcards_as_literal_text(): void
    {
        $expected = $this->category(['name' => 'Xe giảm 50%']);
        $this->category(['name' => 'Xe khác']);
        $this->getJson('/api/v1/admin/categories?search=%25')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $expected->id);
    }

    public function test_all_four_sort_orders_are_deterministic(): void
    {
        $a = $this->category(['name' => 'Alpha', 'created_at' => now()->subDay()]);
        $z = $this->category(['name' => 'Zulu']);
        foreach (['name_asc' => $a->id, 'name_desc' => $z->id, 'oldest' => $a->id, 'newest' => $z->id] as $sort => $id) {
            $this->getJson('/api/v1/admin/categories?sort='.$sort)->assertOk()->assertJsonPath('data.0.id', $id);
        }
    }

    public function test_pagination_options_and_statistics_are_not_limited_to_current_page(): void
    {
        for ($index = 0; $index < 23; $index++) {
            $this->category(['is_active' => $index < 18]);
        }
        $this->getJson('/api/v1/admin/categories?per_page=10&page=2')->assertOk()->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.total', 23)->assertJsonPath('meta.last_page', 3)->assertJsonPath('meta.current_page', 2)
            ->assertJsonPath('meta.statistics', ['total' => 23, 'active' => 18, 'inactive' => 5]);
        $this->getJson('/api/v1/admin/categories?status=inactive&per_page=10')->assertJsonCount(5, 'data')
            ->assertJsonPath('meta.statistics.total', 23)->assertJsonPath('meta.statistics.active', 18);
        $this->getJson('/api/v1/admin/categories/options')->assertOk()->assertJsonCount(23, 'data');
        $this->getJson('/api/v1/admin/categories?per_page=20')->assertJsonCount(20, 'data');
        $this->getJson('/api/v1/admin/categories?per_page=50')->assertJsonCount(23, 'data');
    }

    public function test_out_of_range_page_is_clamped_after_deleting_last_item(): void
    {
        for ($index = 0; $index < 11; $index++) {
            $category = $this->category();
        }
        $this->deleteJson('/api/v1/admin/categories/'.$category->id)->assertOk();
        $this->getJson('/api/v1/admin/categories?per_page=10&page=2')->assertOk()
            ->assertJsonPath('meta.current_page', 1)->assertJsonCount(10, 'data');
    }

    public function test_empty_database_has_zero_statistics_and_a_valid_first_page(): void
    {
        $this->getJson('/api/v1/admin/categories?page=99')->assertOk()->assertJsonCount(0, 'data')
            ->assertJsonPath('meta.current_page', 1)->assertJsonPath('meta.last_page', 1)
            ->assertJsonPath('meta.statistics', ['total' => 0, 'active' => 0, 'inactive' => 0]);
    }

    public function test_invalid_query_parameters_cannot_control_sql_sorting(): void
    {
        $this->getJson('/api/v1/admin/categories?sort=raw_sql&per_page=999&page=0&type=wrong&status=wrong&parent_id=99999')
            ->assertUnprocessable()->assertJsonValidationErrors(['sort', 'per_page', 'page', 'type', 'status', 'parent_id']);
    }

    public function test_all_admin_endpoints_require_authentication_and_admin_role(): void
    {
        $category = $this->category();
        $endpoints = [
            ['GET', '/api/v1/admin/categories'], ['GET', '/api/v1/admin/categories/options'],
            ['GET', '/api/v1/admin/categories/'.$category->id], ['POST', '/api/v1/admin/categories'],
            ['PUT', '/api/v1/admin/categories/'.$category->id], ['DELETE', '/api/v1/admin/categories/'.$category->id],
            ['PATCH', '/api/v1/admin/categories/'.$category->id.'/status'],
        ];
        auth()->forgetGuards();
        foreach ($endpoints as [$method, $url]) {
            $this->json($method, $url)->assertUnauthorized()->assertJsonPath('code', 'UNAUTHENTICATED');
        }
        $this->actingAs(User::factory()->create(['role' => 'user']));
        foreach ($endpoints as [$method, $url]) {
            $this->json($method, $url)->assertForbidden()->assertJsonPath('code', 'FORBIDDEN');
        }
    }

    public function test_public_endpoint_excludes_inactive_categories_and_hidden_parent_details(): void
    {
        $hidden = $this->category(['is_active' => false]);
        $child = $this->category(['parent_id' => $hidden->id]);
        auth()->forgetGuards();
        $this->getJson('/api/v1/categories')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $child->id)->assertJsonPath('data.0.parent', null);
    }

    private function product(Category $category): Product
    {
        static $number = 0;
        $number++;

        return Product::create([
            'category_id' => $category->id, 'sku' => 'CATEGORY-TEST-'.$number,
            'name' => 'Xe thử nghiệm '.$number, 'slug' => 'xe-thu-nghiem-'.$number,
            'price_vnd' => 1000000, 'stock_quantity' => 2, 'status' => 'draft',
        ]);
    }
}
