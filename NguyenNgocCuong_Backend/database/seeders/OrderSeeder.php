<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class OrderSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = Carbon::now();

        DB::table('order')->insert([
            [
                'user_id' => 1,
                'name' => 'Nguyễn Văn A',
                'email' => 'nguyenvana@example.com',
                'phone' => '0912345678',
                'address' => '123 Nguyễn Trãi, Hà Nội',
                'note' => 'Giao hàng giờ hành chính',
                'created_at' => $now,
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'user_id' => 2,
                'name' => 'Trần Thị B',
                'email' => 'tranthib@example.com',
                'phone' => '0987654321',
                'address' => '456 Lê Lợi, TP.HCM',
                'note' => 'Liên hệ trước khi giao',
                'created_at' => $now,
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'user_id' => 3,
                'name' => 'Lê Văn C',
                'email' => 'levanc@example.com',
                'phone' => '0905123456',
                'address' => '789 Quang Trung, Đà Nẵng',
                'note' => null,
                'created_at' => $now,
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 2, // ví dụ: đã xử lý
            ],
        ]);
    }
}
