<?php

namespace App\Http\Controllers;

use App\Models\Finding;
use App\Models\InspectionRecord;
use App\Models\MaintenanceRecord;
use App\Models\MaintenanceSchedule;
use App\Models\MonitoringSession;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        [$period, $startDate, $endDate] = $this->resolveDateRange($request);

        $inspections = InspectionRecord::with(['session.inspector', 'session.location', 'deviceReference'])
            ->whereHas('session', function ($q) use ($startDate, $endDate) {
                $q->whereDate('session_date', '>=', $startDate)
                  ->whereDate('session_date', '<=', $endDate);
            })
            ->orderByDesc('inspected_at')
            ->get();

        $findings = Finding::with(['deviceReference', 'location'])
            ->whereDate('created_at', '>=', $startDate)
            ->whereDate('created_at', '<=', $endDate)
            ->orderByDesc('created_at')
            ->get();

        $maintenanceExecutions = MaintenanceRecord::with(['schedule.location', 'executor', 'session'])
            ->whereDate('executed_at', '>=', $startDate)
            ->whereDate('executed_at', '<=', $endDate)
            ->orderByDesc('executed_at')
            ->get();

        $sessionsCount = MonitoringSession::whereDate('session_date', '>=', $startDate)
            ->whereDate('session_date', '<=', $endDate)
            ->count();

        $schedules = MaintenanceSchedule::all();

        $summary = [
            'sessions_count' => $sessionsCount,
            'inspection' => [
                'total' => $inspections->count(),
                'normal' => $inspections->where('inspection_result', 'normal')->count(),
                'needs_attention' => $inspections->where('inspection_result', 'needs_attention')->count(),
                'problem_found' => $inspections->where('inspection_result', 'problem_found')->count(),
            ],
            'findings' => [
                'total' => $findings->count(),
                'needs_follow_up' => $findings->where('current_follow_up_status', 'needs_follow_up')->count(),
                'reported' => $findings->where('current_follow_up_status', 'reported')->count(),
                'in_progress' => $findings->where('current_follow_up_status', 'in_progress')->count(),
                'waiting' => $findings->where('current_follow_up_status', 'waiting')->count(),
                'resolved' => $findings->where('current_follow_up_status', 'resolved')->count(),
                'verified' => $findings->where('current_follow_up_status', 'verified')->count(),
                'reopened' => $findings->where('current_follow_up_status', 'reopened')->count(),
            ],
            'maintenance' => [
                'executed_in_period' => $maintenanceExecutions->count(),
                'due_now' => $schedules->filter(fn ($s) => $s->effective_status === 'due')->count(),
                'overdue_now' => $schedules->filter(fn ($s) => $s->effective_status === 'overdue')->count(),
                'completed_total' => $schedules->where('status', 'completed')->count(),
            ],
        ];

        return Inertia::render('Reports/Index', [
            'period' => $period,
            'startDate' => $startDate->toDateString(),
            'endDate' => $endDate->toDateString(),
            'summary' => $summary,
            'inspections' => $inspections,
            'findings' => $findings,
            'maintenanceExecutions' => $maintenanceExecutions,
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        [$period, $startDate, $endDate] = $this->resolveDateRange($request);

        $inspections = InspectionRecord::with(['session.inspector', 'finding'])
            ->whereHas('session', function ($q) use ($startDate, $endDate) {
                $q->whereDate('session_date', '>=', $startDate)
                  ->whereDate('session_date', '<=', $endDate);
            })
            ->orderByDesc('inspected_at')
            ->get();

        $filename = "laporan-monitoring-it-{$startDate->toDateString()}-sd-{$endDate->toDateString()}.csv";

        return response()->streamDownload(function () use ($inspections) {
            $handle = fopen('php://output', 'w');
            // UTF-8 BOM for Excel
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, [
                'Kode Sesi',
                'Tanggal Sesi',
                'Tipe Sesi',
                'Lokasi / Poli',
                'Perangkat',
                'Kategori',
                'Hasil Inspeksi',
                'Catatan Inspeksi',
                'Petugas',
                'Kode Temuan',
                'Judul Temuan',
                'Status Tindak Lanjut',
            ]);

            foreach ($inspections as $rec) {
                fputcsv($handle, [
                    $rec->session?->session_code ?? '-',
                    $rec->session?->session_date?->format('Y-m-d') ?? '-',
                    $rec->session?->session_type ?? '-',
                    $rec->location_snapshot,
                    $rec->device_label_snapshot,
                    $rec->device_category_snapshot,
                    $rec->inspection_result,
                    $rec->notes ?? '',
                    $rec->session?->inspector?->name ?? '-',
                    $rec->finding?->finding_code ?? '-',
                    $rec->finding?->issue_title ?? '-',
                    $rec->finding?->current_follow_up_status ?? '-',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function resolveDateRange(Request $request): array
    {
        $period = $request->input('period', 'monthly');
        $today = Carbon::today();

        if ($period === 'daily') {
            return [$period, $today->copy(), $today->copy()];
        }
        if ($period === 'weekly') {
            return [$period, $today->copy()->subDays(6), $today->copy()];
        }
        if ($period === 'custom' && $request->filled('start_date') && $request->filled('end_date')) {
            return [
                $period,
                Carbon::parse($request->input('start_date')),
                Carbon::parse($request->input('end_date')),
            ];
        }

        return ['monthly', $today->copy()->startOfMonth(), $today->copy()->endOfMonth()];
    }
}
