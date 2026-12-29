<?php

namespace App\Http\Requests\Product;

use App\Support\ApiResponse;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Str;

abstract class CatalogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        foreach (['name', 'sku', 'slug', 'description'] as $field) {
            if (is_string($this->input($field))) {
                $this->merge([$field => trim($this->input($field))]);
            }
        }
        if ($this->input('slug') === null && is_string($this->input('name'))) {
            $this->merge(['slug' => Str::slug($this->input('name'))]);
        }
    }

    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(response()->json(ApiResponse::error(
            'Vui lòng kiểm tra lại thông tin.', 'VALIDATION_ERROR', $validator->errors()->toArray(),
        ), 422));
    }

    public function messages(): array
    {
        return [
            'required' => 'Vui lòng nhập :attribute.',
            'string' => ':attribute phải là chuỗi ký tự.',
            'max' => ':attribute vượt quá giới hạn cho phép (:max).',
            'integer' => ':attribute phải là số nguyên.',
            'min' => ':attribute phải từ :min trở lên.',
            'boolean' => ':attribute không hợp lệ.',
            'array' => ':attribute phải là danh sách hợp lệ.',
            'uploaded' => 'Không thể tải :attribute. Vui lòng kiểm tra dung lượng tệp.',
            'file' => ':attribute phải là tệp tải lên hợp lệ.',
            'distinct' => ':attribute không được trùng lặp.',
            'regex' => ':attribute không đúng định dạng.',
            'in' => ':attribute không hợp lệ.',
            'exists' => ':attribute không còn tồn tại.',
            'unique' => ':attribute đã được sử dụng.',
            'slug.regex' => 'Chỉ dùng chữ thường không dấu, số và dấu gạch ngang giữa các từ.',
            'price_max.gte' => 'Giá tối đa phải lớn hơn hoặc bằng giá tối thiểu.',
            'stock_original.required_with' => 'Thiếu tồn kho gốc để kiểm tra xung đột.',
            'images.*.image' => 'Tệp tải lên phải có nội dung ảnh hợp lệ.',
            'images.*.mimes' => 'Chỉ hỗ trợ ảnh WebP, JPG, JPEG hoặc PNG.',
            'images.*.max' => 'Mỗi ảnh không được vượt quá 5 MB.',
            'images.*.extensions' => 'Phần mở rộng ảnh không hợp lệ.',
            'image_order.*.distinct' => 'Mỗi ảnh chỉ xuất hiện một lần.',
            'image_ids.*.distinct' => 'Mỗi ảnh chỉ xuất hiện một lần.',
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'Tên', 'slug' => 'Đường dẫn', 'sku' => 'SKU', 'description' => 'Mô tả',
            'category_id' => 'Danh mục', 'brand_id' => 'Thương hiệu', 'price_vnd' => 'Giá bán',
            'stock_quantity' => 'Tồn kho', 'stock_original' => 'Tồn kho gốc', 'status' => 'Trạng thái',
            'is_active' => 'Trạng thái hoạt động', 'is_featured' => 'Sản phẩm nổi bật',
            'specifications' => 'Thông số kỹ thuật', 'images' => 'Hình ảnh', 'sort' => 'Sắp xếp',
            'images.*' => 'Hình ảnh', 'image_order' => 'Thứ tự ảnh', 'image_order.*' => 'Thứ tự ảnh',
            'primary_image' => 'Ảnh đại diện', 'image_ids' => 'Danh sách ảnh', 'image_ids.*' => 'Mã ảnh',
            'per_page' => 'Số bản ghi mỗi trang', 'page' => 'Trang', 'search' => 'Từ khóa',
            'price_min' => 'Giá tối thiểu', 'price_max' => 'Giá tối đa', 'stock' => 'Bộ lọc tồn kho',
        ];
    }
}
