<?php

namespace App\Services\Product;

use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class PublicProductService
{
    private function query(): Builder
    {
        // Điều kiện active nằm ở server, không nhận status từ query của khách.
        return Product::query()->where('status', 'active')->with([
            'category' => fn ($query) => $query->where('is_active', true)->select('id', 'name', 'slug'),
            'brand' => fn ($query) => $query->where('is_active', true)->select('id', 'name', 'slug'),
            'images' => fn ($query) => $query->reorder()->orderByDesc('is_primary')->orderBy('sort_order')->orderBy('id'),
        ]);
    }

    public function listing(array $filters): LengthAwarePaginator
    {
        $query = $this->query();
        $search = trim($filters['search'] ?? '');
        if ($search !== '') {
            $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search)).'%';
            $query->where(fn (Builder $query) => $query
                ->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$pattern])
                ->orWhereRaw("LOWER(sku) LIKE ? ESCAPE '!'", [$pattern]));
        }

        foreach (['category', 'brand'] as $type) {
            $ids = $filters[$type.'_ids'] ?? [];
            if (! empty($filters[$type.'_id'])) {
                $ids[] = $filters[$type.'_id'];
            }
            if ($ids !== []) {
                $query->whereIn($type.'_id', array_unique($ids));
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
        if (($filters['stock'] ?? 'all') === 'in_stock') {
            $query->where('stock_quantity', '>', 0);
        } elseif (($filters['stock'] ?? 'all') === 'out_of_stock') {
            $query->where('stock_quantity', 0);
        }
        if (($filters['sort'] ?? 'recommended') === 'recommended') {
            $query->orderByDesc('is_featured');
        }

        return CatalogQuery::paginate($query, $filters + ['per_page' => 12]);
    }

    public function detail(string $slug): Product
    {
        $product = $this->query()->where('slug', $slug)->firstOrFail();
        $related = collect();
        if ($product->category_id !== null || $product->brand_id !== null) {
            $query = $this->query()->where('id', '!=', $product->id)
                ->where(function (Builder $query) use ($product): void {
                    if ($product->category_id !== null) {
                        $query->where('category_id', $product->category_id);
                    }
                    if ($product->brand_id !== null) {
                        $query->orWhere('brand_id', $product->brand_id);
                    }
                });
            if ($product->category_id !== null) {
                $query->orderByRaw('CASE WHEN category_id = ? THEN 0 ELSE 1 END', [$product->category_id]);
            }
            $related = $query->orderByDesc('is_featured')->orderByDesc('created_at')->orderByDesc('id')->limit(4)->get();
        }

        return $product->setRelation('relatedProducts', $related);
    }

    public function integrations(): array
    {
        return [
            'cart' => (bool) config('product.integrations.cart', false),
            'reviews' => (bool) config('product.integrations.reviews', false),
        ];
    }
}
