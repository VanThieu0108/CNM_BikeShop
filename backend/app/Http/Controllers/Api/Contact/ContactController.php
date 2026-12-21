<?php

namespace App\Http\Controllers\Api\Contact;

use App\Http\Controllers\Controller;
use App\Http\Requests\Contact\StoreContactMessageRequest;
use App\Services\Contact\ContactService;
use App\Support\ApiResponse;

class ContactController extends Controller
{
    public function __construct(private readonly ContactService $contactService) {}

    public function store(StoreContactMessageRequest $request)
    {
        $this->contactService->submit($request->validated());

        return ApiResponse::success(null, 'Your message has been received.', 201);
    }
}
