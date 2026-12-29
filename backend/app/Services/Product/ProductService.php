<?php

namespace App\Services\Product;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Support\ApiResponse;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ProductService
{
    public function __construct(private readonly ProductImageService $images) {}

    private function query()
    {
        return Product::with(['category:id,name,slug', 'brand:id,name,slug', 'images']);
    }

    public function detail(int $id): Product
    {
        return $this->query()->findOrFail($id);
    }

    public function publicDetail(string $slug): Product
    {
        return $this->query()->where('status', 'active')->where('slug', $slug)->firstOrFail();
    }

    public function listing(array $filters, bool $public = false): array
    {
        $query = $this->query();
        CatalogQuery::search($query, $filters['search'] ?? '', ['name', 'sku']);
        if ($public) {
            $query->where('status', 'active');
        } elseif (($filters['status'] ?? 'all') !== 'all') {
            $query->where('status', $filters['status']);
        }
        foreach (['category_id', 'brand_id'] as $field) {
            if (! empty($filters[$field])) {
                $query->where($field, $filters[$field]);
            }
        }
        foreach (['price_min' => '>=', 'price_max' => '<='] as $field => $operator) {
            if (isset($filters[$field])) {
                $query->where('price_vnd', $operator, $filters[$field]);
            }
        }
        if (isset($filters['is_featured'])) {
            $query->where('is_featured', (bool) $filters['is_featured']);
        }
        match ($filters['stock'] ?? 'all') {
            'in_stock' => $query->where('stock_quantity', '>', 0),
            'out_of_stock' => $query->where('stock_quantity', 0),
            default => null,
        };
        $statistics = ['total' => 0, 'active' => 0, 'draft' => 0, 'inactive' => 0];
        if (! $public) {
            foreach (Product::selectRaw('status, COUNT(*) AS aggregate')->groupBy('status')->get() as $row) {
                $statistics[$row->status] = (int) $row->aggregate;
                $statistics['total'] += (int) $row->aggregate;
            }
        }

        return ['paginator' => CatalogQuery::paginate($query, $filters), 'statistics' => $statistics];
    }

    public function save(?int $id, array $data, array $files = []): Product
    {
        $createdPaths = [];
        $removedUrls = [];
        try {
            // Không tự thử lại transaction có ghi file: rollback phải dọn đúng file của lần ghi.
            $product = DB::transaction(function () use ($id, $data, $files, &$createdPaths, &$removedUrls): Product {
                foreach (['category_id' => Category::class, 'brand_id' => Brand::class] as $field => $model) {
                    if (! empty($data[$field]) && ! $model::whereKey($data[$field])->lockForUpdate()->first()) {
                        throw ValidationException::withMessages([$field => 'Lựa chọn không còn tồn tại.']);
                    }
                }
                $product = $id ? Product::lockForUpdate()->findOrFail($id) : new Product;
                if ($id && array_key_exists('stock_quantity', $data) && $product->stock_quantity !== (int) $data['stock_original']) {
                    throw new HttpResponseException(response()->json(ApiResponse::error(
                        'Tồn kho đã thay đổi. Vui lòng kiểm tra số lượng mới trước khi lưu.', 'STOCK_CONFLICT',
                        ['stock_quantity' => ['Tồn kho hiện tại: '.$product->stock_quantity.'. Vui lòng xác nhận lại.']],
                        ['current_stock' => $product->stock_quantity],
                    ), 409));
                }
                $product->fill(Arr::only($data, $product->getFillable()))->save();
                $this->images->sync($product, $data, $files, $createdPaths, $removedUrls);

                return $this->detail($product->id);
            });
        } catch (\Throwable $exception) {
            $this->images->removePaths($createdPaths);
            if ($exception instanceof UniqueConstraintViolationException) {
                $field = Product::where('sku', $data['sku'] ?? '')->when($id, fn ($q) => $q->where('id', '!=', $id))->exists() ? 'sku' : 'slug';
                throw ValidationException::withMessages([$field => 'Giá trị này đã được sử dụng.']);
            }
            throw $exception;
        }
        $this->images->removeUnused($removedUrls);

        return $product;
    }

    public function setFlag(int $id, array $data): Product
    {
        return DB::transaction(function () use ($id, $data): Product {
            Product::lockForUpdate()->findOrFail($id)->update(Arr::only($data, ['status', 'is_featured']));

            return $this->detail($id);
        }, 3);
    }

    public function delete(int $id): void
    {
        $urls = DB::transaction(function () use ($id): array {
            $product = Product::lockForUpdate()->findOrFail($id);
            if ($product->orderItems()->exists() || $product->cartItems()->exists() || $product->reviews()->exists()) {
                throw ValidationException::withMessages(['product' => 'Sản phẩm có liên kết đơn hàng, giỏ hàng hoặc đánh giá. Hãy chuyển sang ngừng bán.']);
            }
            $urls = $product->images()->pluck('image_url')->all();
            $product->delete();

            return $urls;
        }, 3);
        $this->images->removeUnused($urls);
    }
}
