<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

class TopicSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
       DB::table('topic')->insert([
            [
                'name' => 'Công Nghệ',
                'slug' => Str::slug('Công Nghệ'),
                'sort_order' => 1,
                'description' => 'Chủ đề về tin tức và sản phẩm công nghệ.',
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'name' => 'Thời Trang',
                'slug' => Str::slug('Thời Trang'),
                'sort_order' => 2,
                'description' => 'Xu hướng thời trang mới nhất.',
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'name' => 'Ẩm Thực',
                'slug' => Str::slug('Ẩm Thực'),
                'sort_order' => 3,
                'description' => 'Các món ăn ngon và bí quyết nấu ăn.',
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
        ]);
    }
}
