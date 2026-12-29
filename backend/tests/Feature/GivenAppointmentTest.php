<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GivenAppointmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_can_give_an_appointment_without_losing_the_requested_slot(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
        Sanctum::actingAs(User::where('email', 'trivandrum.rec@ycdc.com')->first());
        $lead = Lead::create([
            'patient_name' => 'Patient', 'patient_phone' => '9999999999', 'branch' => 'Pattom, Trivandrum',
            'type' => 'Appointment', 'status' => 'Pending', 'preferred_date' => '2026-12-30', 'preferred_time' => '05:30 PM',
        ]);
        $url = "/api/admin/leads/{$lead->id}/crm";

        $this->putJson($url, ['status' => 'Appointment Given', 'appointment_date' => '2026-12-31'])
            ->assertStatus(422)->assertJsonValidationErrors('appointment_time');
        $this->putJson($url, ['appointment_date' => '2026-12-31', 'appointment_time' => 'evening'])->assertStatus(422);

        $this->putJson($url, ['status' => 'Appointment Given', 'appointment_date' => '2026-12-31', 'appointment_time' => '10:30 AM'])
            ->assertOk()
            ->assertJsonPath('data.status', 'Appointment Given')
            ->assertJsonPath('data.appointment_date', '2026-12-31')
            ->assertJsonPath('data.appointment_time', '10:30 AM')
            ->assertJsonPath('data.preferred_time', '05:30 PM');

        // The public form cannot set a given slot
        $this->postJson('/api/leads', [
            'patient_name' => 'Web', 'patient_phone' => '9999999999', 'branch' => 'Pattom, Trivandrum',
            'type' => 'Appointment', 'appointment_date' => '2026-12-31', 'appointment_time' => '10:30 AM',
        ])->assertCreated();
        $this->assertNull(Lead::latest('id')->first()->appointment_date);
    }
}
