<?php

namespace App\Http\Requests\Product;

use App\Support\ApiResponse;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

abstract class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json(ApiResponse::error(
            'Vui lòng kiểm tra lại thông tin danh mục.',
            'VALIDATION_ERROR',
            $validator->errors()->toArray(),
        ), 422));
    }
}
