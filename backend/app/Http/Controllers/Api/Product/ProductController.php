<?php

namespace App\Http\Controllers\Api\Product;

use App\Http\Controllers\Controller;
use App\Http\Requests\Product\CatalogStatusRequest;
use App\Http\Requests\Product\ListProductRequest;
use App\Http\Requests\Product\PublicListProductRequest;
use App\Http\Requests\Product\SaveProductRequest;
use App\Models\Product;
use App\Services\Product\CatalogQuery;
use App\Services\Product\ProductService;
use App\Services\Product\PublicProductService;
use App\Support\ApiResponse;

class ProductController extends Controller
{
    public function __construct(
        private readonly ProductService $products,
        private readonly PublicProductService $publicProducts,
    ) {}

    public function configuration()
    {
        return ApiResponse::success([
            'max_images' => config('product.max_images'),
            'max_image_size_kb' => config('product.max_image_size_kb'),
        ]);
    }

    public function index(ListProductRequest $request)
    {
        return CatalogQuery::response($this->products->listing($request->validated()));
    }

    public function publicIndex(PublicListProductRequest $request)
    {
        $response = ApiResponse::success($this->publicProducts->listing($request->validated()));
        $body = $response->getData(true);
        $body['meta']['integrations'] = $this->publicProducts->integrations();

        return $response->setData($body);
    }

    public function publicShow(string $slug)
    {
        $response = ApiResponse::success($this->publicProducts->detail($slug));
        $body = $response->getData(true);
        $body['meta']['integrations'] = $this->publicProducts->integrations();

        return $response->setData($body);
    }

    public function show(Product $product)
    {
        return ApiResponse::success($this->products->detail($product->id));
    }

    public function store(SaveProductRequest $request)
    {
        return ApiResponse::success($this->products->save(null, $request->validated(), $request->file('images', [])), 'Đã thêm sản phẩm.', 201);
    }

    public function update(SaveProductRequest $request, Product $product)
    {
        return ApiResponse::success($this->products->save($product->id, $request->validated(), $request->file('images', [])), 'Đã lưu sản phẩm.');
    }

    public function updateStatus(CatalogStatusRequest $request, Product $product)
    {
        return ApiResponse::success($this->products->setFlag($product->id, $request->validated()), 'Đã cập nhật trạng thái.');
    }

    public function updateFeatured(CatalogStatusRequest $request, Product $product)
    {
        return ApiResponse::success($this->products->setFlag($product->id, $request->validated()), 'Đã cập nhật sản phẩm nổi bật.');
    }

    public function destroy(Product $product)
    {
        $this->products->delete($product->id);

        return ApiResponse::success(null, 'Đã xóa sản phẩm.');
    }
}
