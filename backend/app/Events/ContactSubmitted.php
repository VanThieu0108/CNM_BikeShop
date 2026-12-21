<?php

namespace App\Events;

use App\Models\ContactMessage;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ContactSubmitted
{
    use Dispatchable, SerializesModels;

    public function __construct(public readonly ContactMessage $contactMessage) {}
}
