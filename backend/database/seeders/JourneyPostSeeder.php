<?php

namespace Database\Seeders;

use App\Models\JourneyPost;
use Illuminate\Database\Seeder;

class JourneyPostSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $posts = [
            [
                'title' => 'Expert Clinical Consultation & Diagnosis',
                'alt' => 'YCDC Dermatologist in Consultation',
                'image_path' => '/journey_doc_office.jpg',
                'link_url' => 'https://www.instagram.com/ycdc_in/',
                'sort_order' => 1,
                'active' => true,
            ],
            [
                'title' => 'YCDC Luxury Clinic Lounge',
                'alt' => 'YCDC Clinic Reception Lounge',
                'image_path' => '/ycdc_3d_render_main_reception.jpg',
                'link_url' => 'https://www.instagram.com/ycdc_in/',
                'sort_order' => 2,
                'active' => true,
            ],
            [
                'title' => 'Advanced Rejuvenation Treatments',
                'alt' => 'Cosmetic Skin Treatment',
                'image_path' => '/facial_aesthetic_treatment.jpg',
                'link_url' => 'https://www.instagram.com/ycdc_in/',
                'sort_order' => 3,
                'active' => true,
            ],
            [
                'title' => 'Medical Leadership & Clinical Team',
                'alt' => 'Dr. Maya at YCDC',
                'image_path' => '/doctor_maya.png',
                'link_url' => 'https://www.instagram.com/ycdc_in/',
                'sort_order' => 4,
                'active' => true,
            ],
            [
                'title' => 'State-of-the-Art Treatment Suites',
                'alt' => 'YCDC Treatment Suite',
                'image_path' => '/luxury_treatment_suite.jpg',
                'link_url' => 'https://www.instagram.com/ycdc_in/',
                'sort_order' => 5,
                'active' => true,
            ],
            [
                'title' => 'Healthy Skin, Happier You',
                'alt' => 'Radiant Skin Patient Care',
                'image_path' => '/banner_radiant_skin.jpg',
                'link_url' => 'https://www.instagram.com/ycdc_in/',
                'sort_order' => 6,
                'active' => true,
            ],
        ];

        foreach ($posts as $post) {
            JourneyPost::firstOrCreate(['title' => $post['title']], $post);
        }
    }
}
