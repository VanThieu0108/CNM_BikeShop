<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_user_cannot_view_or_update_profile(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();

        $this->withoutMiddleware(ValidateCsrfToken::class)
            ->patchJson('/api/v1/auth/me', ['name' => 'Hacker'])
            ->assertUnauthorized();
    }

    public function test_authenticated_user_can_view_and_update_profile_without_changing_role_or_status(): void
    {
        $user = User::factory()->create([
            'name' => 'Old Name',
            'role' => 'user',
            'is_active' => true,
        ]);

        $this->actingAs($user)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.email', $user->email);

        $this->actingAs($user)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->patchJson('/api/v1/auth/me', [
                'name' => 'Trần Văn Minh',
                'phone' => '0901234567',
                'avatar_url' => 'https://example.com/avatar.jpg',
                'role' => 'admin',
                'is_active' => false,
            ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Trần Văn Minh')
            ->assertJsonPath('data.phone', '0901234567')
            ->assertJsonPath('data.avatar_url', 'https://example.com/avatar.jpg')
            ->assertJsonPath('data.role', 'user')
            ->assertJsonPath('data.is_active', true);

        $fresh = $user->fresh();
        $this->assertSame('Trần Văn Minh', $fresh->name);
        $this->assertSame('user', $fresh->role);
        $this->assertTrue($fresh->is_active);
    }

    public function test_profile_update_validates_phone_and_avatar_url(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->patchJson('/api/v1/auth/me', [
                'name' => 'A',
                'phone' => 'abc',
                'avatar_url' => 'not-a-url',
            ])
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_ERROR')
            ->assertJsonStructure(['errors' => ['name', 'phone', 'avatar_url']]);
    }
}
