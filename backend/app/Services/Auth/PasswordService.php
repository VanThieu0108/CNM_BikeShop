<?php

namespace App\Services\Auth;

use App\Models\User;
use App\Services\Mail\MailService;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PasswordService
{
    public function __construct(private readonly MailService $mailService) {}

    /**
     * Generate a password reset token and queue the reset email if the account is active.
     */
    public function sendResetLink(string $email): void
    {
        $user = User::query()
            ->where('email', mb_strtolower(trim($email)))
            ->first();

        if (! $user || ! $user->is_active) {
            return;
        }

        $token = Password::broker()->createToken($user);
        $frontendUrl = rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/');
        $resetUrl = $frontendUrl.'/reset-password?token='.urlencode($token).'&email='.urlencode($user->email);
        $expireMinutes = (int) config('auth.passwords.users.expire', 60);

        $this->mailService->sendPasswordResetLink($user, $resetUrl, $expireMinutes);
    }

    /**
     * Reset the user's password using a valid, unexpired token.
     */
    public function resetPassword(array $data): void
    {
        $payload = [
            'email' => mb_strtolower(trim($data['email'])),
            'token' => $data['token'],
            'password' => $data['password'],
            'password_confirmation' => $data['password_confirmation'] ?? $data['password'],
        ];

        $user = User::query()->where('email', $payload['email'])->first();

        if (! $user || ! $user->is_active) {
            throw ValidationException::withMessages([
                'token' => ['Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.'],
            ]);
        }

        $status = Password::broker()->reset($payload, function (User $resetUser, string $password): void {
            $resetUser->forceFill([
                'password' => $password,
                'remember_token' => Str::random(60),
            ])->save();

            $resetUser->tokens()->delete();
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'token' => ['Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.'],
            ]);
        }
    }

    /**
     * Change the authenticated user's password after verifying the current password if one exists.
     */
    public function changePassword(User $user, array $data): void
    {
        if ($user->password !== null && ! Hash::check((string) ($data['current_password'] ?? ''), $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Mật khẩu hiện tại không chính xác.'],
            ]);
        }

        $user->forceFill([
            'password' => $data['password'],
        ])->save();
    }
}
