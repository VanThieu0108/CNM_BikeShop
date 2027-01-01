<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProductImageManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function product(): Product
    {
        static $i = 0;
        $i++;

        return Product::create(['name' => 'Bike '.$i, 'slug' => 'bike-'.$i, 'sku' => 'IMG-'.$i, 'price_vnd' => 1000, 'stock_quantity' => 0, 'status' => 'draft']);
    }

    private function image(string $name = 'bike.png'): UploadedFile
    {
        return new UploadedFile(base_path('tests/Fixtures/product.png'), $name, 'image/png', null, true);
    }

    private function payload(array $overrides = []): array
    {
        return $overrides + ['name' => 'Uploaded bike', 'sku' => 'UPLOAD-1', 'slug' => 'uploaded-bike', 'price_vnd' => 1000000, 'stock_quantity' => 0, 'status' => 'draft', 'is_featured' => false];
    }

    public function test_upload_primary_reorder_delete_and_automatic_primary_replacement(): void
    {
        $p = $this->product();
        $url = '/api/v1/admin/products/'.$p->id.'/images';
        $images = $this->post($url, ['images' => [$this->image(), $this->image('second.png')]], ['Accept' => 'application/json'])
            ->assertCreated()->assertJsonCount(2, 'data.images')->assertJsonPath('data.images.0.is_primary', true)->json('data.images');
        $path = parse_url($images[0]['image_url'], PHP_URL_PATH);
        Storage::disk('public')->assertExists(substr($path, strlen('/storage/')));
        $this->patchJson($url.'/'.$images[1]['id'].'/primary')->assertOk()->assertJsonPath('data.images.1.is_primary', true)->assertJsonPath('data.images.0.is_primary', false);
        $this->patchJson($url.'/reorder', ['image_ids' => [$images[1]['id'], $images[0]['id']]])->assertOk()->assertJsonPath('data.images.0.id', $images[1]['id']);
        $this->deleteJson($url.'/'.$images[1]['id'])->assertOk()->assertJsonCount(1, 'data.images')->assertJsonPath('data.images.0.is_primary', true);
        $this->deleteJson($url.'/'.$images[0]['id'])->assertOk()->assertJsonCount(0, 'data.images');
        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_image_ids_are_scoped_to_parent_and_reorder_must_be_complete(): void
    {
        $p = $this->product();
        $other = $this->product();
        $image = $p->images()->create(['image_url' => '/images/products/static.png', 'is_primary' => true]);
        $p->images()->create(['image_url' => '/images/products/static2.png']);
        $otherUrl = '/api/v1/admin/products/'.$other->id.'/images';
        $this->deleteJson($otherUrl.'/'.$image->id)->assertNotFound();
        $this->patchJson($otherUrl.'/'.$image->id.'/primary')->assertNotFound();
        $url = '/api/v1/admin/products/'.$p->id.'/images/reorder';
        $this->patchJson($url, ['image_ids' => [$image->id]])->assertUnprocessable();
        $this->patchJson($url, ['image_ids' => [$image->id, $image->id]])->assertUnprocessable();
        $this->patchJson($url, ['image_ids' => [$image->id, 99999]])->assertUnprocessable();
        $this->assertSame(2, $p->images()->count());
    }

    public function test_invalid_content_extension_size_and_image_count_are_rejected(): void
    {
        $url = '/api/v1/admin/products/'.$this->product()->id.'/images';
        foreach ([UploadedFile::fake()->create('script.png', 1, 'text/plain'), $this->image('script.php'), UploadedFile::fake()->create('big.png', 5121, 'image/png')] as $file) {
            $this->post($url, ['images' => [$file]], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('images.0');
        }
        $this->post($url, ['images' => array_map(fn () => $this->image(), range(1, 8))], ['Accept' => 'application/json'])->assertCreated();
        $this->post($url, ['images' => [$this->image()]], ['Accept' => 'application/json'])->assertUnprocessable();
        $this->assertCount(8, Storage::disk('public')->allFiles());
    }

    public function test_atomic_multipart_creation_and_editing_with_images_and_specs(): void
    {
        $data = $this->post('/api/v1/admin/products', $this->payload([
            'images' => [$this->image(), $this->image('second.png')], 'image_order' => '["upload:1","upload:0"]',
            'primary_image' => 'upload:0', 'specifications' => '{"Khung":"Nhôm"}',
        ]), ['Accept' => 'application/json'])->assertCreated()->assertJsonPath('data.specifications.Khung', 'Nhôm')->assertJsonPath('data.images.1.is_primary', true)->json('data');
        $id = $data['images'][1]['id'];
        $this->post('/api/v1/admin/products/'.$data['id'], $this->payload([
            '_method' => 'PUT', 'stock_original' => 0, 'images' => [$this->image('new.png')],
            'image_order' => json_encode(['upload:0', 'image:'.$id]), 'primary_image' => 'upload:0',
        ]), ['Accept' => 'application/json'])->assertOk()->assertJsonCount(2, 'data.images')->assertJsonPath('data.images.0.is_primary', true)->assertJsonPath('data.images.1.id', $id);
        $this->assertCount(2, Storage::disk('public')->allFiles());
        $this->deleteJson('/api/v1/admin/products/'.$data['id'])->assertOk();
        $this->assertSame([], Storage::disk('public')->allFiles());
    }

    public function test_invalid_image_reference_rolls_back_entire_product_and_retry_does_not_duplicate(): void
    {
        $payload = $this->payload(['images' => [$this->image()], 'image_order' => '["image:999"]']);
        $this->post('/api/v1/admin/products', $payload, ['Accept' => 'application/json'])->assertUnprocessable();
        $this->assertDatabaseCount('products', 0);
        $this->assertSame([], Storage::disk('public')->allFiles());
        $payload['image_order'] = '["upload:0"]';
        $this->post('/api/v1/admin/products', $payload, ['Accept' => 'application/json'])->assertCreated();
        $this->assertDatabaseCount('products', 1);
    }

    public function test_database_failure_cleans_files_and_rolls_back_product(): void
    {
        $writes = 0;
        ProductImage::creating(function () use (&$writes): void {
            if (++$writes === 2) {
                throw new \RuntimeException('Simulated database failure');
            }
        });
        try {
            $this->post('/api/v1/admin/products', $this->payload(['images' => [$this->image(), $this->image()]]), ['Accept' => 'application/json'])->assertStatus(500);
            $this->assertDatabaseCount('products', 0);
            $this->assertDatabaseCount('product_images', 0);
            $this->assertSame([], Storage::disk('public')->allFiles());
        } finally {
            ProductImage::flushEventListeners();
        }
    }

    public function test_shared_static_and_outside_files_are_preserved(): void
    {
        $p = $this->product();
        $other = $this->product();
        $path = 'products/'.$p->id.'/shared.png';
        Storage::disk('public')->put($path, 'shared');
        $image = $p->images()->create(['image_url' => Storage::disk('public')->url($path)]);
        $shared = $other->images()->create(['image_url' => $image->image_url]);
        $this->deleteJson('/api/v1/admin/products/'.$p->id.'/images/'.$image->id)->assertOk();
        Storage::disk('public')->assertExists($path);
        Storage::disk('public')->put('outside/keep.png', 'keep');
        $outside = $p->images()->create(['image_url' => '/storage/outside/keep.png']);
        $this->deleteJson('/api/v1/admin/products/'.$p->id.'/images/'.$outside->id)->assertOk();
        Storage::disk('public')->assertExists('outside/keep.png');
        $this->assertNotNull($shared->fresh());
    }

    public function test_all_image_endpoints_require_admin(): void
    {
        $p = $this->product();
        $image = $p->images()->create(['image_url' => '/images/products/static.png']);
        $url = '/api/v1/admin/products/'.$p->id.'/images';
        $endpoints = [['POST', $url], ['DELETE', $url.'/'.$image->id], ['PATCH', $url.'/'.$image->id.'/primary'], ['PATCH', $url.'/reorder']];
        auth()->forgetGuards();
        foreach ($endpoints as [$method, $path]) {
            $this->json($method, $path)->assertUnauthorized();
        }
        $this->actingAs(User::factory()->create(['role' => 'user']));
        foreach ($endpoints as [$method, $path]) {
            $this->json($method, $path)->assertForbidden();
        }
    }
}
