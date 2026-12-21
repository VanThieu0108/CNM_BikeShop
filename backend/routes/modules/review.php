<?php

use App\Http\Controllers\Api\Review\ReviewPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::get('/products/{product}/reviews', [ReviewPlaceholderController::class, 'handle']);
Route::middleware('auth:sanctum')->group(function (): void {
    Route::post('/products/{product}/reviews', [ReviewPlaceholderController::class, 'handle']);
    Route::patch('/reviews/{id}', [ReviewPlaceholderController::class, 'handle']);
    Route::delete('/reviews/{id}', [ReviewPlaceholderController::class, 'handle']);
});
Route::prefix('admin/reviews')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/', [ReviewPlaceholderController::class, 'handle']);
    Route::patch('/{id}/moderation', [ReviewPlaceholderController::class, 'handle']);
});
