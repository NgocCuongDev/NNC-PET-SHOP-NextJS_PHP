<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ProductSaleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('product_sale')->insert([
            [
                'name' => 'Khuyến mãi iPhone 15 Pro Max',
                'product_id' => 1,
                'price_sale' => 28990000.00,
                'date_begin' => Carbon::now()->subDays(2),
                'date_end' => Carbon::now()->addDays(5),
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'status' => 1,
            ],
            [
                'name' => 'Sale MacBook Pro 2024',
                'product_id' => 2,
                'price_sale' => 49990000.00,
                'date_begin' => Carbon::now(),
                'date_end' => Carbon::now()->addDays(10),
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'status' => 1,
            ],
            [
                'name' => 'Giảm giá AirPods Pro 2',
                'product_id' => 3,
                'price_sale' => 4990000.00,
                'date_begin' => Carbon::now()->addDays(1),
                'date_end' => Carbon::now()->addDays(7),
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'status' => 1,
            ],
        ]);
    }
}
