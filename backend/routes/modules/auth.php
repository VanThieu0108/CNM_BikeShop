<?php

use App\Http\Controllers\Api\Auth\AdminUserController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Auth\PasswordController;
use App\Http\Controllers\Api\Auth\SocialAuthController;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:auth');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:auth');
    Route::post('/forgot-password', [PasswordController::class, 'forgotPassword'])->middleware('throttle:auth');
    Route::post('/reset-password', [PasswordController::class, 'resetPassword'])->middleware('throttle:auth');
    Route::post('/social/complete-email', [SocialAuthController::class, 'completeEmail'])->middleware('throttle:auth');

    Route::middleware([
        EncryptCookies::class,
        AddQueuedCookiesToResponse::class,
        StartSession::class,
    ])->group(function (): void {
        Route::get('/{provider}/redirect', [SocialAuthController::class, 'redirect'])->whereIn('provider', ['google', 'facebook']);
        Route::get('/{provider}/callback', [SocialAuthController::class, 'callback'])->whereIn('provider', ['google', 'facebook']);
    });

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::patch('/me', [AuthController::class, 'updateMe']);
        Route::post('/change-password', [PasswordController::class, 'changePassword']);
    });
});

Route::prefix('admin/users')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/', [AdminUserController::class, 'index']);
    Route::get('/{id}', [AdminUserController::class, 'show'])->whereNumber('id');
    Route::patch('/{id}', [AdminUserController::class, 'update'])->whereNumber('id');
    Route::patch('/{id}/status', [AdminUserController::class, 'updateStatus'])->whereNumber('id');
});
