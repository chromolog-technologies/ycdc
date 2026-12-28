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
        Schema::table('leads', function (Blueprint $table) {
            $table->string('source')->default('Website')->after('type');
            $table->string('temperature')->default('Warm')->after('status');
            $table->date('follow_up_date')->nullable()->after('temperature');
            $table->string('assigned_to')->nullable()->after('follow_up_date');
            $table->timestamp('last_contacted_at')->nullable()->after('assigned_to');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn(['source', 'temperature', 'follow_up_date', 'assigned_to', 'last_contacted_at']);
        });
    }
};
