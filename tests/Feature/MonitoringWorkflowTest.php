<?php

namespace Tests\Feature;

use App\Models\DeviceReference;
use App\Models\Finding;
use App\Models\Location;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MonitoringWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_all_main_pages_render_for_authenticated_technician(): void
    {
        $teknisi = User::where('username', 'teknisi')->firstOrFail();

        $this->actingAs($teknisi)->get('/dashboard')->assertOk();
        $this->actingAs($teknisi)->get('/sessions')->assertOk();
        $this->actingAs($teknisi)->get('/sessions/create')->assertOk();
        $this->actingAs($teknisi)->get('/inspections')->assertOk();
        $this->actingAs($teknisi)->get('/findings')->assertOk();
        $this->actingAs($teknisi)->get('/maintenance')->assertOk();
        $this->actingAs($teknisi)->get('/reports')->assertOk();
        $this->actingAs($teknisi)->get('/reports/export-csv')->assertOk();
        $this->actingAs($teknisi)->get('/master')->assertOk();
    }

    public function test_batch_monitoring_session_creates_finding_and_audit_trail(): void
    {
        $teknisi = User::where('username', 'teknisi')->firstOrFail();
        $mentor = User::where('username', 'mentor')->firstOrFail();
        $location = Location::firstOrFail();
        $device = DeviceReference::where('location_id', $location->id)->firstOrFail();

        $response = $this->actingAs($teknisi)->post('/sessions', [
            'session_type' => 'routine',
            'session_date' => '2026-12-08',
            'start_time' => '07:30',
            'end_time' => '08:00',
            'location_id' => $location->id,
            'notes' => 'Test batch patrol',
            'status' => 'completed',
            'records' => [
                [
                    'device_reference_id' => $device->id,
                    'inspection_result' => 'problem_found',
                    'notes' => 'Monitor berkedip',
                    'checklist_results' => [
                        ['item_label_snapshot' => 'Kondisi fisik', 'status' => 'problem'],
                    ],
                    'create_finding' => true,
                    'issue_title' => 'Monitor tidak stabil',
                    'issue_description' => 'Layar berkedip saat booting.',
                    'issue_category' => 'Hardware',
                    'impact_level' => 'high',
                ],
            ],
        ]);

        $response->assertRedirect();

        $finding = Finding::where('issue_title', 'Monitor tidak stabil')->first();
        $this->assertNotNull($finding);
        $this->assertEquals('needs_follow_up', $finding->current_follow_up_status);
        $this->assertCount(1, $finding->histories);

        // Technician cannot verify
        $this->actingAs($teknisi)->post("/findings/{$finding->id}/status", [
            'new_status' => 'verified',
        ]);
        $this->assertEquals('needs_follow_up', $finding->fresh()->current_follow_up_status);

        // Technician can resolve with resolution_notes
        $this->actingAs($teknisi)->post("/findings/{$finding->id}/status", [
            'new_status' => 'resolved',
            'resolution_notes' => 'Kabel VGA diganti.',
        ])->assertRedirect();
        $this->assertEquals('resolved', $finding->fresh()->current_follow_up_status);

        // Supervisor can verify
        $this->actingAs($mentor)->post("/findings/{$finding->id}/status", [
            'new_status' => 'verified',
            'change_note' => 'Terverifikasi normal.',
        ])->assertRedirect();
        $this->assertEquals('verified', $finding->fresh()->current_follow_up_status);
        $this->assertCount(3, $finding->fresh()->histories);
    }

    public function test_non_admin_cannot_mutate_master_data(): void
    {
        $teknisi = User::where('username', 'teknisi')->firstOrFail();

        $this->actingAs($teknisi)->post('/master/locations', [
            'building_name' => 'Gedung Baru',
            'floor_name' => 'Lantai 1',
            'room_name' => 'Poli Baru',
        ])->assertRedirect();

        $this->assertDatabaseMissing('locations', ['room_name' => 'Poli Baru']);
    }
}
