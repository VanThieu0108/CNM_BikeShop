<?php

namespace App\Services\Product;

use App\Models\Brand;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BrandService
{
    public function publicList()
    {
        return Brand::where('is_active', true)->withCount('products')
            ->withCount(['products as active_products_count' => fn ($query) => $query->where('status', 'active')])
            ->orderBy('name')->get();
    }

    public function options()
    {
        return Brand::orderBy('name')->orderBy('id')->get(['id', 'name', 'slug', 'is_active']);
    }

    public function listing(array $filters): array
    {
        $query = Brand::query()->withCount('products');
        CatalogQuery::search($query, $filters['search'] ?? '', ['name', 'slug']);
        if (($filters['status'] ?? 'all') !== 'all') {
            $query->where('is_active', $filters['status'] === 'active');
        }
        $total = Brand::count();
        $active = Brand::where('is_active', true)->count();

        return ['paginator' => CatalogQuery::paginate($query, $filters), 'statistics' => ['total' => $total, 'active' => $active, 'inactive' => $total - $active]];
    }

    public function detail(int $id): Brand
    {
        return Brand::withCount('products')->findOrFail($id);
    }

    public function save(?int $id, array $data): Brand
    {
        try {
            return DB::transaction(function () use ($id, $data): Brand {
                $brand = $id ? Brand::lockForUpdate()->findOrFail($id) : new Brand;
                $brand->fill($data)->save();

                return $this->detail($brand->id);
            }, 3);
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['slug' => 'Đường dẫn này đã được sử dụng.']);
        }
    }

    public function delete(int $id): void
    {
        DB::transaction(function () use ($id): void {
            $brand = Brand::lockForUpdate()->findOrFail($id);
            if ($brand->products()->exists()) {
                throw ValidationException::withMessages(['brand' => 'Không thể xóa thương hiệu đang có sản phẩm. Có thể chuyển sang ngừng hoạt động.']);
            }
            $brand->delete();
        }, 3);
    }
}
