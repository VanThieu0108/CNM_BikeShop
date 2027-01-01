<?php

namespace App\Http\Requests\Product;

class UpdateCategoryStatusRequest extends CategoryRequest
{
    public function rules(): array
    {
        return ['is_active' => ['required', 'boolean']];
    }

    public function messages(): array
    {
        return [
            'is_active.required' => 'Vui lòng chọn trạng thái hoạt động.',
            'is_active.boolean' => 'Trạng thái hoạt động phải là giá trị boolean.',
        ];
    }
}
