<?php

use App\Http\Controllers\Api\Dashboard\DashboardController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin/dashboard')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/summary', [DashboardController::class, 'summary']);
    Route::get('/sales', [DashboardController::class, 'sales']);
    Route::get('/products', [DashboardController::class, 'products']);
});
