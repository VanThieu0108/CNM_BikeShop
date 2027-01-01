<?php

namespace App\Services\Product;

use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CategoryService
{
    private function detailsQuery(): Builder
    {
        return Category::query()->with('parent:id,name,slug')->withCount(['products', 'children']);
    }

    public function publicList(): Collection
    {
        return Category::query()->where('is_active', true)
            ->with(['parent' => fn (BelongsTo $query) => $query->where('is_active', true)->select('id', 'name', 'slug')])
            ->withCount('products')
            ->withCount(['products as active_products_count' => fn (Builder $query) => $query->where('status', 'active')])
            ->orderBy('name')->orderBy('id')->get();
    }

    public function listing(array $filters): array
    {
        $query = $this->detailsQuery();

        if (($search = trim($filters['search'] ?? '')) !== '') {
            $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';
            $query->where(fn (Builder $query) => $query
                ->whereRaw("name LIKE ? ESCAPE '!'", [$pattern])
                ->orWhereRaw("slug LIKE ? ESCAPE '!'", [$pattern]));
        }

        if (in_array($filters['status'] ?? 'all', ['active', 'inactive'], true)) {
            $query->where('is_active', $filters['status'] === 'active');
        }

        match ($filters['type'] ?? 'all') {
            'root' => $query->whereNull('parent_id'),
            'child' => $query->whereNotNull('parent_id'),
            default => null,
        };

        if (! empty($filters['parent_id'])) {
            $query->where('parent_id', $filters['parent_id']);
        }

        [$column, $direction] = match ($filters['sort'] ?? 'newest') {
            'name_asc' => ['name', 'asc'],
            'name_desc' => ['name', 'desc'],
            'oldest' => ['created_at', 'asc'],
            default => ['created_at', 'desc'],
        };
        $query->orderBy($column, $direction)->orderBy('id', $direction);

        $total = (clone $query)->count();
        $perPage = (int) ($filters['per_page'] ?? 10);
        $page = min((int) ($filters['page'] ?? 1), max(1, (int) ceil($total / $perPage)));
        $paginator = $query->paginate($perPage, ['*'], 'page', $page, $total);
        $counts = Category::query()->selectRaw('COUNT(*) AS total')
            ->selectRaw('COALESCE(SUM(CASE WHEN is_active = ? THEN 1 ELSE 0 END), 0) AS active', [true])
            ->first();

        return [
            'paginator' => $paginator,
            'statistics' => [
                'total' => (int) $counts->total,
                'active' => (int) $counts->active,
                'inactive' => (int) $counts->total - (int) $counts->active,
            ],
        ];
    }

    public function options(): Collection
    {
        return Category::query()->orderBy('name')->orderBy('id')
            ->get(['id', 'parent_id', 'name', 'slug', 'is_active']);
    }

    public function detail(int $id): Category
    {
        return $this->detailsQuery()->findOrFail($id);
    }

    public function save(?int $id, array $data): Category
    {
        try {
            return DB::transaction(function () use ($id, $data): Category {
                // Khóa cây theo cùng thứ tự để hai lần đổi cha đồng thời không tạo vòng lặp.
                $tree = Category::query()->orderBy('id')->lockForUpdate()->get(['id', 'parent_id'])->keyBy('id');
                $category = $id === null ? new Category : Category::query()->findOrFail($id);
                $parentId = isset($data['parent_id']) ? (int) $data['parent_id'] : null;
                $visited = $id === null ? [] : [$id => true];
                $ancestorId = $parentId;

                while ($ancestorId !== null) {
                    if (isset($visited[$ancestorId])) {
                        throw ValidationException::withMessages([
                            'parent_id' => 'Không thể chọn chính danh mục hoặc hậu duệ làm danh mục cha.',
                        ]);
                    }
                    $visited[$ancestorId] = true;
                    $ancestor = $tree->get($ancestorId);
                    if ($ancestor === null) {
                        throw ValidationException::withMessages(['parent_id' => 'Danh mục cha không còn tồn tại.']);
                    }
                    $ancestorId = $ancestor->parent_id;
                }

                $category->fill($data + ['parent_id' => null, 'description' => null])->save();

                return $this->detail($category->id);
            }, 3);
        } catch (UniqueConstraintViolationException $exception) {
            throw ValidationException::withMessages(['slug' => 'Đường dẫn này đã được sử dụng.']);
        }
    }

    public function updateStatus(int $id, bool $active): Category
    {
        return DB::transaction(function () use ($id, $active): Category {
            $category = Category::query()->lockForUpdate()->findOrFail($id);
            $category->update(['is_active' => $active]);

            return $this->detail($id);
        }, 3);
    }

    public function delete(int $id): void
    {
        DB::transaction(function () use ($id): void {
            Category::query()->orderBy('id')->lockForUpdate()->get(['id']);
            $category = Category::query()->findOrFail($id);

            if ($category->products()->exists() || $category->children()->exists()) {
                throw ValidationException::withMessages([
                    'category' => 'Không thể xóa danh mục đang có sản phẩm hoặc danh mục con. Hãy chuyển dữ liệu liên quan trước.',
                ]);
            }

            $category->delete();
        }, 3);
    }
}
