<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    // These two statuses were removed from the CRM, so move old leads to the closest remaining one
    public function up(): void
    {
        DB::table('leads')->where('status', 'Confirmed')->update(['status' => 'Appointment Given']);
        DB::table('leads')->where('status', 'Converted')->update(['status' => 'Closed']);
    }

    public function down(): void
    {
        // The original statuses are not recorded, so this cannot be undone
    }
};
