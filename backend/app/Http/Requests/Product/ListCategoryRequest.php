<?php

namespace App\Http\Requests\Product;

use Illuminate\Validation\Rule;

class ListCategoryRequest extends CategoryRequest
{
    public function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', Rule::in(['all', 'active', 'inactive'])],
            'type' => ['sometimes', Rule::in(['all', 'root', 'child'])],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'sort' => ['sometimes', Rule::in(['name_asc', 'name_desc', 'newest', 'oldest'])],
            'per_page' => ['sometimes', 'integer', Rule::in([10, 20, 50])],
            'page' => ['sometimes', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'search.string' => 'Từ khóa tìm kiếm phải là chuỗi ký tự.',
            'search.max' => 'Từ khóa tìm kiếm tối đa 255 ký tự.',
            'status.in' => 'Trạng thái lọc không hợp lệ.',
            'type.in' => 'Loại danh mục không hợp lệ.',
            'parent_id.integer' => 'Danh mục cha không hợp lệ.',
            'parent_id.exists' => 'Danh mục cha không còn tồn tại.',
            'sort.in' => 'Thứ tự sắp xếp không hợp lệ.',
            'per_page.integer' => 'Số bản ghi mỗi trang phải là số nguyên.',
            'per_page.in' => 'Chỉ hỗ trợ 10, 20 hoặc 50 bản ghi mỗi trang.',
            'page.integer' => 'Số trang phải là số nguyên.',
            'page.min' => 'Số trang phải lớn hơn hoặc bằng 1.',
        ];
    }
}
