<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminUserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_access_admin_users_endpoints(): void
    {
        $this->getJson('/api/v1/admin/users')->assertUnauthorized();

        $user = User::factory()->create(['role' => 'user']);
        $this->actingAs($user)
            ->getJson('/api/v1/admin/users')
            ->assertForbidden()
            ->assertJsonPath('code', 'FORBIDDEN');
    }

    public function test_admin_can_list_filter_view_and_update_users(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'name' => 'Store Admin']);
        $target = User::factory()->create([
            'name' => 'Nguyen Rider',
            'email' => 'rider.nguyen@example.com',
            'role' => 'user',
            'is_active' => true,
        ]);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/users?search=Nguyen&role=user&is_active=1')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $target->id);

        $this->actingAs($admin)
            ->getJson("/api/v1/admin/users/{$target->id}")
            ->assertOk()
            ->assertJsonPath('data.email', 'rider.nguyen@example.com');

        $this->actingAs($admin)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->patchJson("/api/v1/admin/users/{$target->id}", [
                'name' => 'Nguyen Updated',
                'role' => 'admin',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Nguyen Updated')
            ->assertJsonPath('data.role', 'admin');

        $this->actingAs($admin)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->patchJson("/api/v1/admin/users/{$target->id}/status", [
                'is_active' => false,
            ])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);
    }

    public function test_admin_cannot_lock_or_demote_self(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

        $this->actingAs($admin)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->patchJson("/api/v1/admin/users/{$admin->id}/status", ['is_active' => false])
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_ERROR');

        $this->actingAs($admin)
            ->withoutMiddleware(ValidateCsrfToken::class)
            ->patchJson("/api/v1/admin/users/{$admin->id}", ['role' => 'user'])
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_ERROR');
    }
}
