<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();

        DB::table('category')->insert([
            [
                'name' => 'Điện thoại',
                'slug' => Str::slug('Điện thoại'),
                'image' => 'uploads/category/phone.jpg',
                'parent_id' => 0,
                'sort_order' => 1,
                'description' => 'Các loại điện thoại thông minh mới nhất.',
                'created_at' => $now,
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'name' => 'Laptop',
                'slug' => Str::slug('Laptop'),
                'image' => 'uploads/category/laptop.jpg',
                'parent_id' => 0,
                'sort_order' => 2,
                'description' => 'Laptop học tập, làm việc, gaming.',
                'created_at' => $now,
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'name' => 'Phụ kiện',
                'slug' => Str::slug('Phụ kiện'),
                'image' => 'uploads/category/accessories.jpg',
                'parent_id' => 0,
                'sort_order' => 3,
                'description' => 'Phụ kiện công nghệ, thời trang.',
                'created_at' => $now,
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
        ]);
    }
}
