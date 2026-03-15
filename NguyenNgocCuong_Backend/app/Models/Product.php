<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $table = 'product';

    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'thumbnail',
        'content',
        'description',
        'price_buy',
        'price',
        'status',
        'created_by',
        'updated_by',
    ];
    

    // Quan hệ với Category
    public function category()
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    // Quan hệ với nhiều ảnh
    public function images()
    {
        return $this->hasMany(ProductImage::class, 'product_id');
    }

    // Quan hệ với nhiều thuộc tính

    public function attributes()
    {
        return $this->hasMany(ProductAttribute::class);
    }

    // Quan hệ với khuyến mãi
    public function sales()
    {
        return $this->hasMany(ProductSale::class, 'product_id');
    }

    // Nếu muốn lấy khuyến mãi hiện tại (active)
    public function activeSale()
    {
        return $this->hasOne(ProductSale::class, 'product_id')
            ->where('status', 1)
            ->where('date_begin', '<=', now())
            ->where('date_end', '>=', now());
    }

    // 🔗 Quan hệ: 1 sản phẩm có nhiều record tồn kho
    public function stores()
    {
        return $this->hasMany(ProductStore::class, 'product_id');
    }

    
}
