<?php

namespace App\Listeners;

use App\Events\OrderPaid;
use App\Services\Mail\MailService;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendOrderPaidMail implements ShouldQueue
{
    public bool $afterCommit = true;

    public int $tries = 3;

    public array $backoff = [10, 60, 180];

    public function handle(OrderPaid $event, MailService $mailService): void
    {
        $event->order->loadMissing(['user', 'items']);
        $mailService->sendOrderPaidConfirmation($event->order);
    }
}
