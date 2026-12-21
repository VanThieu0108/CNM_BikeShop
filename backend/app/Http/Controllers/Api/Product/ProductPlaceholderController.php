<?php

namespace App\Http\Controllers\Api\Product;

use App\Http\Controllers\Controller;
use App\Support\ApiResponse;

class ProductPlaceholderController extends Controller
{
    public function handle() { return ApiResponse::notImplemented('Lê Viết Đạt'); }
}
