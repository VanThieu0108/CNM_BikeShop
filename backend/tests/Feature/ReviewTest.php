<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_sees_only_approved_reviews_without_private_fields(): void
    {
        $product = $this->product();
        $approved = $this->review($product, 'approved');
        $this->review($product, 'pending');
        $this->review($product, 'rejected');

        $response = $this->getJson("/api/v1/products/{$product->id}/reviews")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $approved->id)
            ->assertJsonPath('meta.total', 1)
            ->assertJsonMissingPath('data.0.moderated_by');

        $this->assertSame(['id', 'name'], array_keys($response->json('data.0.user')));
    }

    public function test_owner_sees_own_pending_review_first(): void
    {
        $product = $this->product();
        $own = $this->review($product, 'pending');
        $this->review($product, 'approved');
        $this->review($product, 'pending');

        $this->actingAs($own->user)->getJson("/api/v1/products/{$product->id}/reviews")
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $own->id);
    }

    public function test_user_creates_one_pending_review_per_product(): void
    {
        $product = $this->product();
        $user = User::factory()->create();
        $url = "/api/v1/products/{$product->id}/reviews";

        $this->actingAs($user)->postJson($url, ['rating' => 5, 'comment' => 'Xe tốt', 'status' => 'approved'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');
        $this->postJson($url, ['rating' => 1])->assertUnprocessable()->assertJsonPath('code', 'VALIDATION_ERROR');

        $this->assertSame(1, Review::count());
        $this->assertSame('pending', Review::first()->status);
    }

    public function test_create_rejects_invalid_rating_guest_and_inactive_product(): void
    {
        $product = $this->product();
        $draft = $this->product('draft');

        $this->postJson("/api/v1/products/{$product->id}/reviews", ['rating' => 5])->assertUnauthorized();

        $this->actingAs(User::factory()->create());
        foreach ([0, 6, 'abc', null] as $rating) {
            $this->postJson("/api/v1/products/{$product->id}/reviews", ['rating' => $rating])->assertUnprocessable();
        }
        $this->postJson("/api/v1/products/{$draft->id}/reviews", ['rating' => 5])->assertNotFound();
        $this->getJson("/api/v1/products/{$draft->id}/reviews")->assertNotFound();
    }

    public function test_changed_review_returns_to_moderation_but_unchanged_one_stays_approved(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $review = $this->review($this->product(), 'approved');
        $review->update(['moderated_by' => $admin->id]);
        $this->actingAs($review->user);

        $this->patchJson("/api/v1/reviews/{$review->id}", ['rating' => $review->rating])
            ->assertOk()->assertJsonPath('data.status', 'approved');
        $this->patchJson("/api/v1/reviews/{$review->id}", ['comment' => 'Nội dung mới'])
            ->assertOk()->assertJsonPath('data.status', 'pending');

        $this->assertNull($review->fresh()->moderated_by);
    }

    public function test_user_deletes_own_review_only(): void
    {
        $review = $this->review($this->product(), 'approved');

        $this->actingAs(User::factory()->create());
        $this->patchJson("/api/v1/reviews/{$review->id}", ['rating' => 1])->assertNotFound();
        $this->deleteJson("/api/v1/reviews/{$review->id}")->assertNotFound();
        $this->assertSame(4, $review->fresh()->rating);

        $this->actingAs($review->user)->deleteJson("/api/v1/reviews/{$review->id}")->assertOk();
        $this->assertModelMissing($review);
    }

    public function test_only_admin_can_filter_and_moderate_reviews(): void
    {
        $product = $this->product();
        $pending = $this->review($product, 'pending');
        $this->review($product, 'approved');

        $this->actingAs($pending->user)->getJson('/api/v1/admin/reviews')->assertForbidden();
        $this->patchJson("/api/v1/admin/reviews/{$pending->id}/moderation", ['status' => 'approved'])->assertForbidden();

        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->getJson('/api/v1/admin/reviews?status=pending')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.product.name', $product->name);
        $this->getJson('/api/v1/admin/reviews?status=unknown')->assertUnprocessable();
        $this->patchJson("/api/v1/admin/reviews/{$pending->id}/moderation", ['status' => 'pending'])->assertUnprocessable();
        $this->patchJson("/api/v1/admin/reviews/{$pending->id}/moderation", ['status' => 'approved'])->assertOk();

        $this->assertSame('approved', $pending->fresh()->status);
        $this->assertSame($admin->id, $pending->fresh()->moderated_by);
    }

    private function product(string $status = 'active'): Product
    {
        $key = uniqid('bike-');

        return Product::create([
            'sku' => $key, 'name' => $key, 'slug' => $key, 'price_vnd' => 1000000, 'status' => $status,
        ]);
    }

    private function review(Product $product, string $status): Review
    {
        return Review::create([
            'user_id' => User::factory()->create()->id, 'product_id' => $product->id,
            'rating' => 4, 'comment' => 'Đi êm', 'status' => $status,
        ]);
    }
}
