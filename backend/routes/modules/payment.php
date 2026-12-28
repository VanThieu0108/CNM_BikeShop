<?php

use App\Http\Controllers\Api\Payment\PaymentController;
use App\Http\Controllers\Api\Payment\StripeWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/payments/stripe/webhook', [StripeWebhookController::class, 'handle']);
Route::middleware('auth:sanctum')->prefix('payments')->group(function (): void {
    Route::post('/checkout-session', [PaymentController::class, 'checkoutSession']);
    Route::get('/{id}', [PaymentController::class, 'show']);
});
Route::prefix('admin/payments')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/', [PaymentController::class, 'index']);
});
