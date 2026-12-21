<?php

namespace App\Services\Mail;

use App\Mail\ContactNotice;
use App\Mail\OrderPaidConfirmation;
use App\Models\ContactMessage;
use App\Models\Order;
use Illuminate\Support\Facades\Mail;

class MailService
{
    public function sendOrderPaidConfirmation(Order $order): void
    {
        $order->loadMissing('user');
        Mail::to($order->user->email)->send(new OrderPaidConfirmation($order));
    }

    public function sendContactNotice(ContactMessage $contactMessage): void
    {
        Mail::to(config('mail.contact_to'))->send(new ContactNotice($contactMessage));
    }
}
