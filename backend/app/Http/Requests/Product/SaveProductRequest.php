<?php

namespace App\Http\Requests\Product;

use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveProductRequest extends CatalogRequest
{
    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();
        // Multipart truyền các trường cấu trúc dưới dạng JSON, file vẫn là upload thật.
        foreach (['specifications', 'image_order'] as $field) {
            if (is_string($this->input($field))) {
                $decoded = json_decode($this->input($field), true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $this->merge([$field => $decoded]);
                }
            }
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['required', 'string', 'max:80', Rule::unique('products')->ignore($this->route('product'))],
            'slug' => ['required', 'string', 'max:255', 'regex:/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/', Rule::unique('products')->ignore($this->route('product'))],
            'description' => ['nullable', 'string', 'max:20000'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'price_vnd' => ['required', 'integer', 'min:0', 'max:9007199254740991'],
            'stock_quantity' => [$this->route('product') ? 'sometimes' : 'required', 'integer', 'min:0', 'max:4294967295'],
            'stock_original' => [$this->route('product') ? 'required_with:stock_quantity' : 'sometimes', 'integer', 'min:0', 'max:4294967295'],
            'status' => ['required', Rule::in(['draft', 'active', 'inactive'])],
            'is_featured' => ['required', 'boolean'],
            'specifications' => ['nullable', 'array', 'max:100'],
            'images' => ['sometimes', 'array', 'max:'.config('product.max_images')],
            'images.*' => ['required', 'file', 'image', 'mimes:webp,jpg,jpeg,png', 'extensions:webp,jpg,jpeg,png', 'max:'.config('product.max_image_size_kb')],
            'image_order' => ['sometimes', 'array', 'max:'.config('product.max_images')],
            'image_order.*' => ['required', 'string', 'distinct', 'regex:/\A(?:image|upload):[0-9]+\z/'],
            'primary_image' => ['nullable', 'string', 'regex:/\A(?:image|upload):[0-9]+\z/'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            $specs = $this->input('specifications');
            if (! is_array($specs)) {
                return;
            }
            $keys = [];
            foreach ($specs as $name => $value) {
                $key = mb_strtolower(trim((string) $name));
                if ($key === '' || mb_strlen($key) > 255 || isset($keys[$key]) || ! is_scalar($value) || trim((string) $value) === '' || mb_strlen((string) $value) > 1000) {
                    $validator->errors()->add('specifications', 'Thông số cần tên duy nhất (tối đa 255 ký tự) và giá trị (tối đa 1.000 ký tự).');
                    break;
                }
                $keys[$key] = true;
            }
        }];
    }
}
