<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('user')->insert([
            [
                'name' => 'Quản Trị Viên',
                'email' => 'admin@example.com',
                'phone' => '0909000000',
                'username' => 'admin',
                'password' => Hash::make('123456'), // bcrypt password
                'roles' => 'admin',
                'avatar' => 'uploads/users/admin.png',
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'name' => 'Nguyễn Văn A',
                'email' => 'nguyenvana@example.com',
                'phone' => '0909111222',
                'username' => 'nguyenvana',
                'password' => Hash::make('123456'),
                'roles' => 'customer',
                'avatar' => 'uploads/users/user1.png',
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
            [
                'name' => 'Trần Thị B',
                'email' => 'tranthib@example.com',
                'phone' => '0909222333',
                'username' => 'tranthib',
                'password' => Hash::make('123456'),
                'roles' => 'customer',
                'avatar' => 'uploads/users/user2.png',
                'created_at' => Carbon::now(),
                'created_by' => 1,
                'updated_at' => null,
                'updated_by' => null,
                'status' => 1,
            ],
        ]);
    }
}
