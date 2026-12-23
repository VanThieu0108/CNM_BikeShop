<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

class AdminUserService
{
    public function paginate(array $filters): LengthAwarePaginator
    {
        $query = User::query()->orderByDesc('id');

        if (! empty($filters['search'])) {
            $search = trim((string) $filters['search']);
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['role']) && in_array($filters['role'], ['user', 'admin'], true)) {
            $query->where('role', $filters['role']);
        }

        if (isset($filters['is_active']) && $filters['is_active'] !== '') {
            $isActive = filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

        $perPage = min(max((int) ($filters['per_page'] ?? 15), 1), 50);

        return $query->paginate($perPage);
    }

    public function findOrFail(int $id): User
    {
        return User::query()
            ->with(['socialAccounts:id,user_id,provider,provider_email'])
            ->withCount(['orders', 'reviews'])
            ->findOrFail($id);
    }

    public function updateUser(User $actor, User $target, array $data): User
    {
        if ($actor->id === $target->id && array_key_exists('role', $data) && $data['role'] !== 'admin') {
            throw ValidationException::withMessages([
                'role' => ['Bạn không thể tự hạ quyền quản trị của chính mình.'],
            ]);
        }

        $updates = [];
        if (array_key_exists('name', $data)) {
            $updates['name'] = trim((string) $data['name']);
        }
        if (array_key_exists('phone', $data)) {
            $updates['phone'] = $data['phone'] !== null && trim((string) $data['phone']) !== ''
                ? trim((string) $data['phone'])
                : null;
        }
        if (array_key_exists('role', $data)) {
            $updates['role'] = $data['role'];
        }

        if ($updates !== []) {
            $target->forceFill($updates)->save();
        }

        return $target->fresh(['socialAccounts:id,user_id,provider,provider_email']);
    }

    public function updateStatus(User $actor, User $target, bool $isActive): User
    {
        if ($actor->id === $target->id && ! $isActive) {
            throw ValidationException::withMessages([
                'is_active' => ['Bạn không thể tự khóa tài khoản của chính mình.'],
            ]);
        }

        $target->forceFill(['is_active' => $isActive])->save();

        if (! $isActive) {
            $target->tokens()->delete();
        }

        return $target->fresh(['socialAccounts:id,user_id,provider,provider_email']);
    }
}
