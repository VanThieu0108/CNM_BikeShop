<?php

namespace App\Http\Controllers\Api\Review;

use App\Http\Controllers\Controller;
use App\Http\Requests\Review\StoreReviewRequest;
use App\Http\Requests\Review\UpdateReviewRequest;
use App\Services\Review\ReviewService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function __construct(private readonly ReviewService $reviewService) {}

    public function index(Request $request, int $product)
    {
        // Public route: the sanctum guard is named explicitly to detect an optional session.
        return ApiResponse::success($this->reviewService->listForProduct($product, $request->user('sanctum')));
    }

    public function store(StoreReviewRequest $request, int $product)
    {
        $review = $this->reviewService->create($request->user(), $product, $request->validated());

        return ApiResponse::success($review, 'Review submitted for moderation', 201);
    }

    public function update(UpdateReviewRequest $request, int $id)
    {
        return ApiResponse::success(
            $this->reviewService->update($request->user(), $id, $request->validated()),
            'Review updated',
        );
    }

    public function destroy(Request $request, int $id)
    {
        $this->reviewService->delete($request->user(), $id);

        return ApiResponse::success(null, 'Review deleted');
    }
}
