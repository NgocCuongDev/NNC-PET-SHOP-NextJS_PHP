<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;

use Illuminate\Database\Eloquent\Model;

class Banner extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'image',
        'link',
        'position',
        'sort_order',
        'description',
        'status',
        'created_by'
    ];
    protected $table = 'banners';
}
