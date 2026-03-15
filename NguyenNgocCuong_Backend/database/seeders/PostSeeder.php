<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

class PostSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();

        DB::table('post')->insert([
            [
                'topic_id' => 1,
                'title' => 'Giới thiệu công ty',
                'slug' => Str::slug('Giới thiệu công ty'),
                'image' => 'uploads/posts/about.jpg',
                'content' => 'Nội dung giới thiệu về công ty và sứ mệnh phát triển.',
                'description' => 'Trang giới thiệu công ty',
                'created_at' => $now,
                'post_type' => 'page',
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'topic_id' => 2,
                'title' => 'Khuyến mãi tháng 9',
                'slug' => Str::slug('Khuyến mãi tháng 9'),
                'image' => 'uploads/posts/promo-sep.jpg',
                'content' => 'Chi tiết chương trình khuyến mãi hấp dẫn trong tháng 9.',
                'description' => 'Bài viết khuyến mãi',
                'created_at' => $now,
                'post_type' => 'post',
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'topic_id' => 3,
                'title' => 'Tin tức công nghệ mới',
                'slug' => Str::slug('Tin tức công nghệ mới'),
                'image' => 'uploads/posts/tech-news.jpg',
                'content' => 'Cập nhật xu hướng công nghệ mới nhất trên thế giới.',
                'description' => 'Bài viết tin tức',
                'created_at' => $now,
                'post_type' => 'post',
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
        ]);
    }
}
