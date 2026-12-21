<?php

namespace App\Services\Contact;

use App\Events\ContactSubmitted;
use App\Models\ContactMessage;
use Illuminate\Support\Facades\DB;

class ContactService
{
    public function submit(array $data): ContactMessage
    {
        return DB::transaction(function () use ($data): ContactMessage {
            $contactMessage = ContactMessage::create($data + ['status' => 'new']);
            ContactSubmitted::dispatch($contactMessage);

            return $contactMessage;
        });
    }
}
