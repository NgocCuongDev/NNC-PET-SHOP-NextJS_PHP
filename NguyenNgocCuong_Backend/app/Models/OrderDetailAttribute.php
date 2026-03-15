<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderDetailAttribute extends Model
{
    protected $table = 'orderdetail_attribute';
    // 🎯 TẮT TIMESTAMPS nếu bảng không có created_at, updated_at
    public $timestamps = false;

    protected $fillable = [
        'orderdetail_id',
        'product_attribute_id',
        'attribute_id',
        'attribute_name',
        'attribute_value'
    ];

    public function orderDetail()
    {
        return $this->belongsTo(OrderDetail::class, 'orderdetail_id');
    }

    public function attribute()
    {
        return $this->belongsTo(Attribute::class);
    }

    public function productAttribute()
    {
        return $this->belongsTo(ProductAttribute::class);
    }
}
