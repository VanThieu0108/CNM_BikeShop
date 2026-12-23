<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\CompleteSocialEmailRequest;
use App\Services\Auth\SocialAuthService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Throwable;

class SocialAuthController extends Controller
{
    public function __construct(private readonly SocialAuthService $socialAuthService) {}

    public function redirect(string $provider)
    {
        return $this->socialAuthService->redirect($provider);
    }

    public function callback(string $provider, Request $request)
    {
        $frontendUrl = rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/');

        if ($request->filled('error')) {
            $reason = $request->string('error_description')->toString() ?: 'Đăng nhập mạng xã hội đã bị hủy.';

            return redirect()->away($frontendUrl.'/oauth/callback?status=error&message='.urlencode($reason));
        }

        try {
            $result = $this->socialAuthService->handleCallback($provider, $request);
        } catch (Throwable) {
            return redirect()->away(
                $frontendUrl.'/oauth/callback?status=error&message='.urlencode('Xác thực mạng xã hội thất bại. Vui lòng thử lại.'),
            );
        }

        if ($result['status'] === 'needs_email') {
            return redirect()->away(
                $frontendUrl.'/oauth/callback?status=needs_email&provider='.urlencode($provider),
            );
        }

        if ($result['status'] === 'error') {
            return redirect()->away(
                $frontendUrl.'/oauth/callback?status=error&message='.urlencode($result['message']),
            );
        }

        return redirect()->away($frontendUrl.'/oauth/callback?status=success&provider='.urlencode($provider));
    }

    public function completeEmail(CompleteSocialEmailRequest $request)
    {
        $user = $this->socialAuthService->completeEmail($request->validated(), $request);

        return ApiResponse::success($user, 'Signed in with social account', 201);
    }
}
