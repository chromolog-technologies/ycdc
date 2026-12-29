<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    // 1x1 transparent PNG
    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function leadPayload(array $extra = []): array
    {
        return array_merge([
            'patient_name' => 'Test Patient',
            'patient_phone' => '9999999999',
            'branch' => 'Pattom, Trivandrum',
            'type' => 'Online Consultation',
        ], $extra);
    }

    public function test_public_lead_rejects_php_upload(): void
    {
        Storage::fake('local');
        $shell = UploadedFile::fake()->createWithContent('shell.php', '<?php system($_GET["c"]);');

        $this->postJson('/api/leads', $this->leadPayload(['photo_attached' => $shell]))
            ->assertStatus(422);

        $this->assertDatabaseCount('leads', 0);
        $this->assertDirectoryDoesNotExist(public_path('uploads/leads'));
    }

    public function test_lead_photo_is_private_and_served_only_with_signature(): void
    {
        Storage::fake('local');
        $photo = UploadedFile::fake()->createWithContent('face.png', base64_decode(self::PNG));

        $this->postJson('/api/leads', $this->leadPayload(['photo_attached' => $photo]))
            ->assertCreated();

        $stored = Lead::first()->getRawOriginal('photo_attached');
        $this->assertStringEndsWith('.png', $stored);
        Storage::disk('local')->assertExists(Lead::PHOTO_DIR . '/' . $stored);

        // Unsigned direct link is refused
        $this->get('/uploads/leads/' . $stored)->assertForbidden();

        // The admin API hands out a signed link that the portal appends to /uploads/leads/
        Sanctum::actingAs(User::where('email', 'trivandrum.rec@ycdc.com')->first());
        $signed = $this->getJson('/api/admin/leads')->json('0.photo_attached');
        $this->assertStringStartsWith($stored . '?expires=', $signed);

        $this->get('/uploads/leads/' . $signed)->assertOk();
    }

    public function test_branch_staff_can_use_leads_but_not_website_content(): void
    {
        $modules = ['doctors', 'testimonials', 'services', 'gallery', 'blogs', 'case-studies', 'care-categories', 'result-archives', 'journey-posts', 'seo', 'users'];

        foreach (['trivandrum.admin', 'bangalore.admin', 'trivandrum.rec', 'bangalore.rec'] as $name) {
            $staff = User::where('email', "{$name}@ycdc.com")->first();
            // Live branch admins were created with every permission; that must not open content either
            if ($staff->hasRole('branch-admin')) {
                $staff->roles->first()->syncPermissions(\Spatie\Permission\Models\Permission::all());
            }
            Sanctum::actingAs($staff->fresh());

            $this->getJson('/api/admin/leads')->assertOk();
            foreach ($modules as $module) {
                $this->getJson("/api/admin/{$module}")->assertForbidden();
                $this->putJson("/api/admin/{$module}/1", [])->assertForbidden();
                if ($module !== 'seo') {
                    $this->postJson("/api/admin/{$module}", [])->assertForbidden();
                    $this->deleteJson("/api/admin/{$module}/1")->assertForbidden();
                }
            }
        }
    }

    public function test_super_admin_can_manage_website_content(): void
    {
        Sanctum::actingAs(User::where('email', 'admin@ycdc.com')->first());

        foreach (['doctors', 'testimonials', 'services', 'gallery', 'blogs', 'case-studies', 'care-categories', 'result-archives', 'journey-posts', 'seo', 'users'] as $module) {
            $this->getJson("/api/admin/{$module}")->assertOk();
        }
        $this->postJson('/api/admin/testimonials', ['name' => 'A Patient', 'rating' => 5, 'text' => 'Great care'])->assertOk();
    }

    public function test_debug_reset_and_missing_seo_routes_are_gone(): void
    {
        Sanctum::actingAs(User::where('email', 'admin@ycdc.com')->first());

        $this->postJson('/api/leads/reset')->assertNotFound();
        $this->postJson('/api/admin/seo', [])->assertStatus(405);
        $this->deleteJson('/api/admin/seo/1')->assertStatus(405);
    }

    public function test_api_login_is_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['email' => 'admin@ycdc.com', 'password' => 'wrong'])->assertStatus(401);
        }

        $this->postJson('/api/login', ['email' => 'admin@ycdc.com', 'password' => 'wrong'])->assertStatus(429);
    }

    public function test_seeder_does_not_use_default_passwords(): void
    {
        $this->postJson('/api/login', ['email' => 'admin@ycdc.com', 'password' => 'password'])->assertStatus(401);
    }

    public function test_legacy_blade_admin_routes_are_removed(): void
    {
        $this->get('/admin/login')->assertNotFound();
        $this->get('/admin/dashboard')->assertNotFound();
    }
}
