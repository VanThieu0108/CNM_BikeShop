<?php

namespace App\Http\Requests\Product;

use Illuminate\Validation\Rule;

class ListBrandRequest extends CatalogRequest
{
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', Rule::in(['all', 'active', 'inactive'])],
            'sort' => ['sometimes', Rule::in(['name_asc', 'name_desc', 'newest', 'oldest'])],
            'per_page' => ['sometimes', 'integer', Rule::in([10, 20, 50])],
            'page' => ['sometimes', 'integer', 'min:1'],
        ];
    }
}
