<?php

use App\Http\Controllers\Api\Product\ProductPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [ProductPlaceholderController::class, 'handle']);
Route::get('/brands', [ProductPlaceholderController::class, 'handle']);
Route::get('/products', [ProductPlaceholderController::class, 'handle']);
Route::get('/products/{slug}', [ProductPlaceholderController::class, 'handle']);

Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/categories', [ProductPlaceholderController::class, 'handle']);
    Route::post('/categories', [ProductPlaceholderController::class, 'handle']);
    Route::put('/categories/{id}', [ProductPlaceholderController::class, 'handle']);
    Route::delete('/categories/{id}', [ProductPlaceholderController::class, 'handle']);
    Route::get('/brands', [ProductPlaceholderController::class, 'handle']);
    Route::post('/brands', [ProductPlaceholderController::class, 'handle']);
    Route::put('/brands/{id}', [ProductPlaceholderController::class, 'handle']);
    Route::delete('/brands/{id}', [ProductPlaceholderController::class, 'handle']);
    Route::post('/products', [ProductPlaceholderController::class, 'handle']);
    Route::put('/products/{id}', [ProductPlaceholderController::class, 'handle']);
    Route::delete('/products/{id}', [ProductPlaceholderController::class, 'handle']);
    Route::post('/products/{id}/images', [ProductPlaceholderController::class, 'handle']);
    Route::delete('/products/{id}/images/{imageId}', [ProductPlaceholderController::class, 'handle']);
});
