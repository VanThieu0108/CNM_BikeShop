<?php

namespace App\Http\Requests\Product;

use Illuminate\Validation\Rule;

class ListProductRequest extends CatalogRequest
{
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', Rule::in(['all', 'draft', 'active', 'inactive'])],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'price_min' => ['nullable', 'integer', 'min:0', 'max:9007199254740991'],
            'price_max' => ['nullable', 'integer', 'min:0', 'max:9007199254740991', Rule::when($this->filled('price_min'), 'gte:price_min')],
            'stock' => ['sometimes', Rule::in(['all', 'in_stock', 'out_of_stock'])],
            'is_featured' => ['nullable', 'boolean'],
            'sort' => ['sometimes', Rule::in(['name_asc', 'name_desc', 'newest', 'oldest', 'price_asc', 'price_desc'])],
            'per_page' => ['sometimes', 'integer', Rule::in([10, 20, 50])],
            'page' => ['sometimes', 'integer', 'min:1'],
        ];
    }
}
