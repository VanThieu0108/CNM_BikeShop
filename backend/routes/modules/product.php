<?php

use App\Http\Controllers\Api\Product\CategoryController;
use App\Http\Controllers\Api\Product\ProductPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [CategoryController::class, 'publicIndex']);
Route::get('/brands', [ProductPlaceholderController::class, 'handle']);
Route::get('/products', [ProductPlaceholderController::class, 'handle']);
Route::get('/products/{slug}', [ProductPlaceholderController::class, 'handle']);

Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/options', [CategoryController::class, 'options']);
    Route::get('/categories/{category}', [CategoryController::class, 'show'])->whereNumber('category');
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{category}', [CategoryController::class, 'update'])->whereNumber('category');
    Route::patch('/categories/{category}/status', [CategoryController::class, 'updateStatus'])->whereNumber('category');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->whereNumber('category');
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
