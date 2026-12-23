<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Services\Auth\PasswordService;
use App\Support\ApiResponse;

class PasswordController extends Controller
{
    public function __construct(private readonly PasswordService $passwordService) {}

    public function forgotPassword(ForgotPasswordRequest $request)
    {
        $this->passwordService->sendResetLink($request->validated('email'));

        return ApiResponse::success(
            null,
            'Nếu email tồn tại trong hệ thống, chúng tôi đã gửi liên kết đặt lại mật khẩu.',
        );
    }

    public function resetPassword(ResetPasswordRequest $request)
    {
        $this->passwordService->resetPassword($request->validated());

        return ApiResponse::success(null, 'Đặt lại mật khẩu thành công.');
    }

    public function changePassword(ChangePasswordRequest $request)
    {
        $this->passwordService->changePassword($request->user(), $request->validated());

        return ApiResponse::success(null, 'Đổi mật khẩu thành công.');
    }
}
