<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('price_range')->nullable()->change();
        });

        // Clear legacy timing and price values from existing treatment records
        DB::table('services')->update([
            'duration' => null,
            'price_range' => null,
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('services')->whereNull('price_range')->update([
            'price_range' => '',
        ]);

        Schema::table('services', function (Blueprint $table) {
            $table->string('price_range')->nullable(false)->change();
        });
    }
};
