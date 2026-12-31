<?php

use App\Http\Controllers\Api\Chatbot\ChatConversationController;
use App\Http\Controllers\Api\Chatbot\ChatMessageController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->prefix('chat/conversations')->group(function (): void {
    Route::get('/', [ChatConversationController::class, 'index']);
    Route::post('/', [ChatConversationController::class, 'store']);
    Route::get('/{id}', [ChatConversationController::class, 'show']);
    Route::delete('/{id}', [ChatConversationController::class, 'destroy']);
    Route::post('/{id}/messages', [ChatMessageController::class, 'store']);
});
