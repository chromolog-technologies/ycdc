<?php

namespace Tests\Feature;

use App\Models\JourneyPost;
use App\Models\User;
use Database\Seeders\JourneyPostSeeder;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class JourneyPostsTest extends TestCase
{
    use RefreshDatabase;

    private const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

    public function test_seeder_populates_journey_posts_and_public_api_orders_them(): void
    {
        $this->seed(JourneyPostSeeder::class);

        $this->assertSame(6, JourneyPost::count());
        $data = $this->getJson('/api/journey-posts')->assertOk()->json();
        $this->assertCount(6, $data);
        $this->assertSame(1, $data[0]['sort_order']);

        JourneyPost::where('sort_order', 6)->update(['active' => false]);
        $this->assertCount(5, $this->getJson('/api/journey-posts')->assertOk()->json());
    }

    public function test_journey_post_admin_crud_and_permissions(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);

        // Branch staff cannot open or change website content
        Sanctum::actingAs(User::where('email', 'trivandrum.rec@ycdc.com')->first());
        $this->getJson('/api/admin/journey-posts')->assertForbidden();
        $this->postJson('/api/admin/journey-posts', [])->assertForbidden();

        // Super admin creates with uploaded image
        Sanctum::actingAs(User::where('email', 'admin@ycdc.com')->first());
        $image = UploadedFile::fake()->createWithContent('insta.png', base64_decode(self::PNG));

        $id = $this->post('/api/admin/journey-posts', [
            'title' => 'New Clinic Reel',
            'alt' => 'YCDC Reel',
            'link_url' => 'https://www.instagram.com/p/example/',
            'sort_order' => 7,
            'active' => '1',
            'image' => $image,
        ], ['Accept' => 'application/json'])->assertOk()->json('data.id');

        $post = JourneyPost::find($id);
        $this->assertNotNull($post);
        $this->assertStringStartsWith('/uploads/journey/', $post->image_path);
        File::delete(public_path(ltrim($post->image_path, '/')));

        $this->putJson("/api/admin/journey-posts/{$id}", [
            'title' => 'Updated Clinic Post',
            'link_url' => 'https://www.instagram.com/ycdc_in/',
            'sort_order' => 2,
        ])->assertOk();

        $post->refresh();
        $this->assertSame('Updated Clinic Post', $post->title);
        $this->assertSame(2, $post->sort_order);

        $this->deleteJson("/api/admin/journey-posts/{$id}")->assertOk();
        $this->assertDatabaseMissing('journey_posts', ['id' => $id]);
    }
}
