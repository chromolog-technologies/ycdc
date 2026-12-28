<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeadCrmTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    public function test_staff_can_log_whatsapp_and_phone_leads_and_filter_crm(): void
    {
        Sanctum::actingAs(User::where('email', 'trivandrum.rec@ycdc.com')->first());

        $waId = $this->postJson('/api/admin/leads', [
            'patient_name' => 'Ananya WA',
            'patient_phone' => '9876543210',
            'branch' => 'Pattom, Trivandrum',
            'type' => 'WhatsApp Enquiry',
            'source' => 'WhatsApp',
            'temperature' => 'Hot',
            'status' => 'Follow-up',
            'follow_up_date' => now()->toDateString(),
            'assigned_to' => 'Reception',
            'service_requested' => 'Acne Treatment',
            'notes' => 'Messaged on WhatsApp asking for slot tomorrow.',
        ])->assertOk()->json('data.id');

        $callId = $this->postJson('/api/admin/leads', [
            'patient_name' => 'Rahul Call',
            'patient_phone' => '9123456789',
            'branch' => 'Pattom, Trivandrum',
            'type' => 'Phone Call',
            'source' => 'Phone Call',
            'temperature' => 'Cold',
            'status' => 'Pending',
            'notes' => 'Asked general details, will decide next month.',
        ])->assertOk()->json('data.id');

        $this->getJson('/api/admin/leads?source=WhatsApp')->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $waId);
        $this->getJson('/api/admin/leads?temperature=Hot')->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $waId);
        $this->getJson('/api/admin/leads?temperature=Cold')->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $callId);
        $this->getJson('/api/admin/leads?follow_up_due=today')->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $waId);
        $this->getJson('/api/admin/leads?q=Acne')->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $waId);

        // Quick CRM update to Appointment Given + call remarks
        $this->putJson("/api/admin/leads/{$waId}/crm", [
            'temperature' => 'Warm',
            'status' => 'Appointment Given',
            'follow_up_date' => now()->addDays(2)->toDateString(),
            'notes' => 'Called back and gave Friday 11 AM slot.',
        ])->assertOk()->assertJsonPath('data.status', 'Appointment Given');

        $lead = Lead::find($waId);
        $this->assertSame('Warm', $lead->temperature);
        $this->assertNotNull($lead->last_contacted_at);

        // Bangalore staff cannot access or update Trivandrum WhatsApp lead
        Sanctum::actingAs(User::where('email', 'bangalore.rec@ycdc.com')->first());
        $this->putJson("/api/admin/leads/{$waId}/crm", ['temperature' => 'Cold'])->assertForbidden();
    }

    public function test_blade_admin_can_add_and_update_manual_lead(): void
    {
        $super = User::where('email', 'admin@ycdc.com')->first();

        $this->withSession([
            'admin_logged_in' => true,
            'admin_user_id' => $super->id,
            'admin_name' => $super->name,
        ])->get('/admin/leads/create')->assertOk();

        $this->withSession([
            'admin_logged_in' => true,
            'admin_user_id' => $super->id,
            'admin_name' => $super->name,
        ])->post('/admin/leads/create', [
            'patient_name' => 'Meera Walkin',
            'patient_phone' => '9988776655',
            'branch' => 'Whitefield, Bangalore',
            'type' => 'WhatsApp Enquiry',
            'source' => 'WhatsApp',
            'temperature' => 'Hot',
            'status' => 'Appointment Given',
            'notes' => 'Slot confirmed via WhatsApp.',
        ])->assertRedirect();

        $lead = Lead::where('patient_name', 'Meera Walkin')->firstOrFail();
        $this->assertSame('WhatsApp', $lead->source);
        $this->assertSame('Hot', $lead->temperature);
        $this->assertSame('Appointment Given', $lead->status);

        $this->withSession([
            'admin_logged_in' => true,
            'admin_user_id' => $super->id,
            'admin_name' => $super->name,
        ])->get('/admin/leads')->assertOk()->assertSee('Meera Walkin')->assertSee('WhatsApp');
    }
}
