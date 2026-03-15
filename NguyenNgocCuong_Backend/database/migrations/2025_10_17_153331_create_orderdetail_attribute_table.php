<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orderdetail_attribute', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('orderdetail_id');
            $table->unsignedInteger('product_attribute_id');
            $table->unsignedInteger('attribute_id');
            $table->string('attribute_name');
            $table->string('attribute_value');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orderdetail_attribute');
    }
};
