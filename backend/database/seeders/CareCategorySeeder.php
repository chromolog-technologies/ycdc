<?php

namespace Database\Seeders;

use App\Models\CareCategory;
use Illuminate\Database\Seeder;

class CareCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'id' => 'skin',
                'tab_label' => 'Clinical Dermatology',
                'protocol_title' => 'Clinical Dermatology',
                'protocol_desc' => 'Evidence-based therapies for healthy, clear, and resilient skin.',
                'protocol_image' => '/skin_treatment_premium.png',
                'sort_order' => 1,
                'active' => true,
                'services' => [
                    [
                        'title' => 'Advanced Acne & Scar Revision',
                        'desc' => 'Targeted laser and RF therapies to calm active acne and smooth deep scar tissue.',
                        'serviceId' => 'acne',
                    ],
                    [
                        'title' => 'Medical Chemical Peels',
                        'desc' => 'Clinical-strength formulation resurfacing to clarify texture and restore luminosity.',
                        'serviceId' => 'peels',
                    ],
                    [
                        'title' => 'Dermatological Microdermabrasion',
                        'desc' => 'Gentle mechanical exfoliation to eliminate cellular debris and refine skin grain.',
                        'serviceId' => 'microdermabrasion',
                    ],
                    [
                        'title' => 'Eczema & Psoriasis Protocols',
                        'desc' => 'Systemic evaluation and targeted clinical plans for chronic inflammatory disorders.',
                        'serviceId' => 'eczema',
                    ],
                ],
            ],
            [
                'id' => 'hair',
                'tab_label' => 'Hair & Scalp Restoration',
                'protocol_title' => 'Hair & Scalp Restoration',
                'protocol_desc' => 'Precision microsurgery and autologous bio-therapies for hair longevity.',
                'protocol_image' => '/hair_treatment_premium.png',
                'sort_order' => 2,
                'active' => true,
                'services' => [
                    [
                        'title' => 'Advanced FUE Hairline & Density Restoration',
                        'desc' => 'Follicular unit extraction for permanent, natural density hairline design.',
                        'serviceId' => 'fue-hair-transplant',
                    ],
                    [
                        'title' => 'Autologous Growth Factor Scalp Rejuvenation (GFC)',
                        'desc' => 'High-concentration platelet bio-therapy targeting follicular root strength.',
                        'serviceId' => 'gfc-therapy',
                    ],
                    [
                        'title' => 'Digital Scalp Trichoscopy Examination',
                        'desc' => 'High-magnification microscopic scalp analysis to map density and follicle health.',
                        'serviceId' => 'trichoscopy',
                    ],
                    [
                        'title' => 'Alopecia Areata Clinical Protocols',
                        'desc' => 'Targeted intralesional and systemic clinical therapies for rapid hair regrowth.',
                        'serviceId' => 'alopecia',
                    ],
                ],
            ],
            [
                'id' => 'laser',
                'tab_label' => 'Advanced Laser Therapies',
                'protocol_title' => 'Advanced Laser Therapies',
                'protocol_desc' => 'US-FDA approved laser systems delivering precise, safe rejuvenation.',
                'protocol_image' => '/laser_suite_clinical.jpg',
                'sort_order' => 3,
                'active' => true,
                'services' => [
                    [
                        'title' => 'RevLite Q-Switched Laser Toning',
                        'desc' => 'Dual-wavelength photoacoustic pulses to clear deep melasma and sun pigmentation.',
                        'serviceId' => 'revlite-laser',
                    ],
                    [
                        'title' => 'ResurFX Fractional Non-Ablative Laser',
                        'desc' => 'Deep dermal collagen remodelling to smooth surgical scars and fine lines.',
                        'serviceId' => 'resurfx-laser',
                    ],
                    [
                        'title' => 'Advanced Triple-Wavelength Laser Hair Reduction',
                        'desc' => 'Advanced contact cooling technology for permanent hair reduction across Indian skin.',
                        'serviceId' => 'laser-hair-removal',
                    ],
                    [
                        'title' => 'Vascular Laser for Rosacea & Angiomas',
                        'desc' => 'Specific light absorption to collapse dilated facial capillaries safely.',
                        'serviceId' => 'vascular-laser',
                    ],
                ],
            ],
            [
                'id' => 'aesthetics',
                'tab_label' => 'Aesthetic Cosmetology',
                'protocol_title' => 'Aesthetic Cosmetology',
                'protocol_desc' => 'Refined anti-aging and facial contouring tailored to natural facial balance.',
                'protocol_image' => '/facial_aesthetic_treatment.jpg',
                'sort_order' => 4,
                'active' => true,
                'services' => [
                    [
                        'title' => 'Advanced Anti-Aging & Wrinkle Correction',
                        'desc' => 'Targeted neuromodulator therapies to soften dynamic forehead and eye lines.',
                        'serviceId' => 'anti-aging',
                    ],
                    [
                        'title' => 'Hyaluronic Dermal Volume Restructuring',
                        'desc' => 'Restores youthful mid-face contour, cheek fullness, and structural harmony.',
                        'serviceId' => 'dermal-fillers',
                    ],
                    [
                        'title' => 'Medical Hydration & Radiance Infusion',
                        'desc' => 'Multi-step ultrasound active serum infusion and oxygenation for healthy glow.',
                        'serviceId' => 'hydra-glow',
                    ],
                    [
                        'title' => 'Double Chin Lipolysis & Jawline Sculpting',
                        'desc' => 'Non-invasive submental contouring to sculpt a defined cervical profile.',
                        'serviceId' => 'lipolysis',
                    ],
                ],
            ],
        ];

        foreach ($categories as $category) {
            CareCategory::firstOrCreate(['id' => $category['id']], $category);
        }
    }
}
