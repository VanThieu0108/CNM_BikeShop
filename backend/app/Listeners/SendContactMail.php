<?php

namespace App\Listeners;

use App\Events\ContactSubmitted;
use App\Services\Mail\MailService;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendContactMail implements ShouldQueue
{
    public bool $afterCommit = true;

    public function handle(ContactSubmitted $event, MailService $mailService): void
    {
        $mailService->sendContactNotice($event->contactMessage);
    }
}
