<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;

class ListOrdersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'page' => [
                'sometimes',
                'required',
                'integer',
                'min:1',
                'max:1000000',
            ],

            'per_page' => [
                'sometimes',
                'required',
                'integer',
                'min:1',
                'max:50',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'page.integer' =>
                'Số trang phải là số nguyên.',

            'page.min' =>
                'Số trang phải lớn hơn hoặc bằng 1.',

            'page.max' =>
                'Số trang vượt quá giới hạn cho phép.',

            'per_page.integer' =>
                'Số đơn hàng mỗi trang phải là số nguyên.',

            'per_page.min' =>
                'Mỗi trang phải có ít nhất 1 đơn hàng.',

            'per_page.max' =>
                'Mỗi trang chỉ được hiển thị tối đa 50 đơn hàng.',
        ];
    }
}