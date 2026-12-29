<?php

namespace Tests\Feature;

use App\Models\CareCategory;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\CareCategorySeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CareCategoriesTest extends TestCase
{
    use RefreshDatabase;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    public function test_seeder_populates_four_care_categories_and_public_api_orders_them(): void
    {
        $this->seed(CareCategorySeeder::class);

        $this->assertSame(4, CareCategory::count());
        $data = $this->getJson('/api/care-categories')->assertOk()->json();
        $this->assertCount(4, $data);
        $this->assertSame(['skin', 'hair', 'laser', 'aesthetics'], array_column($data, 'id'));
        $this->assertCount(4, $data[0]['services']);

        // Inactive categories are hidden from the public API
        CareCategory::where('id', 'aesthetics')->update(['active' => false]);
        $this->assertCount(3, $this->getJson('/api/care-categories')->assertOk()->json());
    }

    public function test_care_category_admin_crud_and_permissions(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        // Branch staff cannot open or change website content
        Sanctum::actingAs(User::where('email', 'trivandrum.rec@ycdc.com')->first());
        $this->getJson('/api/admin/care-categories')->assertForbidden();
        $this->postJson('/api/admin/care-categories', [])->assertForbidden();

        // Super admin can create, update, and delete
        Sanctum::actingAs(User::where('email', 'admin@ycdc.com')->first());
        $image = UploadedFile::fake()->createWithContent('care.png', base64_decode(self::PNG));

        $this->post('/api/admin/care-categories', [
            'id' => 'pediatric-derm',
            'tab_label' => 'Pediatric Dermatology',
            'protocol_title' => 'Pediatric Care',
            'protocol_desc' => 'Gentle skin care for children.',
            'sort_order' => 5,
            'active' => '1',
            'services' => json_encode([
                ['title' => 'Eczema Care', 'desc' => 'Safe barrier therapy.', 'serviceId' => 'eczema'],
            ]),
            'image' => $image,
        ], ['Accept' => 'application/json'])->assertOk();

        $cat = CareCategory::find('pediatric-derm');
        $this->assertNotNull($cat);
        $this->assertStringStartsWith('/uploads/care-categories/', $cat->protocol_image);
        $this->assertCount(1, $cat->services);
        File::delete(public_path(ltrim($cat->protocol_image, '/')));

        $this->putJson('/api/admin/care-categories/pediatric-derm', [
            'tab_label' => 'Kids Dermatology',
            'protocol_title' => 'Pediatric Skin Protocol',
            'protocol_desc' => 'Updated description.',
            'services' => [
                ['title' => 'Birthmark Eval', 'desc' => 'Clinical assessment.', 'serviceId' => ''],
                ['title' => 'Rash Protocol', 'desc' => 'Targeted soothing care.', 'serviceId' => ''],
            ],
        ])->assertOk();

        $cat->refresh();
        $this->assertSame('Kids Dermatology', $cat->tab_label);
        $this->assertCount(2, $cat->services);

        $this->deleteJson('/api/admin/care-categories/pediatric-derm')->assertOk();
        $this->assertDatabaseMissing('care_categories', ['id' => 'pediatric-derm']);
    }

    public function test_services_allow_omitting_and_hide_duration_and_price(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        Sanctum::actingAs(User::where('email', 'admin@ycdc.com')->first());

        $this->postJson('/api/admin/services', [
            'id' => 'no-price-service',
            'category' => 'skin',
            'category_name' => 'Clinical Dermatology',
            'name' => 'Consultation Peel',
            'description' => 'Tailored dermatological peel.',
            'science' => 'Controlled epidermal turnover.',
            'treats' => 'Dullness',
        ])->assertOk();

        $publicList = $this->getJson('/api/services')->assertOk()->json();
        $this->assertCount(1, $publicList);
        $this->assertArrayNotHasKey('duration', $publicList[0]);
        $this->assertArrayNotHasKey('price_range', $publicList[0]);
        $this->assertNull(Service::find('no-price-service')->duration);
        $this->assertNull(Service::find('no-price-service')->price_range);
    }
}
