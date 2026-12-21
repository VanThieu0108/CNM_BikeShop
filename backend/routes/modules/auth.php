<?php

use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\AuthExtensionPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:auth');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:auth');
    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    Route::post('/forgot-password', [AuthExtensionPlaceholderController::class, 'handle']);
    Route::post('/reset-password', [AuthExtensionPlaceholderController::class, 'handle']);
    Route::get('/{provider}/redirect', [AuthExtensionPlaceholderController::class, 'handle'])->whereIn('provider', ['google', 'facebook']);
    Route::get('/{provider}/callback', [AuthExtensionPlaceholderController::class, 'handle'])->whereIn('provider', ['google', 'facebook']);
    Route::patch('/me', [AuthExtensionPlaceholderController::class, 'handle'])->middleware('auth:sanctum');
});

Route::prefix('admin/users')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/', [AuthExtensionPlaceholderController::class, 'handle']);
    Route::get('/{id}', [AuthExtensionPlaceholderController::class, 'handle']);
    Route::patch('/{id}', [AuthExtensionPlaceholderController::class, 'handle']);
    Route::patch('/{id}/status', [AuthExtensionPlaceholderController::class, 'handle']);
});
