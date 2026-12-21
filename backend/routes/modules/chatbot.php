<?php

use App\Http\Controllers\Api\Chatbot\ChatbotPlaceholderController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->prefix('chat/conversations')->group(function (): void {
    Route::get('/', [ChatbotPlaceholderController::class, 'handle']);
    Route::post('/', [ChatbotPlaceholderController::class, 'handle']);
    Route::get('/{id}', [ChatbotPlaceholderController::class, 'handle']);
    Route::delete('/{id}', [ChatbotPlaceholderController::class, 'handle']);
    Route::post('/{id}/messages', [ChatbotPlaceholderController::class, 'handle']);
});
