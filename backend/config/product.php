<?php

return [
    // Giới hạn mặc định của module; API cấu hình cung cấp cùng giá trị cho frontend.
    'max_images' => (int) env('PRODUCT_MAX_IMAGES', 8),
    'max_image_size_kb' => (int) env('PRODUCT_MAX_IMAGE_SIZE_KB', 5120),
    // Order/Review hiện trả 501; chỉ bật khi thành viên phụ trách hoàn thiện API.
    'integrations' => [
        'cart' => (bool) env('PRODUCT_CART_ENABLED', false),
        'reviews' => (bool) env('PRODUCT_REVIEWS_ENABLED', false),
    ],
];
