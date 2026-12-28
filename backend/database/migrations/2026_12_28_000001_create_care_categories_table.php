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
        Schema::create('care_categories', function (Blueprint $table) {
            $table->string('id')->primary(); // slug key like 'skin', 'hair', 'laser', 'aesthetics'
            $table->string('tab_label');
            $table->string('protocol_title');
            $table->text('protocol_desc');
            $table->string('protocol_image')->nullable();
            $table->json('services')->nullable(); // array of { title, desc, serviceId? }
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
        Schema::dropIfExists('care_categories');
    }
};
