<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('product')->insert([
            [
                'category_id' => 1,
                'name' => 'iPhone 15 Pro Max',
                'slug' => Str::slug('iPhone 15 Pro Max'),
                'thumbnail' => 'uploads/products/iphone15promax.jpg',
                'content' => 'Điện thoại iPhone 15 Pro Max mới nhất với chip A17 Pro, thiết kế titan.',
                'description' => 'Flagship mạnh mẽ nhất 2024.',
                'price_buy' => 32990000.00,
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'category_id' => 2,
                'name' => 'MacBook Pro M3 2024',
                'slug' => Str::slug('MacBook Pro M3 2024'),
                'thumbnail' => 'uploads/products/macbookprom3.jpg',
                'content' => 'MacBook Pro M3 với hiệu năng vượt trội, màn hình Liquid Retina XDR.',
                'description' => 'Laptop cao cấp cho dân chuyên nghiệp.',
                'price_buy' => 49990000.00,
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'category_id' => 3,
                'name' => 'AirPods Pro 2',
                'slug' => Str::slug('AirPods Pro 2'),
                'thumbnail' => 'uploads/products/airpodspro2.jpg',
                'content' => 'Tai nghe AirPods Pro 2 chống ồn chủ động, âm thanh sống động.',
                'description' => 'Tai nghe true wireless cao cấp.',
                'price_buy' => 5490000.00,
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
        ]);
    }
}
