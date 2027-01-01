<?php

namespace App\Http\Requests\Product;

use App\Models\Brand;
use App\Models\Category;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class PublicListProductRequest extends CatalogRequest
{
    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();

        foreach (['category_ids', 'brand_ids'] as $field) {
            if (is_string($this->input($field))) {
                $this->merge([$field => explode(',', $this->input($field))]);
            }
        }
    }

    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:255'],
            'category_id' => ['bail', 'nullable', 'integer', Rule::exists('categories', 'id')->where('is_active', true)],
            'brand_id' => ['bail', 'nullable', 'integer', Rule::exists('brands', 'id')->where('is_active', true)],
            'category_ids' => ['sometimes', 'array', 'max:40'],
            'category_ids.*' => ['bail', 'required', 'integer', 'distinct'],
            'brand_ids' => ['sometimes', 'array', 'max:40'],
            'brand_ids.*' => ['bail', 'required', 'integer', 'distinct'],
            'price_min' => ['nullable', 'integer', 'min:0', 'max:9007199254740991'],
            'price_max' => ['nullable', 'integer', 'min:0', 'max:9007199254740991', Rule::when($this->filled('price_min'), 'gte:price_min')],
            'stock' => ['sometimes', Rule::in(['all', 'in_stock', 'out_of_stock'])],
            'is_featured' => ['nullable', 'boolean'],
            'sort' => ['sometimes', Rule::in(['recommended', 'newest', 'oldest', 'name_asc', 'name_desc', 'price_asc', 'price_desc'])],
            'per_page' => ['sometimes', 'integer', Rule::in([10, 12, 20, 24, 36, 48, 50])],
            'page' => ['sometimes', 'integer', 'min:1'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->any()) {
                return;
            }
            // Kiểm tra theo nhóm sau khi ID hợp lệ, tránh truy vấn cho từng checkbox.
            foreach (['category_ids' => Category::class, 'brand_ids' => Brand::class] as $field => $model) {
                $ids = $this->input($field, []);
                if ($ids !== [] && $model::where('is_active', true)->whereIn('id', $ids)->count() !== count($ids)) {
                    $validator->errors()->add($field, 'Một lựa chọn không còn hoạt động. Vui lòng bỏ bộ lọc và chọn lại.');
                }
            }
        }];
    }

    public function attributes(): array
    {
        return parent::attributes() + [
            'category_ids' => 'Danh mục', 'category_ids.*' => 'Danh mục',
            'brand_ids' => 'Thương hiệu', 'brand_ids.*' => 'Thương hiệu',
        ];
    }
}
