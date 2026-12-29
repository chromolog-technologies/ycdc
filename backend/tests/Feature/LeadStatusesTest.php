<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeadStatusesTest extends TestCase
{
    use RefreshDatabase;

    private function lead(string $status): Lead
    {
        return Lead::create([
            'patient_name' => 'Patient',
            'patient_phone' => '9999999999',
            'branch' => 'Pattom, Trivandrum',
            'type' => 'Appointment',
            'status' => $status,
        ]);
    }

    public function test_retired_statuses_are_rejected(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        Sanctum::actingAs(User::where('email', 'trivandrum.rec@ycdc.com')->first());
        $lead = $this->lead('Pending');

        foreach (['Confirmed', 'Converted'] as $status) {
            $this->putJson("/api/admin/leads/{$lead->id}/status", ['status' => $status])->assertStatus(422);
        }
        foreach (Lead::STATUSES as $status) {
            $this->putJson("/api/admin/leads/{$lead->id}/status", ['status' => $status])->assertOk();
        }
    }

    public function test_migration_moves_old_leads_to_remaining_statuses(): void
    {
        $confirmed = $this->lead('Confirmed');
        $converted = $this->lead('Converted');
        $pending = $this->lead('Pending');

        (require database_path('migrations/2026_12_29_000001_retire_confirmed_and_converted_lead_statuses.php'))->up();

        $this->assertSame('Appointment Given', $confirmed->fresh()->status);
        $this->assertSame('Closed', $converted->fresh()->status);
        $this->assertSame('Pending', $pending->fresh()->status);
    }
}
