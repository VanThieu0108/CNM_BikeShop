<?php

namespace App\Http\Controllers\Api\Product;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\ProductImageRequest;
use App\Models\Product;
use App\Services\Product\ProductImageService;
use App\Support\ApiResponse;

class ProductImageController extends Controller
{
    public function __construct(private readonly ProductImageService $images) {}

    public function store(ProductImageRequest $request, Product $product)
    {
        return ApiResponse::success($this->images->upload($product->id, $request->file('images')), 'Đã thêm hình ảnh.', 201);
    }

    public function destroy(Product $product, int $imageId)
    {
        return ApiResponse::success($this->images->change($product->id, $imageId, 'delete'), 'Đã xóa hình ảnh.');
    }

    public function primary(Product $product, int $imageId)
    {
        return ApiResponse::success($this->images->change($product->id, $imageId, 'primary'), 'Đã chọn ảnh đại diện.');
    }

    public function reorder(ProductImageRequest $request, Product $product)
    {
        return ApiResponse::success($this->images->change($product->id, null, 'reorder', $request->validated('image_ids')), 'Đã sắp xếp hình ảnh.');
    }
}
