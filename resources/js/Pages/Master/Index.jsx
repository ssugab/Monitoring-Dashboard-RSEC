import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Lock, Plus, Trash2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { CATEGORY_LABELS, ROLE_LABELS } from '@/lib/constants';

const TABS = [
    { key: 'devices', label: 'Referensi Perangkat' },
    { key: 'locations', label: 'Master Lokasi / Poli' },
    { key: 'templates', label: 'Template Checklist' },
    { key: 'users', label: 'Pengguna & Peran' },
];

export default function MasterIndex({ tab = 'devices', locations, devices, templates, users }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const [activeTab, setActiveTab] = useState(tab);

    const deviceForm = useForm({
        device_label: '',
        device_category: 'komputer',
        location_id: locations[0]?.id || '',
        optional_asset_code: '',
    });

    const locationForm = useForm({
        building_name: '',
        floor_name: '',
        room_name: '',
    });

    const itemForm = useForm({
        template_id: templates[0]?.id || '',
        item_label: '',
    });

    const userForm = useForm({
        name: '',
        username: '',
        email: '', //BELUM ADA VALIDASI format GMAIL ketika INput dan submit
        role: 'technician',
        password: 'password123',
    });

    return (
        <AppLayout title="Referensi Data">
            <Head title="Referensi Data" />

            {!isAdmin && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 flex items-center gap-2">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>
                        Mode lihat saja (Read-Only). Penambahan dan perubahan Master Data hanya dapat dilakukan oleh <strong>Administrator</strong> (gunakan Demo Role Switcher di sidebar untuk beralih ke Admin).
                    </span>
                </div>
            )}

            <div className="flex flex-wrap gap-2">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => setActiveTab(t.key)}
                        className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${activeTab === t.key
                                ? 'bg-teal-700 text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Devices Tab */}
            {activeTab === 'devices' && (
                <div className="space-y-4">
                    {isAdmin && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                deviceForm.post('/master/devices', { onSuccess: () => deviceForm.reset('device_label', 'optional_asset_code') });
                            }}
                            className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Label Perangkat</label>
                                <input
                                    type="text"
                                    required
                                    value={deviceForm.data.device_label}
                                    onChange={(e) => deviceForm.setData('device_label', e.target.value)}
                                    placeholder="PC-POLI-01"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                                <select
                                    value={deviceForm.data.device_category}
                                    onChange={(e) => deviceForm.setData('device_category', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                >
                                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                                        <option key={k} value={k}>{v}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Lokasi / Poli</label>
                                <select
                                    value={deviceForm.data.location_id}
                                    onChange={(e) => deviceForm.setData('location_id', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                >
                                    {locations.map((l) => (
                                        <option key={l.id} value={l.id}>{l.room_name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Kode Aset (Opsional)</label>
                                <input
                                    type="text"
                                    value={deviceForm.data.optional_asset_code}
                                    onChange={(e) => deviceForm.setData('optional_asset_code', e.target.value)}
                                    placeholder="RSUD-IT-..."
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                            >
                                <Plus className="w-4 h-4" />
                                Tambah
                            </button>
                        </form>
                    )}

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Label Perangkat</th>
                                    <th className="px-4 py-3">Kategori</th>
                                    <th className="px-4 py-3">Lokasi / Poli</th>
                                    <th className="px-4 py-3">Kode Aset</th>
                                    <th className="px-4 py-3">Status</th>
                                    {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {devices.map((d) => (
                                    <tr key={d.id}>
                                        <td className="px-4 py-2.5 font-semibold text-slate-900">{d.device_label}</td>
                                        <td className="px-4 py-2.5 text-xs">{CATEGORY_LABELS[d.device_category]}</td>
                                        <td className="px-4 py-2.5 text-xs text-slate-600">{d.location?.room_name}</td>
                                        <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{d.optional_asset_code || '-'}</td>
                                        <td className="px-4 py-2.5 text-xs">
                                            <span className={`px-2 py-0.5 rounded-full font-medium ${d.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                {d.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <td className="px-4 py-2.5 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/master/devices/${d.id}/toggle`)}
                                                    className="text-xs font-medium text-teal-700 hover:underline"
                                                >
                                                    {d.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Locations Tab */}
            {activeTab === 'locations' && (
                <div className="space-y-4">
                    {isAdmin && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                locationForm.post('/master/locations', { onSuccess: () => locationForm.reset() });
                            }}
                            className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Gedung</label>
                                <input
                                    type="text"
                                    required
                                    value={locationForm.data.building_name}
                                    onChange={(e) => locationForm.setData('building_name', e.target.value)}
                                    placeholder="Gedung Rawat Jalan"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Lantai</label>
                                <input
                                    type="text"
                                    required
                                    value={locationForm.data.floor_name}
                                    onChange={(e) => locationForm.setData('floor_name', e.target.value)}
                                    placeholder="Lantai 1"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Ruangan / Poli</label>
                                <input
                                    type="text"
                                    required
                                    value={locationForm.data.room_name}
                                    onChange={(e) => locationForm.setData('room_name', e.target.value)}
                                    placeholder="Poli Mata"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                            >
                                <Plus className="w-4 h-4" />
                                Tambah Lokasi
                            </button>
                        </form>
                    )}

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Gedung</th>
                                    <th className="px-4 py-3">Lantai</th>
                                    <th className="px-4 py-3">Ruangan / Poli</th>
                                    <th className="px-4 py-3">Perangkat</th>
                                    <th className="px-4 py-3">Status</th>
                                    {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {locations.map((l) => (
                                    <tr key={l.id}>
                                        <td className="px-4 py-2.5 text-slate-700">{l.building_name}</td>
                                        <td className="px-4 py-2.5 text-xs text-slate-600">{l.floor_name}</td>
                                        <td className="px-4 py-2.5 font-semibold text-slate-900">{l.room_name}</td>
                                        <td className="px-4 py-2.5 text-xs">{l.devices_count}</td>
                                        <td className="px-4 py-2.5 text-xs">
                                            <span className={`px-2 py-0.5 rounded-full font-medium ${l.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                {l.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <td className="px-4 py-2.5 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/master/locations/${l.id}/toggle`)}
                                                    className="text-xs font-medium text-teal-700 hover:underline"
                                                >
                                                    {l.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Templates Tab */}
            {activeTab === 'templates' && (
                <div className="space-y-4">
                    {isAdmin && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                itemForm.post('/master/checklist-items', { onSuccess: () => itemForm.reset('item_label') });
                            }}
                            className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Template</label>
                                <select
                                    value={itemForm.data.template_id}
                                    onChange={(e) => itemForm.setData('template_id', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                >
                                    {templates.map((t) => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Item Pemeriksaan Baru</label>
                                <input
                                    type="text"
                                    required
                                    value={itemForm.data.item_label}
                                    onChange={(e) => itemForm.setData('item_label', e.target.value)}
                                    placeholder="Contoh: Uji coba koneksi ke server PACS"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                            >
                                <Plus className="w-4 h-4" />
                                Tambah Item
                            </button>
                        </form>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {templates.map((t) => (
                            <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
                                <div className="font-bold text-sm text-slate-900">{t.name}</div>
                                <div className="text-xs text-slate-500">{t.description}</div>
                                <ul className="divide-y divide-slate-100 pt-1">
                                    {t.items.map((item) => (
                                        <li key={item.id} className="py-1.5 flex items-center justify-between gap-2 text-xs text-slate-700">
                                            <span>{item.sort_order}. {item.item_label}</span>
                                            {isAdmin && (
                                                <button
                                                    type="button"
                                                    onClick={() => router.delete(`/master/checklist-items/${item.id}`)}
                                                    className="text-slate-400 hover:text-red-600"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="space-y-4">
                    {isAdmin && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                userForm.post('/master/users', { onSuccess: () => userForm.reset('name', 'username', 'email') });
                            }}
                            className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
                        >
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap</label>
                                <input
                                    type="text"
                                    required
                                    value={userForm.data.name}
                                    onChange={(e) => userForm.setData('name', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Username</label>
                                <input
                                    type="text"
                                    required
                                    value={userForm.data.username}
                                    onChange={(e) => userForm.setData('username', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={userForm.data.email}
                                    onChange={(e) => userForm.setData('email', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Peran</label>
                                <select
                                    value={userForm.data.role}
                                    onChange={(e) => userForm.setData('role', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                                >
                                    {Object.entries(ROLE_LABELS).map(([k, v]) => (
                                        <option key={k} value={k}>{v}</option>
                                    ))}
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                            >
                                <Plus className="w-4 h-4" />
                                Tambah Akun
                            </button>
                        </form>
                    )}

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Username</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Peran</th>
                                    <th className="px-4 py-3">Status</th>
                                    {isAdmin && <th className="px-4 py-3 text-right">Aksi</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => (
                                    <tr key={u.id}>
                                        <td className="px-4 py-2.5 font-semibold text-slate-900">{u.name}</td>
                                        <td className="px-4 py-2.5 font-mono text-xs text-slate-600">@{u.username}</td>
                                        <td className="px-4 py-2.5 text-xs text-slate-600">{u.email}</td>
                                        <td className="px-4 py-2.5 text-xs font-medium">{ROLE_LABELS[u.role] || u.role}</td>
                                        <td className="px-4 py-2.5 text-xs">
                                            <span className={`px-2 py-0.5 rounded-full font-medium ${u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                {u.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <td className="px-4 py-2.5 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => router.post(`/master/users/${u.id}/toggle`)}
                                                    className="text-xs font-medium text-teal-700 hover:underline"
                                                >
                                                    {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
