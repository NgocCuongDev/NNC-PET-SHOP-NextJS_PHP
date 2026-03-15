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
        Schema::create('post', function (Blueprint $table) {
            $table->id(); // unsignedBigInteger, primary key, auto increment
            $table->unsignedInteger('topic_id')->nullable();
            $table->string('title')->nullable(false);
            $table->string('slug')->nullable(false);
            $table->string('image')->nullable(false);
            $table->longText('content')->nullable(false);
            $table->tinyText('description')->nullable();
            $table->dateTime('created_at')->nullable(false);
            $table->enum('post_type', ['post', 'page'])->default('post');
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
        Schema::dropIfExists('post');
    }
};
