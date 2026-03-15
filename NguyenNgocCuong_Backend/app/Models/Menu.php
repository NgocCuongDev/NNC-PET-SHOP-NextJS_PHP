<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Menu extends Model
{
    protected $table = 'menu';

    protected $fillable = [
        'name',
        'link',
        'type',
        'parent_id',
        'sort_order',
        'table_id',
        'status',
        'created_by',
        'updated_by'
    ];
}
