<?php

namespace App\Http\Controllers;

use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\DeviceReference;
use App\Models\Location;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class MasterDataController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Master/Index', [
            'tab' => $request->input('tab', 'devices'),
            'locations' => Location::withCount('devices')->orderBy('building_name')->orderBy('room_name')->get(),
            'devices' => DeviceReference::with('location')->orderBy('device_label')->get(),
            'templates' => ChecklistTemplate::with('items')->orderBy('id')->get(),
            'users' => User::orderBy('role')->orderBy('name')->get(['id', 'name', 'username', 'email', 'role', 'is_active']),
        ]);
    }

    public function storeLocation(Request $request)
    {
        $data = $request->validate([
            'building_name' => ['required', 'string', 'max:150'],
            'floor_name' => ['required', 'string', 'max:100'],
            'room_name' => ['required', 'string', 'max:150'],
        ]);

        Location::create([...$data, 'is_active' => true]);

        return back()->with('success', 'Lokasi / Poli berhasil ditambahkan.');
    }

    public function toggleLocation(Location $location)
    {
        $location->update(['is_active' => ! $location->is_active]);

        return back()->with('success', 'Status lokasi berhasil diperbarui.');
    }

    public function storeDevice(Request $request)
    {
        $data = $request->validate([
            'device_label' => ['required', 'string', 'max:100'],
            'device_category' => ['required', 'in:komputer,jaringan,printer,finger_bpjs,webcam_bpjs,lainnya'],
            'location_id' => ['required', 'exists:locations,id'],
            'optional_asset_code' => ['nullable', 'string', 'max:100'],
        ]);

        DeviceReference::create([...$data, 'is_active' => true]);

        return back()->with('success', 'Referensi perangkat berhasil ditambahkan.');
    }

    public function toggleDevice(DeviceReference $device)
    {
        $device->update(['is_active' => ! $device->is_active]);

        return back()->with('success', 'Status perangkat berhasil diperbarui.');
    }

    public function storeChecklistItem(Request $request)
    {
        $data = $request->validate([
            'template_id' => ['required', 'exists:checklist_templates,id'],
            'item_label' => ['required', 'string', 'max:255'],
        ]);

        $maxOrder = ChecklistItem::where('template_id', $data['template_id'])->max('sort_order') ?? 0;

        ChecklistItem::create([
            'template_id' => $data['template_id'],
            'item_label' => $data['item_label'],
            'sort_order' => $maxOrder + 1,
            'is_active' => true,
        ]);

        return back()->with('success', 'Item checklist berhasil ditambahkan.');
    }

    public function deleteChecklistItem(ChecklistItem $item)
    {
        $item->delete();

        return back()->with('success', 'Item checklist dihapus.');
    }

    public function storeUser(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'username' => ['required', 'string', 'max:80', 'unique:users,username'],
            'email' => ['required', 'email', 'unique:users,email'],
            'role' => ['required', 'in:technician,supervisor,admin'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        User::create([
            'name' => $data['name'],
            'username' => $data['username'],
            'email' => $data['email'],
            'role' => $data['role'],
            'password' => Hash::make($data['password']),
            'is_active' => true,
        ]);

        return back()->with('success', 'Pengguna baru berhasil ditambahkan.');
    }

    public function toggleUser(Request $request, User $user)
    {
        if ($request->user()->id === $user->id) {
            return back()->with('error', 'Anda tidak dapat menonaktifkan akun Anda sendiri.');
        }
        $user->update(['is_active' => ! $user->is_active]);

        return back()->with('success', 'Status pengguna berhasil diperbarui.');
    }
}
