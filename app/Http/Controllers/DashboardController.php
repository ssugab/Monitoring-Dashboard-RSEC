<?php

namespace App\Http\Controllers;

use App\Models\Finding;
use App\Models\InspectionRecord;
use App\Models\MaintenanceSchedule;
use App\Models\MonitoringSession;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $period = $request->input('period', '30d');
        $today = Carbon::today();

        $startDate = match ($period) {
            'today' => $today->copy(),
            '7d' => $today->copy()->subDays(6),
            '30d' => $today->copy()->subDays(29),
            default => null,
        };

        $sessionQuery = MonitoringSession::query();
        $inspectionQuery = InspectionRecord::query();
        $findingQuery = Finding::query();

        if ($startDate) {
            $sessionQuery->whereDate('session_date', '>=', $startDate);
            $inspectionQuery->whereHas('session', fn ($q) => $q->whereDate('session_date', '>=', $startDate));
            $findingQuery->whereDate('created_at', '>=', $startDate);
        }

        $totalSessions = (clone $sessionQuery)->count();
        $totalInspected = (clone $inspectionQuery)->count();
        $normalCount = (clone $inspectionQuery)->where('inspection_result', 'normal')->count();
        $needsAttentionCount = (clone $inspectionQuery)->where('inspection_result', 'needs_attention')->count();
        $problemFoundCount = (clone $inspectionQuery)->where('inspection_result', 'problem_found')->count();

        $openStatuses = ['needs_follow_up', 'reported', 'in_progress', 'waiting', 'reopened'];
        $openFindingsCount = (clone $findingQuery)->whereIn('current_follow_up_status', $openStatuses)->count();
        $resolvedVerifiedCount = (clone $findingQuery)->whereIn('current_follow_up_status', ['resolved', 'verified'])->count();

        $schedules = MaintenanceSchedule::where('status', 'scheduled')->get();
        $maintenanceDueCount = $schedules->filter(fn ($s) => $s->effective_status === 'due')->count();
        $maintenanceOverdueCount = $schedules->filter(fn ($s) => $s->effective_status === 'overdue')->count();

        // Chart 1: Distribusi Hasil Inspeksi
        $inspectionDistribution = [
            ['name' => 'Normal', 'value' => $normalCount, 'color' => '#16a34a'],
            ['name' => 'Perlu Perhatian', 'value' => $needsAttentionCount, 'color' => '#d97706'],
            ['name' => 'Bermasalah', 'value' => $problemFoundCount, 'color' => '#dc2626'],
        ];

        // Chart 2: Jumlah Temuan per Kategori Perangkat
        $categoryLabels = [
            'komputer' => 'Komputer',
            'jaringan' => 'Jaringan',
            'printer' => 'Printer',
            'finger_bpjs' => 'Finger BPJS',
            'webcam_bpjs' => 'Webcam BPJS',
            'lainnya' => 'Lainnya',
        ];
        $findingsWithDevice = (clone $findingQuery)->with(['deviceReference', 'location'])->get();

        $byCategoryCounts = [];
        foreach ($categoryLabels as $key => $label) {
            $byCategoryCounts[$label] = 0;
        }
        foreach ($findingsWithDevice as $f) {
            $cat = $f->deviceReference?->device_category ?? 'lainnya';
            $label = $categoryLabels[$cat] ?? 'Lainnya';
            $byCategoryCounts[$label] = ($byCategoryCounts[$label] ?? 0) + 1;
        }
        $findingsByCategory = collect($byCategoryCounts)->map(fn ($count, $name) => [
            'name' => $name,
            'total' => $count,
        ])->values();

        // Chart 3: Jumlah Temuan per Lokasi / Poli
        $byLocationCounts = [];
        foreach ($findingsWithDevice as $f) {
            $locName = $f->location?->room_name ?? 'Tidak Diketahui';
            $byLocationCounts[$locName] = ($byLocationCounts[$locName] ?? 0) + 1;
        }
        $findingsByLocation = collect($byLocationCounts)->map(fn ($count, $name) => [
            'name' => $name,
            'total' => $count,
        ])->sortByDesc('total')->values();

        // Chart 4: Perangkat dengan Gangguan Berulang
        $recurringDevices = Finding::with(['deviceReference.location'])
            ->get()
            ->groupBy('device_reference_id')
            ->map(function ($group) {
                $first = $group->first();
                return [
                    'device_id' => $first->device_reference_id,
                    'device_label' => $first->deviceReference?->device_label ?? '-',
                    'device_category' => $first->deviceReference?->device_category ?? '-',
                    'location_name' => $first->deviceReference?->location?->room_name ?? '-',
                    'finding_count' => $group->count(),
                    'open_count' => $group->whereIn('current_follow_up_status', ['needs_follow_up', 'reported', 'in_progress', 'waiting', 'reopened'])->count(),
                ];
            })
            ->sortByDesc('finding_count')
            ->take(5)
            ->values();

        // Chart 5: Tren Temuan & Penyelesaian Maintenance (per tanggal dari data tersimpan)
        $trendDates = [];
        $allFindings = Finding::orderBy('created_at')->get();
        foreach ($allFindings as $f) {
            $d = Carbon::parse($f->created_at)->format('d M');
            if (! isset($trendDates[$d])) {
                $trendDates[$d] = ['date' => $d, 'temuan' => 0, 'selesai' => 0];
            }
            $trendDates[$d]['temuan']++;
            if (in_array($f->current_follow_up_status, ['resolved', 'verified'], true)) {
                $trendDates[$d]['selesai']++;
            }
        }
        $monthlyTrend = array_values($trendDates);

        // Widgets
        $pendingFollowUps = Finding::with(['deviceReference', 'location'])
            ->whereIn('current_follow_up_status', $openStatuses)
            ->orderByDesc('created_at')
            ->take(5)
            ->get();

        $recentSessions = MonitoringSession::with(['inspector', 'location'])
            ->withCount('inspectionRecords')
            ->orderByDesc('session_date')
            ->orderByDesc('id')
            ->take(5)
            ->get();

        return Inertia::render('Dashboard/Index', [
            'period' => $period,
            'kpis' => [
                'total_sessions' => $totalSessions,
                'total_inspected' => $totalInspected,
                'normal_count' => $normalCount,
                'needs_attention_count' => $needsAttentionCount,
                'problem_found_count' => $problemFoundCount,
                'open_findings_count' => $openFindingsCount,
                'resolved_verified_count' => $resolvedVerifiedCount,
                'maintenance_due_count' => $maintenanceDueCount,
                'maintenance_overdue_count' => $maintenanceOverdueCount,
            ],
            'charts' => [
                'inspectionDistribution' => $inspectionDistribution,
                'findingsByCategory' => $findingsByCategory,
                'findingsByLocation' => $findingsByLocation,
                'recurringDevices' => $recurringDevices,
                'monthlyTrend' => $monthlyTrend,
            ],
            'pendingFollowUps' => $pendingFollowUps,
            'recentSessions' => $recentSessions,
        ]);
    }
}
