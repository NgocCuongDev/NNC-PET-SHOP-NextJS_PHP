<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('setting')->insert([
            'site_name' => 'Shop Công Nghệ 24h',
            'email' => 'support@shopcongnghe24h.com',
            'phone' => '0909123456',
            'hotline' => '1800-123-456',
            'address' => '123 Đường ABC, Quận 1, TP.HCM',
            'status' => 1,
        ]);
    }
}
