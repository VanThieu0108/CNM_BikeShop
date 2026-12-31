<?php

namespace Tests\Feature;

use App\Mail\ResetPasswordMail;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_forgot_password_queues_reset_mail_for_active_user(): void
    {
        Mail::fake();
        $user = User::factory()->create(['email' => 'rider@example.com', 'is_active' => true]);

        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/forgot-password', ['email' => 'RIDER@example.com'])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('password_reset_tokens', ['email' => 'rider@example.com']);
        Mail::assertQueued(ResetPasswordMail::class, fn (ResetPasswordMail $mail) => $mail->hasTo($user->email));
    }

    public function test_forgot_password_does_not_leak_unknown_or_inactive_accounts(): void
    {
        Mail::fake();
        User::factory()->create(['email' => 'inactive@example.com', 'is_active' => false]);

        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/forgot-password', ['email' => 'unknown@example.com'])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/forgot-password', ['email' => 'inactive@example.com'])
            ->assertOk()
            ->assertJsonPath('success', true);

        Mail::assertNothingQueued();
    }

    public function test_reset_password_updates_password_with_valid_token(): void
    {
        $user = User::factory()->create(['email' => 'rider@example.com']);
        $token = Password::broker()->createToken($user);

        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/reset-password', [
                'token' => $token,
                'email' => 'rider@example.com',
                'password' => 'new-safe-password-123',
                'password_confirmation' => 'new-safe-password-123',
            ])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertTrue(Hash::check('new-safe-password-123', $user->fresh()->password));
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'rider@example.com']);
    }

    public function test_reset_password_rejects_invalid_token(): void
    {
        User::factory()->create(['email' => 'rider@example.com']);

        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/reset-password', [
                'token' => 'invalid-token',
                'email' => 'rider@example.com',
                'password' => 'new-safe-password-123',
                'password_confirmation' => 'new-safe-password-123',
            ])
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_ERROR');
    }

    public function test_change_password_requires_authentication_and_valid_current_password(): void
    {
        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/change-password', [
                'current_password' => 'old-password',
                'password' => 'new-password-123',
                'password_confirmation' => 'new-password-123',
            ])
            ->assertUnauthorized();

        $user = User::factory()->create(['password' => 'old-password-123']);

        $this->actingAs($user)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/change-password', [
                'current_password' => 'wrong-password',
                'password' => 'new-password-123',
                'password_confirmation' => 'new-password-123',
            ])
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_ERROR');

        $this->actingAs($user)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->postJson('/api/v1/auth/change-password', [
                'current_password' => 'old-password-123',
                'password' => 'new-password-123',
                'password_confirmation' => 'new-password-123',
            ])
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertTrue(Hash::check('new-password-123', $user->fresh()->password));
    }
}
