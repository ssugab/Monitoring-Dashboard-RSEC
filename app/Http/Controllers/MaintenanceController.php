<?php

namespace App\Http\Controllers;

use App\Models\DeviceReference;
use App\Models\Location;
use App\Models\MaintenanceRecord;
use App\Models\MaintenanceSchedule;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MaintenanceController extends Controller
{
    public function index(Request $request)
    {
        $schedules = MaintenanceSchedule::with(['location', 'deviceReference', 'assignedTo'])
            ->orderByRaw("CASE status WHEN 'scheduled' THEN 1 WHEN 'completed' THEN 2 ELSE 3 END")
            ->orderBy('next_due_date')
            ->get();

        $records = MaintenanceRecord::with(['schedule.location', 'session', 'executor'])
            ->orderByDesc('executed_at')
            ->take(20)
            ->get();

        return Inertia::render('Maintenance/Index', [
            'schedules' => $schedules,
            'records' => $records,
            'locations' => Location::where('is_active', true)->orderBy('building_name')->orderBy('room_name')->get(),
            'devices' => DeviceReference::where('is_active', true)->orderBy('device_label')->get(),
            'technicians' => User::where('is_active', true)->whereIn('role', ['technician', 'supervisor'])->orderBy('name')->get(['id', 'name', 'role']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'location_id' => ['required', 'exists:locations,id'],
            'device_reference_id' => ['nullable', 'exists:device_references,id'],
            'device_category' => ['nullable', 'string', 'max:50'],
            'frequency' => ['required', 'in:one_time,weekly,monthly,custom'],
            'custom_interval_days' => ['nullable', 'integer', 'min:1'],
            'next_due_date' => ['required', 'date'],
            'assigned_to_id' => ['nullable', 'exists:users,id'],
            'notes' => ['nullable', 'string'],
        ]);

        MaintenanceSchedule::create([
            ...$validated,
            'status' => 'scheduled',
        ]);

        return back()->with('success', 'Jadwal preventive maintenance berhasil dibuat.');
    }

    public function cloneSchedule(Request $request, MaintenanceSchedule $schedule)
    {
        $validated = $request->validate([
            'next_due_date' => ['required', 'date'],
        ]);

        MaintenanceSchedule::create([
            'title' => $schedule->title,
            'location_id' => $schedule->location_id,
            'device_reference_id' => $schedule->device_reference_id,
            'device_category' => $schedule->device_category,
            'frequency' => $schedule->frequency,
            'custom_interval_days' => $schedule->custom_interval_days,
            'next_due_date' => $validated['next_due_date'],
            'status' => 'scheduled',
            'assigned_to_id' => $schedule->assigned_to_id,
            'notes' => $schedule->notes,
        ]);

        return back()->with('success', 'Jadwal maintenance berikutnya berhasil dibuat.');
    }

    public function cancel(MaintenanceSchedule $schedule)
    {
        if ($schedule->status !== 'scheduled') {
            return back()->with('error', 'Hanya jadwal berstatus Terjadwal yang dapat dibatalkan.');
        }

        $schedule->update(['status' => 'cancelled']);

        return back()->with('success', 'Jadwal preventive maintenance dibatalkan.');
    }
}
