<?php
use App\Http\Controllers\Api\Order\CartController;
use App\Http\Controllers\Api\Order\OrderPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/cart', [CartController::class, 'show']);
    Route::post('/cart/items', [CartController::class, 'store']);
    Route::patch('/cart/items/{id}', [CartController::class, 'update'])->whereNumber('id');
    Route::delete('/cart/items/{id}', [CartController::class, 'destroy'])->whereNumber('id');
    Route::post('/orders', [OrderPlaceholderController::class, 'handle']);
    Route::get('/orders', [OrderPlaceholderController::class, 'handle']);
    Route::get('/orders/{id}', [OrderPlaceholderController::class, 'handle']);
    Route::post('/orders/{id}/cancel', [OrderPlaceholderController::class, 'handle']);
});

Route::prefix('admin/orders')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/', [OrderPlaceholderController::class, 'handle']);
    Route::get('/{id}', [OrderPlaceholderController::class, 'handle']);
    Route::patch('/{id}/status', [OrderPlaceholderController::class, 'handle']);
});
