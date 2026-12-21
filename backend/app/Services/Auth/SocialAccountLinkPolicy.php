<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Guard for the social-login work owned by Minh. Provider profiles with no
 * verified email must enter a separate email-verification flow. A matching
 * local email is never silently linked by this policy.
 */
class SocialAccountLinkPolicy
{
    public function findOrReject(string $provider, string $providerId, ?string $email, bool $emailVerified): ?User
    {
        $socialAccount = \App\Models\SocialAccount::query()
            ->where('provider', $provider)
            ->where('provider_id', $providerId)
            ->with('user')
            ->first();

        if ($socialAccount) {
            if (! $socialAccount->user->is_active) {
                throw ValidationException::withMessages([
                    'email' => ['This account is disabled. Contact the store administrator.'],
                ]);
            }

            return $socialAccount->user;
        }

        if (! $email || ! $emailVerified) {
            throw ValidationException::withMessages([
                'email' => ['This provider did not supply a verified email. Complete email verification before creating an account.'],
            ]);
        }

        if (User::query()->where('email', Str::lower($email))->exists()) {
            throw ValidationException::withMessages([
                'email' => ['An account with this email already exists. Sign in first and use the explicit account-linking flow.'],
            ]);
        }

        return null;
    }
}
