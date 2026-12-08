<?php

namespace App\Http\Controllers;

use App\Models\ChecklistTemplate;
use App\Models\DeviceReference;
use App\Models\Finding;
use App\Models\FindingStatusHistory;
use App\Models\InspectionChecklistResult;
use App\Models\InspectionRecord;
use App\Models\Location;
use App\Models\MaintenanceRecord;
use App\Models\MaintenanceSchedule;
use App\Models\MonitoringSession;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MonitoringSessionController extends Controller
{
    public function index(Request $request)
    {
        $query = MonitoringSession::with(['inspector', 'location'])
            ->withCount('inspectionRecords');

        if ($request->filled('session_type')) {
            $query->where('session_type', $request->input('session_type'));
        }
        if ($request->filled('location_id')) {
            $query->where('location_id', $request->input('location_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('session_code', 'like', "%{$s}%")
                  ->orWhere('notes', 'like', "%{$s}%")
                  ->orWhere('assignment_reference', 'like', "%{$s}%");
            });
        }

        $sessions = $query->orderByDesc('session_date')->orderByDesc('id')->paginate(15)->withQueryString();

        return Inertia::render('Sessions/Index', [
            'sessions' => $sessions,
            'locations' => Location::where('is_active', true)->orderBy('building_name')->orderBy('room_name')->get(),
            'filters' => $request->only(['session_type', 'location_id', 'status', 'search']),
        ]);
    }

    public function create(Request $request)
    {
        $locations = Location::where('is_active', true)->orderBy('building_name')->orderBy('room_name')->get();
        $devices = DeviceReference::where('is_active', true)->orderBy('device_label')->get();
        $templates = ChecklistTemplate::with(['items' => fn ($q) => $q->where('is_active', true)->orderBy('sort_order')])
            ->where('is_active', true)
            ->get()
            ->keyBy('device_category');

        $prefill = [
            'session_type' => 'routine',
            'location_id' => '',
            'follow_up_finding_id' => null,
            'maintenance_schedule_id' => null,
            'target_device_id' => null,
            'assignment_reference' => '',
            'notes' => '',
        ];

        if ($request->filled('finding_id')) {
            $finding = Finding::find($request->input('finding_id'));
            if ($finding) {
                $prefill['session_type'] = 'follow_up';
                $prefill['location_id'] = (string) $finding->location_id;
                $prefill['follow_up_finding_id'] = $finding->id;
                $prefill['target_device_id'] = $finding->device_reference_id;
                $prefill['assignment_reference'] = "Tindak Lanjut {$finding->finding_code}: {$finding->issue_title}";
            }
        } elseif ($request->filled('maintenance_schedule_id')) {
            $sched = MaintenanceSchedule::find($request->input('maintenance_schedule_id'));
            if ($sched) {
                $prefill['session_type'] = 'preventive_maintenance';
                $prefill['location_id'] = (string) $sched->location_id;
                $prefill['maintenance_schedule_id'] = $sched->id;
                $prefill['target_device_id'] = $sched->device_reference_id;
                $prefill['assignment_reference'] = "Jadwal Maintenance: {$sched->title}";
            }
        }

        return Inertia::render('Sessions/Form', [
            'mode' => 'create',
            'locations' => $locations,
            'devices' => $devices,
            'templates' => $templates,
            'prefill' => $prefill,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateSessionPayload($request);
        $user = $request->user();

        $session = DB::transaction(function () use ($validated, $user) {
            $dateStr = Carbon::parse($validated['session_date'])->format('Ymd');
            $seq = MonitoringSession::whereDate('session_date', $validated['session_date'])->count() + 1;
            $sessionCode = sprintf('MON-%s-%03d', $dateStr, $seq);

            $session = MonitoringSession::create([
                'session_code' => $sessionCode,
                'session_type' => $validated['session_type'],
                'session_date' => $validated['session_date'],
                'start_time' => $validated['start_time'] ?? null,
                'end_time' => $validated['end_time'] ?? null,
                'inspector_id' => $user->id,
                'location_id' => $validated['location_id'],
                'assignment_reference' => $validated['assignment_reference'] ?? null,
                'follow_up_finding_id' => $validated['follow_up_finding_id'] ?? null,
                'maintenance_schedule_id' => $validated['maintenance_schedule_id'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'status' => $validated['status'],
            ]);

            $this->syncRecords($session, $validated['records'], $user->id);

            return $session;
        });

        $msg = $session->status === 'completed'
            ? "Sesi monitoring {$session->session_code} berhasil diselesaikan."
            : "Draf sesi {$session->session_code} berhasil disimpan.";

        return redirect("/sessions/{$session->id}")->with('success', $msg);
    }

    public function show(MonitoringSession $session)
    {
        $session->load([
            'inspector',
            'location',
            'maintenanceSchedule',
            'followUpFinding',
            'inspectionRecords.checklistResults',
            'inspectionRecords.finding',
        ]);

        return Inertia::render('Sessions/Show', [
            'session' => $session,
        ]);
    }

    public function edit(MonitoringSession $session)
    {
        if ($session->status === 'completed') {
            return redirect("/sessions/{$session->id}")
                ->with('error', 'Sesi yang sudah selesai tidak dapat diubah.');
        }

        $session->load(['inspectionRecords.checklistResults', 'inspectionRecords.finding']);

        $locations = Location::where('is_active', true)->orderBy('building_name')->orderBy('room_name')->get();
        $devices = DeviceReference::where('is_active', true)->orderBy('device_label')->get();
        $templates = ChecklistTemplate::with(['items' => fn ($q) => $q->where('is_active', true)->orderBy('sort_order')])
            ->where('is_active', true)
            ->get()
            ->keyBy('device_category');

        return Inertia::render('Sessions/Form', [
            'mode' => 'edit',
            'session' => $session,
            'locations' => $locations,
            'devices' => $devices,
            'templates' => $templates,
            'prefill' => null,
        ]);
    }

    public function update(Request $request, MonitoringSession $session)
    {
        if ($session->status === 'completed') {
            return redirect("/sessions/{$session->id}")
                ->with('error', 'Sesi yang sudah selesai tidak dapat diubah.');
        }

        $validated = $this->validateSessionPayload($request);
        $user = $request->user();

        DB::transaction(function () use ($session, $validated, $user) {
            $session->update([
                'session_type' => $validated['session_type'],
                'session_date' => $validated['session_date'],
                'start_time' => $validated['start_time'] ?? null,
                'end_time' => $validated['end_time'] ?? null,
                'location_id' => $validated['location_id'],
                'assignment_reference' => $validated['assignment_reference'] ?? null,
                'follow_up_finding_id' => $validated['follow_up_finding_id'] ?? null,
                'maintenance_schedule_id' => $validated['maintenance_schedule_id'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'status' => $validated['status'],
            ]);

            $session->inspectionRecords()->delete();
            $this->syncRecords($session, $validated['records'], $user->id);
        });

        $msg = $session->status === 'completed'
            ? "Sesi monitoring {$session->session_code} berhasil diselesaikan."
            : "Perubahan draf sesi {$session->session_code} disimpan.";

        return redirect("/sessions/{$session->id}")->with('success', $msg);
    }

    public function inspections(Request $request)
    {
        $query = InspectionRecord::with(['session.location', 'inspector', 'finding']);

        if ($request->filled('result')) {
            $query->where('inspection_result', $request->input('result'));
        }
        if ($request->filled('category')) {
            $query->where('device_category_snapshot', $request->input('category'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('device_label_snapshot', 'like', "%{$s}%")
                  ->orWhere('location_snapshot', 'like', "%{$s}%");
            });
        }

        $records = $query->orderByDesc('inspected_at')->orderByDesc('id')->paginate(20)->withQueryString();

        return Inertia::render('Sessions/Inspections', [
            'records' => $records,
            'filters' => $request->only(['result', 'category', 'search']),
        ]);
    }

    private function validateSessionPayload(Request $request): array
    {
        return $request->validate([
            'session_type' => ['required', 'in:routine,assigned,follow_up,preventive_maintenance'],
            'session_date' => ['required', 'date'],
            'start_time' => ['nullable', 'string', 'max:10'],
            'end_time' => ['nullable', 'string', 'max:10'],
            'location_id' => ['required', 'exists:locations,id'],
            'assignment_reference' => ['nullable', 'string', 'max:255'],
            'follow_up_finding_id' => ['nullable', 'exists:findings,id'],
            'maintenance_schedule_id' => ['nullable', 'exists:maintenance_schedules,id'],
            'notes' => ['nullable', 'string'],
            'status' => ['required', 'in:draft,completed'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.device_reference_id' => ['required', 'exists:device_references,id'],
            'records.*.inspection_result' => ['required', 'in:normal,needs_attention,problem_found'],
            'records.*.notes' => ['nullable', 'string'],
            'records.*.checklist_results' => ['nullable', 'array'],
            'records.*.checklist_results.*.checklist_item_id' => ['nullable', 'integer'],
            'records.*.checklist_results.*.item_label_snapshot' => ['required', 'string'],
            'records.*.checklist_results.*.status' => ['required', 'in:normal,needs_attention,problem,not_checked,na'],
            'records.*.create_finding' => ['nullable', 'boolean'],
            'records.*.issue_title' => ['nullable', 'string', 'max:255'],
            'records.*.issue_description' => ['nullable', 'string'],
            'records.*.issue_category' => ['nullable', 'string', 'max:100'],
            'records.*.impact_level' => ['nullable', 'in:low,medium,high,critical'],
        ]);
    }

    private function syncRecords(MonitoringSession $session, array $records, int $userId): void
    {
        $location = Location::findOrFail($session->location_id);
        $now = Carbon::now();

        foreach ($records as $recData) {
            $device = DeviceReference::findOrFail($recData['device_reference_id']);

            $record = InspectionRecord::create([
                'session_id' => $session->id,
                'device_reference_id' => $device->id,
                'device_label_snapshot' => $device->device_label,
                'device_category_snapshot' => $device->device_category,
                'location_snapshot' => $location->full_name,
                'inspection_result' => $recData['inspection_result'],
                'notes' => $recData['notes'] ?? null,
                'inspected_at' => $now,
                'inspected_by' => $userId,
            ]);

            foreach ($recData['checklist_results'] ?? [] as $item) {
                InspectionChecklistResult::create([
                    'inspection_record_id' => $record->id,
                    'checklist_item_id' => $item['checklist_item_id'] ?? null,
                    'item_label_snapshot' => $item['item_label_snapshot'],
                    'status' => $item['status'],
                ]);
            }

            $shouldCreateFinding = $session->status === 'completed' && (
                $recData['inspection_result'] === 'problem_found' ||
                ($recData['inspection_result'] === 'needs_attention' && ! empty($recData['create_finding']))
            );

            if ($shouldCreateFinding) {
                $dateStr = $now->format('Ymd');
                $seq = Finding::whereDate('created_at', $now->toDateString())->count() + 1;
                $findingCode = sprintf('TMN-%s-%03d', $dateStr, $seq);

                $finding = Finding::create([
                    'finding_code' => $findingCode,
                    'inspection_record_id' => $record->id,
                    'device_reference_id' => $device->id,
                    'location_id' => $location->id,
                    'issue_title' => $recData['issue_title'] ?: "Temuan pada {$device->device_label}",
                    'issue_description' => $recData['issue_description'] ?: ($recData['notes'] ?: 'Perlu pemeriksaan lebih lanjut.'),
                    'issue_category' => $recData['issue_category'] ?: 'Hardware',
                    'impact_level' => $recData['impact_level'] ?: ($recData['inspection_result'] === 'problem_found' ? 'high' : 'medium'),
                    'current_follow_up_status' => 'needs_follow_up',
                ]);

                FindingStatusHistory::create([
                    'finding_id' => $finding->id,
                    'previous_status' => null,
                    'new_status' => 'needs_follow_up',
                    'changed_by' => $userId,
                    'changed_at' => $now,
                    'change_note' => "Temuan otomatis tercatat dari sesi {$session->session_code}.",
                ]);
            }
        }

        if ($session->status === 'completed' && $session->maintenance_schedule_id) {
            $schedule = MaintenanceSchedule::find($session->maintenance_schedule_id);
            if ($schedule && $schedule->status === 'scheduled') {
                $schedule->update(['status' => 'completed']);
                MaintenanceRecord::create([
                    'maintenance_schedule_id' => $schedule->id,
                    'monitoring_session_id' => $session->id,
                    'executed_by' => $userId,
                    'executed_at' => $now,
                    'summary_notes' => $session->notes ?: 'Eksekusi preventive maintenance selesai.',
                ]);
            }
        }
    }
}
