<?php

namespace App\Services\Mail;

use App\Mail\ContactNotice;
use App\Mail\OrderPaidConfirmation;
use App\Mail\ResetPasswordMail;
use App\Models\ContactMessage;
use App\Models\Order;
use App\Models\User;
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

    public function sendPasswordResetLink(User $user, string $resetUrl, int $expireMinutes = 60): void
    {
        Mail::to($user->email)->queue(new ResetPasswordMail($user, $resetUrl, $expireMinutes));
    }
}
