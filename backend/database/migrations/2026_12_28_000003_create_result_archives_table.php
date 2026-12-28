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
        Schema::create('result_archives', function (Blueprint $table) {
            $table->string('id')->primary(); // slug key like 'hair-restoration-archive'
            $table->string('badge');
            $table->string('title');
            $table->string('title_highlight')->nullable();
            $table->text('description')->nullable();
            $table->json('images')->nullable(); // array of { url, alt?, caption? }
            $table->integer('sort_order')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('result_archives');
    }
};
