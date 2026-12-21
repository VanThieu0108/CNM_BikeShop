<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $adminPassword = env('SEED_ADMIN_PASSWORD');
        $userPassword = env('SEED_USER_PASSWORD');

        if (! is_string($adminPassword) || $adminPassword === '' || ! is_string($userPassword) || $userPassword === '') {
            throw new \RuntimeException('Set SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD in backend/.env before seeding.');
        }

        User::updateOrCreate(
            ['email' => env('SEED_ADMIN_EMAIL', 'admin@example.test')],
            [
                'name' => env('SEED_ADMIN_NAME', 'Bike Shop Admin'),
                'password' => $adminPassword,
                'role' => 'admin',
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        User::updateOrCreate(
            ['email' => env('SEED_USER_EMAIL', 'user@example.test')],
            [
                'name' => env('SEED_USER_NAME', 'Bike Shop User'),
                'password' => $userPassword,
                'role' => 'user',
                'is_active' => true,
                'email_verified_at' => now(),
            ],
        );

        $road = Category::updateOrCreate(['slug' => 'road-bike'], [
            'name' => 'Xe đạp đường trường', 'description' => 'Xe đạp nhẹ, phù hợp đường nhựa.', 'is_active' => true,
        ]);
        $mountain = Category::updateOrCreate(['slug' => 'mountain-bike'], [
            'name' => 'Xe đạp địa hình', 'description' => 'Xe đạp phù hợp đường gồ ghề và địa hình.', 'is_active' => true,
        ]);

        $giant = Brand::updateOrCreate(['slug' => 'giant'], ['name' => 'Giant', 'is_active' => true]);
        $trek = Brand::updateOrCreate(['slug' => 'trek'], ['name' => 'Trek', 'is_active' => true]);

        $products = [
            ['sku' => 'BIKE-GIANT-ESCAPE-3', 'name' => 'Giant Escape 3', 'slug' => 'giant-escape-3', 'category_id' => $road->id, 'brand_id' => $giant->id, 'price_vnd' => 8900000, 'stock_quantity' => 12, 'specifications' => ['frame' => 'Alloy', 'gears' => 21]],
            ['sku' => 'BIKE-GIANT-TALON-4', 'name' => 'Giant Talon 4', 'slug' => 'giant-talon-4', 'category_id' => $mountain->id, 'brand_id' => $giant->id, 'price_vnd' => 12900000, 'stock_quantity' => 8, 'specifications' => ['frame' => 'Alloy', 'gears' => 18]],
            ['sku' => 'BIKE-TREK-MARLIN-5', 'name' => 'Trek Marlin 5', 'slug' => 'trek-marlin-5', 'category_id' => $mountain->id, 'brand_id' => $trek->id, 'price_vnd' => 15900000, 'stock_quantity' => 6, 'specifications' => ['frame' => 'Alpha Silver Aluminum', 'gears' => 9]],
        ];

        foreach ($products as $product) {
            Product::updateOrCreate(['sku' => $product['sku']], $product + ['status' => 'active', 'is_featured' => true]);
        }
    }
}
