<?php

namespace App\Http\Requests\Product;

class ProductImageRequest extends CatalogRequest
{
    public function rules(): array
    {
        if ($this->isMethod('POST')) {
            return [
                'images' => ['required', 'array', 'min:1', 'max:'.config('product.max_images')],
                'images.*' => ['required', 'file', 'image', 'mimes:webp,jpg,jpeg,png', 'extensions:webp,jpg,jpeg,png', 'max:'.config('product.max_image_size_kb')],
            ];
        }

        return ['image_ids' => ['required', 'array', 'min:1', 'max:'.config('product.max_images')], 'image_ids.*' => ['required', 'integer', 'distinct']];
    }
}
