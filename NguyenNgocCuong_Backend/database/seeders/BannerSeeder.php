<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class BannerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('banners')->insert([
            [
                'name' => 'Khuyến mãi mùa hè',
                'image' => 'banners/banner1.jpg',
                'link'  => '/sale-summer',
                'position' => 'slideshow',
                'sort_order' => 1,
                'description' => 'Banner khuyến mãi cho mùa hè',
                'status' => 1,
                'created_by' => 1,
                'created_at' => Carbon::now(),
            ],
            [
                'name' => 'Sản phẩm mới ra mắt',
                'image' => 'banners/banner2.jpg',
                'link'  => '/new-arrivals',
                'position' => 'slideshow',
                'sort_order' => 2,
                'description' => 'Banner giới thiệu sản phẩm mới',
                'status' => 1,
                'created_by' => 1,
                'created_at' => Carbon::now(),
            ],
            [
                'name' => 'Giảm giá đặc biệt',
                'image' => 'banners/banner3.jpg',
                'link'  => '/special-offer',
                'position' => 'ads',
                'sort_order' => 3,
                'description' => 'Banner giảm giá cực sốc',
                'status' => 0, // ẩn
                'created_by' => 1,
                'created_at' => Carbon::now(),
            ],
        ]);
    }
}
