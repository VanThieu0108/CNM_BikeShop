<?php

namespace App\Http\Controllers\Api\Review;

use App\Http\Controllers\Controller;
use App\Http\Requests\Review\ListAdminReviewsRequest;
use App\Http\Requests\Review\ModerateReviewRequest;
use App\Services\Review\ReviewService;
use App\Support\ApiResponse;

class AdminReviewController extends Controller
{
    public function __construct(private readonly ReviewService $reviewService) {}

    public function index(ListAdminReviewsRequest $request)
    {
        return ApiResponse::success($this->reviewService->listForAdmin($request->validated('status')));
    }

    public function moderate(ModerateReviewRequest $request, int $id)
    {
        return ApiResponse::success(
            $this->reviewService->moderate($request->user(), $id, $request->validated('status')),
            'Review moderated',
        );
    }
}
