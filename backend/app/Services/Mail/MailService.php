<?php

namespace App\Services\Mail;

use App\Mail\ContactNotice;
use App\Mail\OrderPaidConfirmation;
use App\Mail\PasswordResetLink;
use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

class MailService
{
    public function sendOrderPaidConfirmation(Order $order): void
    {
        $order->loadMissing(['user', 'items', 'payments']);
        if ($order->user?->email) {
            Mail::to($order->user->email)->queue(new OrderPaidConfirmation($order));
        }
    }

    public function sendContactNotice(ContactMessage $contactMessage): void
    {
        $recipient = (string) config('mail.contact_to');
        if ($recipient !== '') {
            Mail::to($recipient)->queue(new ContactNotice($contactMessage));
        }
    }

    public function sendPasswordResetLink(User $user, string $resetUrl): void
    {
        Mail::to($user->email)->queue(new PasswordResetLink($user, $resetUrl));
    }
}
