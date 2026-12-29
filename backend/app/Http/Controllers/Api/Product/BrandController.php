<?php

namespace App\Http\Controllers\Api\Product;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\CatalogStatusRequest;
use App\Http\Requests\Product\ListBrandRequest;
use App\Http\Requests\Product\SaveBrandRequest;
use App\Models\Brand;
use App\Services\Product\BrandService;
use App\Services\Product\CatalogQuery;
use App\Support\ApiResponse;

class BrandController extends Controller
{
    public function __construct(private readonly BrandService $brands) {}

    public function publicIndex()
    {
        return ApiResponse::success($this->brands->publicList());
    }

    public function options()
    {
        return ApiResponse::success($this->brands->options());
    }

    public function index(ListBrandRequest $request)
    {
        return CatalogQuery::response($this->brands->listing($request->validated()));
    }

    public function show(Brand $brand)
    {
        return ApiResponse::success($this->brands->detail($brand->id));
    }

    public function store(SaveBrandRequest $request)
    {
        return ApiResponse::success($this->brands->save(null, $request->validated()), 'Đã thêm thương hiệu.', 201);
    }

    public function update(SaveBrandRequest $request, Brand $brand)
    {
        return ApiResponse::success($this->brands->save($brand->id, $request->validated()), 'Đã lưu thương hiệu.');
    }

    public function updateStatus(CatalogStatusRequest $request, Brand $brand)
    {
        return ApiResponse::success($this->brands->save($brand->id, $request->validated()), 'Đã cập nhật trạng thái.');
    }

    public function destroy(Brand $brand)
    {
        $this->brands->delete($brand->id);

        return ApiResponse::success(null, 'Đã xóa thương hiệu.');
    }
}
