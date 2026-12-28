<?php

namespace Database\Seeders;

use App\Models\ResultArchive;
use Illuminate\Database\Seeder;

class ResultArchiveSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $archives = [
            [
                'id' => 'hair-restoration-archive',
                'badge' => 'Hair Restoration Archive',
                'title' => 'Hairline & Follicular',
                'title_highlight' => 'Outcomes',
                'description' => 'Verified clinical cases exhibiting post-procedure hairline density improvement and natural growth angles.',
                'sort_order' => 1,
                'active' => true,
                'images' => [
                    ['path' => '/hair_before.png', 'alt' => 'Hairline transformation 1', 'caption' => ''],
                    ['path' => '/hair_after.png', 'alt' => 'Hairline transformation 2', 'caption' => ''],
                    ['path' => '/gfc_before.jpg', 'alt' => 'Hairline transformation 3', 'caption' => ''],
                    ['path' => '/gfc_after.jpg', 'alt' => 'Hairline transformation 4', 'caption' => ''],
                    ['path' => '/hair_treatment_premium.png', 'alt' => 'Hairline transformation 5', 'caption' => ''],
                    ['path' => '/clinic_lobby_premium.png', 'alt' => 'Hairline transformation 6', 'caption' => ''],
                ],
            ],
            [
                'id' => 'skin-trichology-evidence',
                'badge' => 'Skin & Trichology Evidence',
                'title' => 'Crown Density &',
                'title_highlight' => 'Skin Texture Transformations',
                'description' => 'Clinical documentation demonstrating vertex coverage and acne scar remodeling protocols.',
                'sort_order' => 2,
                'active' => true,
                'images' => [
                    ['path' => '/hair_after.png', 'alt' => 'Clinical transformation 1', 'caption' => ''],
                    ['path' => '/acne_after.png', 'alt' => 'Clinical transformation 2', 'caption' => ''],
                    ['path' => '/gfc_after.jpg', 'alt' => 'Clinical transformation 3', 'caption' => ''],
                    ['path' => '/skin_treatment_premium.png', 'alt' => 'Clinical transformation 4', 'caption' => ''],
                    ['path' => '/laser_treatment_premium.png', 'alt' => 'Clinical transformation 5', 'caption' => ''],
                ],
            ],
        ];

        foreach ($archives as $archive) {
            ResultArchive::firstOrCreate(['id' => $archive['id']], $archive);
        }
    }
}
