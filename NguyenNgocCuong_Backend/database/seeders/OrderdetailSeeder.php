<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class OrderDetailSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();
        
        $orderDetails = [
            [
                'order_id' => 1,
                'product_id' => 1,
                'product_name' => 'Áo thun nam cổ tròn basic',
                'price' => 299000.00,
                'image' => 'products/ao-thun-basic.jpg', // 🎯 THÊM IMAGE
                'qty' => 2,
                'amount' => 598000.00,
                'discount' => 0.00,
                'variant' => 'Đỏ / L',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'order_id' => 1,
                'product_id' => 2,
                'product_name' => 'Quần jean nam ống đứng',
                'price' => 450000.00,
                'image' => 'products/quan-jean-nam.jpg', // 🎯 THÊM IMAGE
                'qty' => 1,
                'amount' => 450000.00,
                'discount' => 50000.00,
                'variant' => 'Đen / M',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'order_id' => 2,
                'product_id' => 3,
                'product_name' => 'Áo sơ mi nam tay dài',
                'price' => 350000.00,
                'image' => 'products/ao-so-mi-nam.jpg', // 🎯 THÊM IMAGE
                'qty' => 3,
                'amount' => 1050000.00,
                'discount' => 100000.00,
                'variant' => 'Trắng / XL',
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'order_id' => 2,
                'product_id' => 4,
                'product_name' => 'Quần tây nam cao cấp',
                'price' => 550000.00,
                'image' => 'products/quan-tay-nam.jpg', // 🎯 THÊM IMAGE
                'qty' => 1,
                'amount' => 550000.00,
                'discount' => 0.00,
                'variant' => 'Xanh Navy / 38',
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ];

        DB::table('orderdetail')->insert($orderDetails);

        $this->command->info('Order details seeded successfully!');
    }
}