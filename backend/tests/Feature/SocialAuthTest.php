<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class SocialAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_google_callback_creates_user_and_social_account_and_redirects_to_frontend(): void
    {
        $socialUser = new SocialiteUser();
        $socialUser->map([
            'id' => 'google-123',
            'name' => 'Google Rider',
            'email' => 'google.rider@example.com',
            'avatar' => 'https://example.com/avatar.png',
        ]);
        $socialUser->user = ['email_verified' => true];

        $provider = Mockery::mock();
        $provider->shouldReceive('user')->once()->andReturn($socialUser);
        Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

        $response = $this->get('/api/v1/auth/google/callback');

        $response->assertRedirect('http://localhost:5173/oauth/callback?status=success&provider=google');
        $this->assertDatabaseHas('users', [
            'email' => 'google.rider@example.com',
            'role' => 'user',
        ]);
        $this->assertDatabaseHas('social_accounts', [
            'provider' => 'google',
            'provider_id' => 'google-123',
            'provider_email' => 'google.rider@example.com',
        ]);
    }

    public function test_google_callback_rejects_silent_same_email_linking(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $socialUser = new SocialiteUser();
        $socialUser->map([
            'id' => 'google-999',
            'name' => 'Existing Rider',
            'email' => 'existing@example.com',
        ]);
        $socialUser->user = ['email_verified' => true];

        $provider = Mockery::mock();
        $provider->shouldReceive('user')->once()->andReturn($socialUser);
        Socialite::shouldReceive('driver')->with('google')->once()->andReturn($provider);

        $response = $this->get('/api/v1/auth/google/callback');

        $response->assertRedirect();
        $this->assertStringContainsString('status=error', (string) $response->headers->get('Location'));
        $this->assertDatabaseMissing('social_accounts', [
            'provider' => 'google',
            'provider_id' => 'google-999',
        ]);
    }

    public function test_facebook_callback_without_email_requires_explicit_email_completion(): void
    {
        $socialUser = new SocialiteUser();
        $socialUser->map([
            'id' => 'fb-no-email-1',
            'name' => 'Facebook Rider',
            'email' => null,
        ]);

        $provider = Mockery::mock();
        $provider->shouldReceive('user')->once()->andReturn($socialUser);
        Socialite::shouldReceive('driver')->with('facebook')->once()->andReturn($provider);

        $callbackResponse = $this->get('/api/v1/auth/facebook/callback');
        $callbackResponse->assertRedirect('http://localhost:5173/oauth/callback?status=needs_email&provider=facebook');

        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/social/complete-email', [
                'email' => 'fb.rider@example.com',
                'name' => 'Facebook Rider',
            ])
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.email', 'fb.rider@example.com');

        $this->assertDatabaseHas('social_accounts', [
            'provider' => 'facebook',
            'provider_id' => 'fb-no-email-1',
            'provider_email' => 'fb.rider@example.com',
        ]);
    }
}
