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
        Schema::create('product_sale', function (Blueprint $table) {
            $table->id(); // unsignedBigInteger, primary key, auto increment
            $table->string('name')->nullable(false);
            $table->unsignedInteger('product_id')->nullable(false);
            $table->decimal('price_sale', 15, 2)->nullable(false);
            $table->dateTime('date_begin')->nullable(false);
            $table->dateTime('date_end')->nullable(false);
            $table->dateTime('created_at')->nullable(false);
            $table->unsignedInteger('created_by')->default(1);
            $table->dateTime('updated_at')->nullable();
            $table->unsignedInteger('updated_by')->nullable();
            $table->unsignedTinyInteger('status')->default(1);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_sale');
    }
};
