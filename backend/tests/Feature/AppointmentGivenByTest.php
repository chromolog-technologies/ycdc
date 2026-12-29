<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AppointmentGivenByTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    private function actAs(string $name): void
    {
        Sanctum::actingAs(User::where('email', "{$name}@ycdc.com")->first());
    }

    private function lead(string $branch): Lead
    {
        return Lead::create([
            'patient_name' => 'Patient', 'patient_phone' => '9999999999', 'branch' => $branch,
            'type' => 'Appointment', 'status' => 'Pending',
        ]);
    }

    public function test_the_staff_member_who_gives_the_appointment_is_recorded_for_both_branches(): void
    {
        $slot = ['status' => 'Appointment Given', 'appointment_date' => '2026-12-31', 'appointment_time' => '10:30 AM'];

        foreach (['Pattom, Trivandrum' => ['trivandrum.rec', 'Trivandrum Receptionist'], 'Whitefield, Bangalore' => ['bangalore.rec', 'Bangalore Receptionist']] as $branch => [$login, $name]) {
            $lead = $this->lead($branch);
            $this->assertNull($lead->appointment_given_by);

            $this->actAs($login);
            // The name comes from the login; one sent by the browser is ignored
            $this->putJson("/api/admin/leads/{$lead->id}/crm", $slot + ['appointment_given_by' => 'Someone Else'])
                ->assertOk()->assertJsonPath('data.appointment_given_by', $name);
            $this->assertNotNull($lead->fresh()->appointment_given_at);
        }
    }

    public function test_only_a_change_to_the_appointment_changes_the_recorded_name(): void
    {
        $lead = $this->lead('Pattom, Trivandrum');
        $url = "/api/admin/leads/{$lead->id}";
        $form = [
            'patient_name' => 'Patient', 'patient_phone' => '9999999999', 'branch' => 'Pattom, Trivandrum', 'type' => 'Appointment',
            'status' => 'Appointment Given', 'appointment_date' => '2026-12-31', 'appointment_time' => '10:30 AM',
        ];

        $this->actAs('trivandrum.rec');
        $this->putJson($url, $form)->assertOk();

        // Another user edits remarks, resends the same slot, and closes the visit
        $this->actAs('trivandrum.admin');
        $this->putJson("{$url}/crm", ['notes' => 'Called'])->assertOk();
        $this->putJson($url, ['notes' => 'Edited'] + $form)->assertOk();
        $this->putJson("{$url}/status", ['status' => 'Closed'])->assertOk()
            ->assertJsonPath('data.appointment_given_by', 'Trivandrum Receptionist');

        $this->putJson($url, ['appointment_time' => '11:00 AM'] + $form)->assertOk()
            ->assertJsonPath('data.appointment_given_by', 'Trivandrum Branch Admin');

        // Taking the appointment back clears the name
        $this->putJson($url, ['status' => 'Pending', 'appointment_date' => null, 'appointment_time' => null] + $form)->assertOk()
            ->assertJsonPath('data.appointment_given_by', null);
    }
}
