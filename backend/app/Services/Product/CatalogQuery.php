<?php

namespace App\Services\Product;

use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\Builder;

class CatalogQuery
{
    public static function search(Builder $query, string $search, array $columns): void
    {
        if (trim($search) === '') {
            return;
        }
        $pattern = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], trim($search)).'%';
        $query->where(function (Builder $query) use ($columns, $pattern): void {
            foreach ($columns as $column) {
                $query->orWhereRaw("{$column} LIKE ? ESCAPE '!'", [$pattern]);
            }
        });
    }

    public static function paginate(Builder $query, array $filters): mixed
    {
        [$column, $direction] = match ($filters['sort'] ?? 'newest') {
            'name_asc' => ['name', 'asc'], 'name_desc' => ['name', 'desc'],
            'price_asc' => ['price_vnd', 'asc'], 'price_desc' => ['price_vnd', 'desc'],
            'oldest' => ['created_at', 'asc'], default => ['created_at', 'desc'],
        };
        $total = (clone $query)->count();
        $size = (int) ($filters['per_page'] ?? 10);
        $page = min((int) ($filters['page'] ?? 1), max(1, (int) ceil($total / $size)));

        return $query->orderBy($column, $direction)->orderBy('id', $direction)->paginate($size, ['*'], 'page', $page, $total);
    }

    public static function response(array $result)
    {
        $response = ApiResponse::success($result['paginator']);
        $body = $response->getData(true);
        $body['meta']['statistics'] = $result['statistics'];

        return $response->setData($body);
    }
}
