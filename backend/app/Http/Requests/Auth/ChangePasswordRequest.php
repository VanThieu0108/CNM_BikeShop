<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ChangePasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $hasPassword = (bool) $this->user()?->password;

        return [
            'current_password' => [Rule::requiredIf($hasPassword), 'nullable', 'string'],
            'password' => array_filter([
                'required',
                'string',
                'min:8',
                'confirmed',
                $hasPassword ? 'different:current_password' : null,
            ]),
        ];
    }
}
