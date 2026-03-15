<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Order;
use App\Models\Product;
use App\Models\OrderDetailAttribute;

class OrderDetail extends Model
{
    protected $table = 'orderdetail';

    // 🎯 TẮT TIMESTAMPS (vì bảng không có created_at, updated_at)
    public $timestamps = false;
    
    protected $fillable = [
        'order_id', 'product_id', 'product_name', 'price', 'image',
        'qty', 'amount', 'discount', 'variant', 'created_at', 'updated_at' // 🎯 THÊM 'image' VÀO FILLABLE
    ];

    public function order()
    {
        return $this->belongsTo(Order::class, 'order_id');
    }

    // 🎯 THÊM: relationship với product để lấy hình ảnh
    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id')->withDefault([
            'thumbnail' => null,
            'images' => []
        ]);
    }

    public function attributes()
    {
        return $this->hasMany(OrderDetailAttribute::class, 'orderdetail_id');
    }

    // 🎯 ACCESSOR ĐỂ LẤY URL ẢNH ĐẦY ĐỦ - FIX LẠI
    public function getImageUrlAttribute()
    {
        // Ưu tiên ảnh từ order detail
        if ($this->image) {
            // Nếu đã là URL đầy đủ
            if (strpos($this->image, 'http') === 0) {
                return $this->image;
            }
            
            // 🎯 FIX: KHÔNG THÊM 'storage/' VÌ ẢNH ĐÃ LÀ 'uploads/...'
            if (strpos($this->image, 'uploads/') === 0) {
                return asset($this->image);
            }
            
            // Nếu là đường dẫn trong storage (hiếm khi xảy ra)
            return asset('storage/' . $this->image);
        }
        
        // Fallback: lấy ảnh từ product
        if ($this->product && $this->product->thumbnail) {
            return $this->getProductImageUrl($this->product);
        }
        
        return asset('images/placeholder.png');
    }

    // 🎯 ACCESSOR ĐỂ LẤY ẢNH PRODUCT (tương thích ngược)
    public function getProductImageAttribute()
    {
        return $this->image_url;
    }

    // 🎯 THÊM HÀM LẤY ẢNH TỪ PRODUCT
    private function getProductImageUrl($product)
    {
        if ($product->thumbnail) {
            if (strpos($product->thumbnail, 'http') === 0) {
                return $product->thumbnail;
            }
            if (strpos($product->thumbnail, 'uploads/') === 0) {
                return asset($product->thumbnail);
            }
            return asset('uploads/products/' . $product->thumbnail);
        }

        // Xử lý images JSON nếu có
        if ($product->images) {
            $images = json_decode($product->images, true);
            if (is_array($images) && count($images) > 0 && isset($images[0]['image'])) {
                $firstImage = $images[0]['image'];
                if (strpos($firstImage, 'http') === 0) {
                    return $firstImage;
                }
                if (strpos($firstImage, 'uploads/') === 0) {
                    return asset($firstImage);
                }
                return asset('uploads/products/' . $firstImage);
            }
        }

        return asset('images/placeholder.png');
    }
}