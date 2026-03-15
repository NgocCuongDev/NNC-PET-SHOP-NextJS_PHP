<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $table = 'order'; // 🎯 Sửa thành tên bảng thực tế

    protected $fillable = [
        'user_id', 'name', 'email', 'phone', 'address', 
        'note', 'status', 'created_by'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function details()
    {
        return $this->hasMany(OrderDetail::class, 'order_id');
    }

    // 🎯 SỬA: Đổi tên thành orderdetails() để khớp với code
    public function orderdetails()
    {
        return $this->hasMany(OrderDetail::class, 'order_id');
    }
}