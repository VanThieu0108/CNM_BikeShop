<?php

namespace App\Http\Controllers\Api\Chatbot;

use App\Http\Controllers\Controller;
use App\Support\ApiResponse;

class ChatbotPlaceholderController extends Controller
{
    public function handle() { return ApiResponse::notImplemented('Nguyễn Đình Văn'); }
}
