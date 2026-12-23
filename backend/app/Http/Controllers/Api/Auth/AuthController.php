<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Services\Auth\AuthService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    public function register(RegisterRequest $request)
    {
        $user = $this->authService->register($request->validated());
        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return ApiResponse::success($user, 'Account created', 201);
    }

    public function login(LoginRequest $request)
    {
        $user = $this->authService->attempt($request->validated());

        if (! $user) {
            return response()->json(ApiResponse::error('The provided credentials are invalid.', 'INVALID_CREDENTIALS'), 401);
        }

        $request->session()->regenerate();

        return ApiResponse::success($user, 'Signed in');
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ApiResponse::success(null, 'Signed out');
    }

    public function me(Request $request)
    {
        return ApiResponse::success($request->user(), 'Current user');
    }

    public function updateMe(UpdateProfileRequest $request)
    {
        $user = $this->authService->updateProfile($request->user(), $request->validated());

        return ApiResponse::success($user, 'Cập nhật hồ sơ thành công.');
    }
}
