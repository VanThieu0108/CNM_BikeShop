<?php

namespace App\Http\Requests\Product;

use Illuminate\Validation\Rule;

class SaveBrandRequest extends CatalogRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', Rule::unique('brands')->ignore($this->route('brand'))],
            'description' => ['nullable', 'string', 'max:20000'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}
