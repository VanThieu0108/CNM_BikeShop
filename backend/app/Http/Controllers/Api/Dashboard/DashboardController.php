<?php

namespace App\Http\Controllers\Api\Dashboard;

use App\Http\Controllers\Controller;
use App\Http\Requests\Dashboard\DashboardPeriodRequest;
use App\Services\Dashboard\DashboardService;
use App\Support\ApiResponse;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboardService) {}

    public function summary(DashboardPeriodRequest $request)
    {
        return ApiResponse::success($this->dashboardService->summary($request->days()));
    }

    public function sales(DashboardPeriodRequest $request)
    {
        return ApiResponse::success($this->dashboardService->dailySales($request->days()));
    }

    public function products(DashboardPeriodRequest $request)
    {
        return ApiResponse::success($this->dashboardService->topProducts($request->days()));
    }
}
