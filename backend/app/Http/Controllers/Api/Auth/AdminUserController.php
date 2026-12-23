<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\UpdateAdminUserRequest;
use App\Http\Requests\Auth\UpdateAdminUserStatusRequest;
use App\Services\Auth\AdminUserService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class AdminUserController extends Controller
{
    public function __construct(private readonly AdminUserService $adminUserService) {}

    public function index(Request $request)
    {
        $users = $this->adminUserService->paginate($request->query());

        return ApiResponse::success($users, 'Users list');
    }

    public function show(int $id)
    {
        $user = $this->adminUserService->findOrFail($id);

        return ApiResponse::success($user, 'User detail');
    }

    public function update(UpdateAdminUserRequest $request, int $id)
    {
        $target = $this->adminUserService->findOrFail($id);
        $updated = $this->adminUserService->updateUser($request->user(), $target, $request->validated());

        return ApiResponse::success($updated, 'Cập nhật người dùng thành công.');
    }

    public function updateStatus(UpdateAdminUserStatusRequest $request, int $id)
    {
        $target = $this->adminUserService->findOrFail($id);
        $updated = $this->adminUserService->updateStatus(
            $request->user(),
            $target,
            (bool) $request->validated('is_active'),
        );

        return ApiResponse::success($updated, 'Cập nhật trạng thái tài khoản thành công.');
    }
}
