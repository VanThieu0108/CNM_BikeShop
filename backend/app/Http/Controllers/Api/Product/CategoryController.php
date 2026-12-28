<?php

namespace App\Http\Controllers\Api\Product;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\ListCategoryRequest;
use App\Http\Requests\Product\SaveCategoryRequest;
use App\Http\Requests\Product\UpdateCategoryStatusRequest;
use App\Models\Category;
use App\Services\Product\CategoryService;
use App\Support\ApiResponse;

class CategoryController extends Controller
{
    public function __construct(private readonly CategoryService $categories) {}

    public function publicIndex()
    {
        return ApiResponse::success($this->categories->publicList(), 'Danh sách danh mục hoạt động.');
    }

    public function index(ListCategoryRequest $request)
    {
        $result = $this->categories->listing($request->validated());
        $response = ApiResponse::success($result['paginator'], 'Danh sách danh mục.');
        $body = $response->getData(true);
        $body['meta']['statistics'] = $result['statistics'];

        return $response->setData($body);
    }

    public function options()
    {
        return ApiResponse::success($this->categories->options(), 'Lựa chọn danh mục cha.');
    }

    public function show(Category $category)
    {
        return ApiResponse::success($this->categories->detail($category->id), 'Chi tiết danh mục.');
    }

    public function store(SaveCategoryRequest $request)
    {
        return ApiResponse::success($this->categories->save(null, $request->validated()), 'Đã thêm danh mục.', 201);
    }

    public function update(SaveCategoryRequest $request, Category $category)
    {
        return ApiResponse::success($this->categories->save($category->id, $request->validated()), 'Đã lưu thay đổi.');
    }

    public function updateStatus(UpdateCategoryStatusRequest $request, Category $category)
    {
        return ApiResponse::success(
            $this->categories->updateStatus($category->id, $request->boolean('is_active')),
            'Đã cập nhật trạng thái danh mục.',
        );
    }

    public function destroy(Category $category)
    {
        $this->categories->delete($category->id);

        return ApiResponse::success(null, 'Đã xóa danh mục.');
    }
}
