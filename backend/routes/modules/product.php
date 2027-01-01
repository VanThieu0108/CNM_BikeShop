<?php

use App\Http\Controllers\Api\Product\CategoryController;
use App\Http\Controllers\Api\Product\BrandController;
use App\Http\Controllers\Api\Product\ProductController;
use App\Http\Controllers\Api\Product\ProductImageController;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [CategoryController::class, 'publicIndex']);
Route::get('/brands', [BrandController::class, 'publicIndex']);
Route::get('/products', [ProductController::class, 'publicIndex']);
Route::get('/products/{slug}', [ProductController::class, 'publicShow']);

Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function (): void {
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/options', [CategoryController::class, 'options']);
    Route::get('/categories/{category}', [CategoryController::class, 'show'])->whereNumber('category');
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{category}', [CategoryController::class, 'update'])->whereNumber('category');
    Route::patch('/categories/{category}/status', [CategoryController::class, 'updateStatus'])->whereNumber('category');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->whereNumber('category');
    Route::get('/brands', [BrandController::class, 'index']);
    Route::get('/brands/options', [BrandController::class, 'options']);
    Route::get('/brands/{brand}', [BrandController::class, 'show'])->whereNumber('brand');
    Route::post('/brands', [BrandController::class, 'store']);
    Route::put('/brands/{brand}', [BrandController::class, 'update'])->whereNumber('brand');
    Route::delete('/brands/{brand}', [BrandController::class, 'destroy'])->whereNumber('brand');
    Route::patch('/brands/{brand}/status', [BrandController::class, 'updateStatus'])->whereNumber('brand');
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/config', [ProductController::class, 'configuration']);
    Route::get('/products/{product}', [ProductController::class, 'show'])->whereNumber('product');
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{product}', [ProductController::class, 'update'])->whereNumber('product');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->whereNumber('product');
    Route::patch('/products/{product}/status', [ProductController::class, 'updateStatus'])->whereNumber('product');
    Route::patch('/products/{product}/featured', [ProductController::class, 'updateFeatured'])->whereNumber('product');
    Route::post('/products/{product}/images', [ProductImageController::class, 'store'])->whereNumber('product');
    Route::delete('/products/{product}/images/{imageId}', [ProductImageController::class, 'destroy'])->whereNumber(['product', 'imageId']);
    Route::patch('/products/{product}/images/{imageId}/primary', [ProductImageController::class, 'primary'])->whereNumber(['product', 'imageId']);
    Route::patch('/products/{product}/images/reorder', [ProductImageController::class, 'reorder'])->whereNumber('product');
});
