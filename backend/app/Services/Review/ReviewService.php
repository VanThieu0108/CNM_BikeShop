<?php

namespace App\Services\Review;

use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

class ReviewService
{
    private const PER_PAGE = 10;

    /**
     * Approved reviews are public. A signed-in viewer also gets their own
     * review in any state, listed first, so they can edit or delete it.
     */
    public function listForProduct(int $productId, ?User $viewer): LengthAwarePaginator
    {
        return $this->activeProduct($productId)->reviews()
            ->select(['id', 'user_id', 'product_id', 'rating', 'comment', 'status', 'created_at', 'updated_at'])
            ->with('user:id,name')
            ->where(function (Builder $query) use ($viewer): void {
                $query->where('status', 'approved');
                if ($viewer) {
                    $query->orWhere('user_id', $viewer->id);
                }
            })
            ->when($viewer, fn (Builder $query) => $query->orderByRaw('CASE WHEN user_id = ? THEN 0 ELSE 1 END', [$viewer->id]))
            ->latest()
            ->latest('id')
            ->paginate(self::PER_PAGE);
    }

    public function create(User $user, int $productId, array $data): Review
    {
        $product = $this->activeProduct($productId);

        try {
            $review = $user->reviews()->create($data + ['product_id' => $product->id, 'status' => 'pending']);
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['product' => ['You have already reviewed this product.']]);
        }

        return $review->load('user:id,name');
    }

    /** Changed content must be moderated again before it is public. */
    public function update(User $user, int $reviewId, array $data): Review
    {
        $review = $this->ownReview($user, $reviewId)->fill($data);

        if ($review->isDirty()) {
            $review->fill(['status' => 'pending', 'moderated_by' => null])->save();
        }

        return $review->makeHidden('moderated_by')->load('user:id,name');
    }

    public function delete(User $user, int $reviewId): void
    {
        $this->ownReview($user, $reviewId)->delete();
    }

    public function listForAdmin(?string $status): LengthAwarePaginator
    {
        return Review::query()
            ->with(['user:id,name', 'product:id,name,slug', 'moderator:id,name'])
            ->when($status, fn (Builder $query) => $query->where('status', $status))
            ->latest()
            ->latest('id')
            ->paginate(self::PER_PAGE);
    }

    public function moderate(User $admin, int $reviewId, string $status): Review
    {
        $review = Review::query()->findOrFail($reviewId);
        $review->update(['status' => $status, 'moderated_by' => $admin->id]);

        return $review->load(['user:id,name', 'product:id,name,slug', 'moderator:id,name']);
    }

    private function activeProduct(int $productId): Product
    {
        return Product::query()->where('status', 'active')->findOrFail($productId);
    }

    /** Someone else's review is reported as not found. */
    private function ownReview(User $user, int $reviewId): Review
    {
        return $user->reviews()->findOrFail($reviewId);
    }
}
