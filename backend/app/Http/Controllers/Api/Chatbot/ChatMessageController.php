<?php

namespace App\Http\Controllers\Api\Chatbot;

use App\Http\Controllers\Controller;
use App\Http\Requests\Chatbot\StoreChatMessageRequest;
use App\Services\Chatbot\ChatbotService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class ChatMessageController extends Controller
{
    public function __construct(private readonly ChatbotService $chatbot) {}

    public function store(StoreChatMessageRequest $request, int $id)
    {
        $result = $this->chatbot->postMessage($request->user(), $id, $request->validated('content'));

        return ApiResponse::success($result, 'Message sent', 201);
    }
}
