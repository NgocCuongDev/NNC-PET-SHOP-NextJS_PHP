<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductAttributeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('product_attribute')->insert([
            [
                'product_id' => 1,
                'attribute_id' => 1, // ví dụ: Màu sắc
                'value' => 'Đen',
            ],
            [
                'product_id' => 1,
                'attribute_id' => 2, // ví dụ: Kích thước
                'value' => '128GB',
            ],
            [
                'product_id' => 2,
                'attribute_id' => 1,
                'value' => 'Trắng',
            ],
            [
                'product_id' => 2,
                'attribute_id' => 3, // ví dụ: Chất liệu
                'value' => 'Nhôm nguyên khối',
            ],
        ]);
    }
}
