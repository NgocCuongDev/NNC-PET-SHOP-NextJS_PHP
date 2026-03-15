<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attribute extends Model
{
    protected $table = 'attribute';
    protected $fillable = ['name'];
    

    // 🔗 Quan hệ: 1 attribute có nhiều product_attribute
    public function productAttributes()
    {
        return $this->hasMany(ProductAttribute::class, 'attribute_id');
    }
    public $timestamps = false; // 🚀 tắt created_at, updated_at
}
