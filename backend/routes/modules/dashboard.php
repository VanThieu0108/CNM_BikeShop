<?php

use App\Http\Controllers\Api\Dashboard\DashboardPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin/dashboard')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/summary', [DashboardPlaceholderController::class, 'handle']);
    Route::get('/sales', [DashboardPlaceholderController::class, 'handle']);
    Route::get('/products', [DashboardPlaceholderController::class, 'handle']);
});
