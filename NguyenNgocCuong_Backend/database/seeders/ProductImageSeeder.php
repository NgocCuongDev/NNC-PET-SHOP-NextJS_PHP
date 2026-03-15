<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductImageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('product_image')->insert([
            [
                'product_id' => 1,
                'image' => 'uploads/products/iphone-15-pro-max-1.jpg',
                'alt' => 'iPhone 15 Pro Max - Mặt trước',
                'title' => 'iPhone 15 Pro Max chính hãng VN/A',
            ],
            [
                'product_id' => 1,
                'image' => 'uploads/products/iphone-15-pro-max-2.jpg',
                'alt' => 'iPhone 15 Pro Max - Mặt sau',
                'title' => 'iPhone 15 Pro Max mặt sau sang trọng',
            ],
            [
                'product_id' => 2,
                'image' => 'uploads/products/macbook-pro-2024-1.jpg',
                'alt' => 'MacBook Pro 2024 - Góc nghiêng',
                'title' => 'MacBook Pro 2024 bản M3',
            ],
            [
                'product_id' => 2,
                'image' => 'uploads/products/macbook-pro-2024-2.jpg',
                'alt' => 'MacBook Pro 2024 - Màn hình Retina',
                'title' => 'Màn hình Liquid Retina XDR cực nét',
            ],
        ]);
    }
}
