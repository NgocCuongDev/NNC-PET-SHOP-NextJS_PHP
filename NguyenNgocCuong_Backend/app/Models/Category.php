<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $table = 'category';

    protected $fillable = [
        'name',
        'slug',
        'description',
        'image',
        'status',
        'parent_id',
        'created_by'
    ];

    // Quan hệ: 1 category có nhiều product
    public function products()
    {
        return $this->hasMany(Product::class, 'category_id', 'id');
    }
}
