<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthService
{
    public function register(array $data): User
    {
        return User::create([
            'name' => $data['name'],
            'email' => mb_strtolower($data['email']),
            'password' => $data['password'],
            'role' => 'user',
            'is_active' => true,
        ]);
    }

    public function attempt(array $credentials): ?User
    {
        $user = User::query()->where('email', mb_strtolower($credentials['email']))->first();

        if (! $user || ! $user->is_active || ! $user->password || ! Hash::check($credentials['password'], $user->password)) {
            return null;
        }

        Auth::guard('web')->login($user);

        return $user;
    }
}
