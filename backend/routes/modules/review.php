<?php

use App\Http\Controllers\Api\Review\AdminReviewController;
use App\Http\Controllers\Api\Review\ReviewController;
use Illuminate\Support\Facades\Route;

Route::get('/products/{product}/reviews', [ReviewController::class, 'index'])->whereNumber('product');
Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/products/{product}/reviews', [ReviewController::class, 'store'])->whereNumber('product');
    Route::patch('/reviews/{id}', [ReviewController::class, 'update'])->whereNumber('id');
    Route::delete('/reviews/{id}', [ReviewController::class, 'destroy'])->whereNumber('id');
});
Route::prefix('admin/reviews')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/', [AdminReviewController::class, 'index']);
    Route::patch('/{id}/moderation', [AdminReviewController::class, 'moderate'])->whereNumber('id');
});
