<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // The staff name is copied, so the record survives when that account is deleted
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->string('appointment_given_by')->nullable()->after('appointment_time');
            $table->timestamp('appointment_given_at')->nullable()->after('appointment_given_by');
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn(['appointment_given_by', 'appointment_given_at']);
        });
    }
};
