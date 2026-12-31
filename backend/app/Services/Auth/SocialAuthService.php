<?php

namespace App\Services\Auth;

use App\Models\SocialAccount;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Contracts\User as SocialiteUser;
use Laravel\Socialite\Facades\Socialite;

class SocialAuthService
{
    public function __construct(private readonly SocialAccountLinkPolicy $linkPolicy) {}

    public function redirect(string $provider)
    {
        $driver = Socialite::driver($provider)->stateless();

        if ($provider === 'google') {
            $driver->with(['prompt' => 'select_account']);
        }

        if ($provider === 'facebook') {
            $driver->scopes(['email']);
        }

        return $driver->redirect();
    }

    /**
     * Handle OAuth callback and return ['status' => 'success'|'needs_email'|'error', ...].
     */
    public function handleCallback(string $provider, Request $request): array
    {
        $socialUser = Socialite::driver($provider)->stateless()->user();
        $providerId = (string) $socialUser->getId();
        $email = $socialUser->getEmail() ? Str::lower(trim($socialUser->getEmail())) : null;
        $emailVerified = $this->isEmailVerified($provider, $socialUser);

        $currentUser = Auth::guard('web')->user();
        if ($currentUser instanceof User) {
            $this->linkToAuthenticatedUser($currentUser, $provider, $providerId, $email);

            return ['status' => 'success', 'user' => $currentUser];
        }

        try {
            $user = $this->linkPolicy->findOrReject($provider, $providerId, $email, $emailVerified);
        } catch (ValidationException $exception) {
            if (! $email || ! $emailVerified) {
                $request->session()->put('pending_social_auth', [
                    'provider' => $provider,
                    'provider_id' => $providerId,
                    'name' => $socialUser->getName() ?: $socialUser->getNickname() ?: 'Bike Shop User',
                    'avatar_url' => $socialUser->getAvatar(),
                ]);

                return [
                    'status' => 'needs_email',
                    'provider' => $provider,
                ];
            }

            return [
                'status' => 'error',
                'message' => collect($exception->errors())->flatten()->first() ?? 'Không thể đăng nhập bằng mạng xã hội.',
            ];
        }

        if (! $user) {
            $user = DB::transaction(function () use ($provider, $providerId, $email, $socialUser): User {
                $created = User::create([
                    'name' => $socialUser->getName() ?: $socialUser->getNickname() ?: 'Bike Shop User',
                    'email' => $email,
                    'email_verified_at' => now(),
                    'password' => null,
                    'role' => 'user',
                    'avatar_url' => $socialUser->getAvatar(),
                    'is_active' => true,
                ]);

                SocialAccount::create([
                    'user_id' => $created->id,
                    'provider' => $provider,
                    'provider_id' => $providerId,
                    'provider_email' => $email,
                ]);

                return $created;
            });
        }

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return ['status' => 'success', 'user' => $user];
    }

    /**
     * Complete registration for a provider profile (e.g. Facebook) that did not supply a verified email.
     */
    public function completeEmail(array $data, Request $request): User
    {
        $pending = $request->session()->get('pending_social_auth');

        if (! is_array($pending) || empty($pending['provider']) || empty($pending['provider_id'])) {
            throw ValidationException::withMessages([
                'email' => ['Phiên đăng nhập mạng xã hội đã hết hạn. Vui lòng thử lại.'],
            ]);
        }

        $email = Str::lower(trim($data['email']));

        $user = DB::transaction(function () use ($pending, $data, $email): User {
            $created = User::create([
                'name' => $data['name'] ?? $pending['name'] ?? 'Bike Shop User',
                'email' => $email,
                'email_verified_at' => null,
                'password' => null,
                'role' => 'user',
                'avatar_url' => $pending['avatar_url'] ?? null,
                'is_active' => true,
            ]);

            SocialAccount::create([
                'user_id' => $created->id,
                'provider' => $pending['provider'],
                'provider_id' => $pending['provider_id'],
                'provider_email' => $email,
            ]);

            return $created;
        });

        $request->session()->forget('pending_social_auth');
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return $user;
    }

    private function linkToAuthenticatedUser(User $user, string $provider, string $providerId, ?string $email): void
    {
        $existing = SocialAccount::query()
            ->where('provider', $provider)
            ->where('provider_id', $providerId)
            ->first();

        if ($existing && $existing->user_id !== $user->id) {
            throw ValidationException::withMessages([
                'provider' => ['Tài khoản mạng xã hội này đã được liên kết với người dùng khác.'],
            ]);
        }

        if (! $existing) {
            SocialAccount::create([
                'user_id' => $user->id,
                'provider' => $provider,
                'provider_id' => $providerId,
                'provider_email' => $email,
            ]);
        }
    }

    private function isEmailVerified(string $provider, SocialiteUser $socialUser): bool
    {
        if ($provider === 'google') {
            $raw = property_exists($socialUser, 'user') && is_array($socialUser->user) ? $socialUser->user : [];

            return (bool) ($raw['email_verified'] ?? $raw['verified_email'] ?? false);
        }

        if ($provider === 'facebook') {
            return (bool) $socialUser->getEmail();
        }

        return false;
    }
}
