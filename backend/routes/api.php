<?php

use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn () => response()->json([
        'success' => true,
        'message' => 'Bike Shop API is running.',
        'data' => ['status' => 'ok'],
    ]));

    foreach (['auth', 'product', 'order', 'payment', 'review', 'chatbot', 'dashboard', 'contact'] as $module) {
        require __DIR__.'/modules/'.$module.'.php';
    }
});
