<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    use HasFactory;

    protected $table = 'contact';

    protected $fillable = [
        'user_id', 
        'name',
        'email', 
        'phone',
        'content',
        'reply_id',
        'created_by',
        'updated_by',
        'status'
    ];

    // 🎯 THÊM CAST CHO created_by
    protected $casts = [
        'created_by' => 'integer',
        'user_id' => 'integer',
        'status' => 'integer'
    ];

    // 🎯 GIÁ TRỊ MẶC ĐỊNH
    protected $attributes = [
        'status' => 0,
        'reply_id' => 0
    ];

    public function getStatusTextAttribute()
    {
        $statusMap = [
            0 => 'Chờ xử lý',
            1 => 'Đã phản hồi',
            2 => 'Đã giải quyết',
            3 => 'Đã đóng'
        ];
        
        return $statusMap[$this->status] ?? 'Không xác định';
    }

    public function replies()
    {
        return $this->hasMany(Contact::class, 'reply_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    // 🎯 THÊM QUAN HỆ VỚI USER (nếu có user_id)
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}