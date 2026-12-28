<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordResetLink extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public User $user, public string $resetUrl) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Đặt lại mật khẩu Bike Shop');
    }

    public function content(): Content
    {
        return new Content(
            view: 'mail.password-reset',
            with: ['expiresAt' => now()->addMinutes((int) config('auth.passwords.users.expire', 60))],
        );
    }
}
