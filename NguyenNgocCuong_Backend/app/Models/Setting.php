<?php
// app/Models/Setting.php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use HasFactory;

    // Tắt timestamps
    public $timestamps = false;
    
    protected $table = 'setting';

    protected $fillable = [
        'site_name',
        'email', 
        'phone',
        'hotline',
        'address',
        'status'
    ];

    protected $casts = [
        'status' => 'boolean'
    ];
}