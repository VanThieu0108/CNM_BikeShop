<?php

namespace App\Listeners;

use App\Events\ContactSubmitted;
use App\Services\Mail\MailService;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendContactMail implements ShouldQueue
{
    public bool $afterCommit = true;

    public int $tries = 3;

    public array $backoff = [10, 60, 180];

    public function handle(ContactSubmitted $event, MailService $mailService): void
    {
        $mailService->sendContactNotice($event->contactMessage);
    }
}
