<?php

use App\Http\Controllers\Api\Order\CartController;
use App\Http\Controllers\Api\Order\OrderController;
use App\Http\Controllers\Api\Order\OrderPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function (): void {

    // Giỏ hàng
    Route::get('/cart', [CartController::class, 'show']);

    Route::post('/cart/items', [CartController::class, 'store']);

    Route::patch('/cart/items/{id}', [CartController::class, 'update'])
        ->whereNumber('id');

    Route::delete('/cart/items/{id}', [CartController::class, 'destroy'])
        ->whereNumber('id');

    // Đơn hàng
    Route::post('/orders', [OrderController::class, 'store']);

    Route::get('/orders', [OrderController::class, 'index']);

    Route::get('/orders/{id}', [OrderPlaceholderController::class, 'handle']);

    Route::post('/orders/{id}/cancel', [OrderPlaceholderController::class, 'handle']);
});

// Quản lý đơn hàng dành cho Admin
Route::prefix('admin/orders')
    ->middleware(['auth:sanctum', 'admin'])
    ->group(function (): void {

        Route::get('/', [OrderPlaceholderController::class, 'handle']);

        Route::get('/{id}', [OrderPlaceholderController::class, 'handle']);

        Route::patch('/{id}/status', [OrderPlaceholderController::class, 'handle']);
    });