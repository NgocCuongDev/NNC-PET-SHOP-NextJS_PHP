<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class ProductSale extends Model
{
    protected $table='product_sale';
    use HasFactory;

    protected $fillable = [
        'name',
        'product_id',
        'price_sale',
        'date_begin',
        'date_end',
        'created_by',
        'updated_by',
        'status',
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }

    // Kiểm tra khuyến mãi còn hiệu lực
    public function isActive()
    {
        $now = now();
        return $this->status == 1 && $this->date_begin <= $now && $this->date_end >= $now;
    }

    public function attributes()
    {
        // Nếu muốn lấy attributes của sản phẩm qua relationship
        return $this->hasManyThrough(
            ProductAttribute::class,
            Product::class,
            'id', // Foreign key on Product table
            'product_id', // Foreign key on ProductAttribute table
            'product_id', // Local key on ProductSale table
            'id' // Local key on Product table
        );
        
        // HOẶC đơn giản hơn - xóa relationship này nếu không cần
        // return $this->product->attributes();
    }
}
