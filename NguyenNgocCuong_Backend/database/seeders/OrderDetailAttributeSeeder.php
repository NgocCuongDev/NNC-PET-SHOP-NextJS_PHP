<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class OrderDetailAttributeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();
        
        $orderDetailAttributes = [
            // OrderDetail 1 - Áo thun đỏ L
            [
                'orderdetail_id' => 1,
                'product_attribute_id' => 1,
                'attribute_id' => 1,
                'attribute_name' => 'Màu sắc',
                'attribute_value' => 'Đỏ',
                
            ],
            [
                'orderdetail_id' => 1,
                'product_attribute_id' => 2,
                'attribute_id' => 2,
                'attribute_name' => 'Kích thước',
                'attribute_value' => 'L',
                
            ],

            // OrderDetail 2 - Quần jean đen M
            [
                'orderdetail_id' => 2,
                'product_attribute_id' => 3,
                'attribute_id' => 1,
                'attribute_name' => 'Màu sắc',
                'attribute_value' => 'Đen',
                
            ],
            [
                'orderdetail_id' => 2,
                'product_attribute_id' => 4,
                'attribute_id' => 2,
                'attribute_name' => 'Kích thước',
                'attribute_value' => 'M',
                
            ],

            // OrderDetail 3 - Áo sơ mi trắng XL
            [
                'orderdetail_id' => 3,
                'product_attribute_id' => 5,
                'attribute_id' => 1,
                'attribute_name' => 'Màu sắc',
                'attribute_value' => 'Trắng',
                
            ],
            [
                'orderdetail_id' => 3,
                'product_attribute_id' => 6,
                'attribute_id' => 2,
                'attribute_name' => 'Kích thước',
                'attribute_value' => 'XL',
                
            ],

            // OrderDetail 4 - Quần tây xanh navy 38
            [
                'orderdetail_id' => 4,
                'product_attribute_id' => 7,
                'attribute_id' => 1,
                'attribute_name' => 'Màu sắc',
                'attribute_value' => 'Xanh Navy',
                
            ],
            [
                'orderdetail_id' => 4,
                'product_attribute_id' => 8,
                'attribute_id' => 2,
                'attribute_name' => 'Kích thước',
                'attribute_value' => '38',
                
            ],
        ];

        DB::table('orderdetail_attribute')->insert($orderDetailAttributes);

        $this->command->info('Order detail attributes seeded successfully!');
    }
}