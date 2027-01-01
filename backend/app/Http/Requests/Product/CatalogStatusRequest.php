<?php

namespace App\Http\Requests\Product;

use Illuminate\Validation\Rule;

class CatalogStatusRequest extends CatalogRequest
{
    public function rules(): array
    {
        if ($this->route('brand')) {
            return ['is_active' => ['required', 'boolean']];
        }
        if ($this->is('*/featured')) {
            return ['is_featured' => ['required', 'boolean']];
        }

        return ['status' => ['required', Rule::in(['draft', 'active', 'inactive'])]];
    }
}
