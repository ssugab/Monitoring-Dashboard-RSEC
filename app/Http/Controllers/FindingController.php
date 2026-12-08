<?php

namespace App\Http\Controllers;

use App\Models\Finding;
use App\Models\FindingStatusHistory;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class FindingController extends Controller
{
    public function index(Request $request)
    {
        $tab = $request->input('tab', 'all'); // all | pending
        $query = Finding::with(['deviceReference', 'location', 'inspectionRecord.session']);

        if ($tab === 'pending') {
            $query->whereIn('current_follow_up_status', ['needs_follow_up', 'reported', 'in_progress', 'waiting', 'reopened']);
        }
        if ($request->filled('status')) {
            $query->where('current_follow_up_status', $request->input('status'));
        }
        if ($request->filled('impact')) {
            $query->where('impact_level', $request->input('impact'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('finding_code', 'like', "%{$s}%")
                  ->orWhere('issue_title', 'like', "%{$s}%")
                  ->orWhereHas('deviceReference', fn ($dq) => $dq->where('device_label', 'like', "%{$s}%"));
            });
        }

        $findings = $query->orderByDesc('created_at')->orderByDesc('id')->paginate(15)->withQueryString();

        return Inertia::render('Findings/Index', [
            'findings' => $findings,
            'tab' => $tab,
            'filters' => $request->only(['status', 'impact', 'search']),
        ]);
    }

    public function show(Finding $finding)
    {
        $finding->load([
            'deviceReference',
            'location',
            'inspectionRecord.session.inspector',
            'resolver',
            'verifier',
            'histories.changedByUser',
        ]);

        return Inertia::render('Findings/Show', [
            'finding' => $finding,
        ]);
    }

    public function updateStatus(Request $request, Finding $finding)
    {
        $validated = $request->validate([
            'new_status' => ['required', 'in:needs_follow_up,reported,in_progress,waiting,resolved,verified,reopened'],
            'change_note' => ['nullable', 'string'],
            'resolution_notes' => ['nullable', 'string'],
        ]);

        $user = $request->user();
        $newStatus = $validated['new_status'];
        $prevStatus = $finding->current_follow_up_status;

        if ($newStatus === $prevStatus) {
            return back()->with('error', 'Status baru sama dengan status saat ini.');
        }

        if ($newStatus === 'verified' && ! in_array($user->role, ['supervisor', 'admin'], true)) {
            return back()->with('error', 'Hanya IT Supervisor / Mentor atau Administrator yang dapat memverifikasi penyelesaian temuan.');
        }

        if ($newStatus === 'resolved' && empty(trim($validated['resolution_notes'] ?? ''))) {
            return back()->withErrors([
                'resolution_notes' => 'Catatan penyelesaian wajib diisi saat mengubah status menjadi Selesai.',
            ]);
        }

        if ($newStatus === 'reopened') {
            if (! in_array($prevStatus, ['resolved', 'verified'], true)) {
                return back()->with('error', 'Hanya temuan yang sudah Selesai atau Terverifikasi yang dapat dibuka kembali.');
            }
            if (empty(trim($validated['change_note'] ?? ''))) {
                return back()->withErrors([
                    'change_note' => 'Alasan pembukaan kembali wajib diisi.',
                ]);
            }
        }

        DB::transaction(function () use ($finding, $validated, $user, $newStatus, $prevStatus) {
            $now = Carbon::now();
            $updateData = ['current_follow_up_status' => $newStatus];

            if ($newStatus === 'resolved') {
                $updateData['resolution_notes'] = $validated['resolution_notes'];
                $updateData['resolved_at'] = $now;
                $updateData['resolved_by'] = $user->id;
            } elseif ($newStatus === 'verified') {
                $updateData['verified_at'] = $now;
                $updateData['verified_by'] = $user->id;
            }

            $finding->update($updateData);

            $note = $validated['change_note'] ?? null;
            if ($newStatus === 'resolved' && empty($note)) {
                $note = $validated['resolution_notes'];
            }

            FindingStatusHistory::create([
                'finding_id' => $finding->id,
                'previous_status' => $prevStatus,
                'new_status' => $newStatus,
                'changed_by' => $user->id,
                'changed_at' => $now,
                'change_note' => $note,
            ]);
        });

        return back()->with('success', 'Status tindak lanjut temuan berhasil diperbarui dan tercatat di audit trail.');
    }
}
