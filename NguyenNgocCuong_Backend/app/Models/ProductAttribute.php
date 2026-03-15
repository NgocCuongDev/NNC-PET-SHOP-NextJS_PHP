<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductAttribute extends Model
{
   protected $table = 'product_attribute';

   protected $fillable = ['product_id', 'attribute_id', 'value'];

   // 🔗 Quan hệ: thuộc tính này thuộc về sản phẩm nào
   public function product()
   {
      return $this->belongsTo(Product::class, 'product_id');
   }

   // 🔗 Quan hệ: thuộc tính này gắn với attribute nào (Màu sắc, Kích thước…)
   public function attribute()
   {
      return $this->belongsTo(Attribute::class, 'attribute_id');
   }
}
