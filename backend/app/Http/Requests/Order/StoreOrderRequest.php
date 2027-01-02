<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'shipping_address' => [
                'required',
                'array:name,phone,address_line,ward,district,city,note',
            ],

            'shipping_address.name' => [
                'required',
                'string',
                'max:100',
            ],

            'shipping_address.phone' => [
                'required',
                'string',
                'regex:/^\+?[0-9]{8,15}$/',
            ],

            'shipping_address.address_line' => [
                'required',
                'string',
                'max:255',
            ],

            'shipping_address.ward' => [
                'nullable',
                'string',
                'max:100',
            ],

            'shipping_address.district' => [
                'nullable',
                'string',
                'max:100',
            ],

            'shipping_address.city' => [
                'required',
                'string',
                'max:100',
            ],

            'shipping_address.note' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'shipping_address.required' =>
                'Vui lòng nhập thông tin giao hàng.',

            'shipping_address.name.required' =>
                'Vui lòng nhập tên người nhận.',

            'shipping_address.phone.required' =>
                'Vui lòng nhập số điện thoại.',

            'shipping_address.phone.regex' =>
                'Số điện thoại không hợp lệ.',

            'shipping_address.address_line.required' =>
                'Vui lòng nhập địa chỉ giao hàng.',

            'shipping_address.city.required' =>
                'Vui lòng nhập tỉnh hoặc thành phố.',
        ];
    }
}