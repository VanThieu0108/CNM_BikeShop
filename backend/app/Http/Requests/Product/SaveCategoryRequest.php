<?php

namespace App\Http\Requests\Product;

use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SaveCategoryRequest extends CategoryRequest
{
    protected function prepareForValidation(): void
    {
        $name = $this->input('name');
        $slug = $this->input('slug');

        if (is_string($name)) {
            $this->merge(['name' => trim($name)]);
        }

        if ($slug === null && is_string($name)) {
            $this->merge(['slug' => Str::slug(trim($name))]);
        } elseif (is_string($slug)) {
            $this->merge(['slug' => trim($slug)]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => [
                'required', 'string', 'max:255', 'regex:/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/',
                Rule::unique('categories', 'slug')->ignore($this->route('category')),
            ],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'description' => ['nullable', 'string'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Vui lòng nhập tên danh mục.',
            'name.string' => 'Tên danh mục phải là chuỗi ký tự.',
            'name.max' => 'Tên danh mục tối đa 255 ký tự.',
            'slug.required' => 'Vui lòng nhập đường dẫn danh mục.',
            'slug.string' => 'Đường dẫn phải là chuỗi ký tự.',
            'slug.max' => 'Đường dẫn tối đa 255 ký tự.',
            'slug.regex' => 'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang giữa các từ.',
            'slug.unique' => 'Đường dẫn này đã được sử dụng.',
            'parent_id.integer' => 'Danh mục cha không hợp lệ.',
            'parent_id.exists' => 'Danh mục cha không còn tồn tại.',
            'description.string' => 'Mô tả phải là chuỗi ký tự.',
            'is_active.required' => 'Vui lòng chọn trạng thái hoạt động.',
            'is_active.boolean' => 'Trạng thái hoạt động phải là giá trị boolean.',
        ];
    }
}
