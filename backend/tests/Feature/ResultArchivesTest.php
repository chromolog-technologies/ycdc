<?php

namespace Tests\Feature;

use App\Models\ResultArchive;
use App\Models\User;
use Database\Seeders\ResultArchiveSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ResultArchivesTest extends TestCase
{
    use RefreshDatabase;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    public function test_seeder_populates_both_archives_and_public_api_orders_them(): void
    {
        $this->seed(ResultArchiveSeeder::class);

        $this->assertSame(2, ResultArchive::count());
        $data = $this->getJson('/api/result-archives')->assertOk()->json();
        $this->assertCount(2, $data);
        $this->assertSame(['hair-restoration-archive', 'skin-trichology-evidence'], array_column($data, 'id'));
        $this->assertCount(6, $data[0]['images']);
        $this->assertCount(5, $data[1]['images']);

        ResultArchive::where('id', 'skin-trichology-evidence')->update(['active' => false]);
        $this->assertCount(1, $this->getJson('/api/result-archives')->assertOk()->json());
    }

    public function test_result_archive_admin_crud_uploads_captions_and_permissions(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        // Branch staff cannot open or change website content
        Sanctum::actingAs(User::where('email', 'trivandrum.rec@ycdc.com')->first());
        $this->getJson('/api/admin/result-archives')->assertForbidden();
        $this->postJson('/api/admin/result-archives', [])->assertForbidden();

        // Super admin creates archive with uploaded photo and existing path + analysis caption
        Sanctum::actingAs(User::where('email', 'admin@ycdc.com')->first());
        $image = UploadedFile::fake()->createWithContent('outcome.png', base64_decode(self::PNG));

        $this->post('/api/admin/result-archives', [
            'id' => 'laser-scar-archive',
            'badge' => 'Laser Evidence',
            'title' => 'Scar Remodeling',
            'title_highlight' => 'Outcomes',
            'description' => 'Initial clinical analysis.',
            'sort_order' => 3,
            'active' => '1',
            'images' => json_encode([
                ['path' => '/acne_after.png', 'alt' => 'Scar case 1', 'caption' => 'After 4 sessions'],
            ]),
            'new_images' => [$image],
        ], ['Accept' => 'application/json'])->assertOk();

        $archive = ResultArchive::find('laser-scar-archive');
        $this->assertNotNull($archive);
        $this->assertCount(2, $archive->images);
        $uploadedPath = $archive->images[1]['path'];
        $this->assertStringStartsWith('/uploads/result-archives/', $uploadedPath);
        File::delete(public_path(ltrim($uploadedPath, '/')));

        // Update description/analysis and caption
        $this->putJson('/api/admin/result-archives/laser-scar-archive', [
            'badge' => 'Laser Archive',
            'title' => 'Acne Scar',
            'title_highlight' => 'Results',
            'description' => 'Updated clinical analysis notes.',
            'images' => [
                ['path' => '/acne_after.png', 'alt' => 'Updated alt', 'caption' => 'Updated analysis caption'],
            ],
        ])->assertOk();

        $archive->refresh();
        $this->assertSame('Updated clinical analysis notes.', $archive->description);
        $this->assertCount(1, $archive->images);
        $this->assertSame('Updated analysis caption', $archive->images[0]['caption']);

        $this->deleteJson('/api/admin/result-archives/laser-scar-archive')->assertOk();
        $this->assertDatabaseMissing('result_archives', ['id' => 'laser-scar-archive']);
    }
}
