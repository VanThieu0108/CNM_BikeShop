<?php

namespace App\Http\Controllers\Api\Chatbot;

use App\Http\Controllers\Controller;
use App\Http\Requests\Chatbot\StoreConversationRequest;
use App\Services\Chatbot\ChatbotService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class ChatConversationController extends Controller
{
    public function __construct(private readonly ChatbotService $chatbot) {}

    public function index(Request $request)
    {
        return ApiResponse::success($this->chatbot->conversations($request->user()));
    }

    public function store(StoreConversationRequest $request)
    {
        return ApiResponse::success(
            $this->chatbot->createConversation($request->user(), $request->validated('title')),
            'Conversation created',
            201,
        );
    }

    public function show(Request $request, int $id)
    {
        return ApiResponse::success($this->chatbot->show($request->user(), $id));
    }

    public function destroy(Request $request, int $id)
    {
        $this->chatbot->deleteConversation($request->user(), $id);

        return ApiResponse::success(null, 'Conversation deleted');
    }
}
