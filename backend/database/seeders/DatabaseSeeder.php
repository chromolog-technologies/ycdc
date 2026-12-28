<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            ClinicSeeder::class,
            RolesAndPermissionsSeeder::class,
            BeforeAfterSeeder::class,
            CareCategorySeeder::class,
            ResultArchiveSeeder::class,
            JourneyPostSeeder::class,
        ]);
    }
}
