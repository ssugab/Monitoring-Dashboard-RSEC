import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { CalendarClock, Copy, Play, Plus, XCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import {
    CATEGORY_LABELS,
    FREQUENCY_LABELS,
    MAINTENANCE_STATUS_LABELS,
    formatDateId,
    formatDateTimeId,
} from '@/lib/constants';

export default function MaintenanceIndex({ schedules, records, locations, devices, technicians }) {
    const [showCreate, setShowCreate] = useState(false);

    const { data, setData, post, processing, reset } = useForm({
        title: '',
        location_id: '',
        device_reference_id: '',
        device_category: '',
        frequency: 'monthly',
        custom_interval_days: '',
        next_due_date: new Date().toISOString().slice(0, 10),
        assigned_to_id: '',
        notes: '',
    });

    const filteredDevices = data.location_id
        ? devices.filter((d) => String(d.location_id) === String(data.location_id))
        : devices;

    const handleCreate = (e) => {
        e.preventDefault();
        post('/maintenance', {
            onSuccess: () => {
                reset();
                setShowCreate(false);
            },
        });
    };

    const handleClone = (sched) => {
        const base = new Date(sched.next_due_date || new Date());
        if (sched.frequency === 'weekly') base.setDate(base.getDate() + 7);
        else if (sched.frequency === 'custom' && sched.custom_interval_days) base.setDate(base.getDate() + Number(sched.custom_interval_days));
        else base.setMonth(base.getMonth() + 1);

        router.post(`/maintenance/${sched.id}/clone`, {
            next_due_date: base.toISOString().slice(0, 10),
        });
    };

    const handleCancel = (schedId) => {
        router.post(`/maintenance/${schedId}/cancel`);
    };

    return (
        <AppLayout title="Preventive Maintenance">
            <Head title="Preventive Maintenance" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-600">
                    Jadwal pemeliharaan rutin yang eksekusinya terintegrasi langsung dengan form Sesi Monitoring.
                </p>
                <button
                    type="button"
                    onClick={() => setShowCreate(!showCreate)}
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                >
                    <Plus className="w-4 h-4" />
                    Buat Jadwal Maintenance
                </button>
            </div>

            {showCreate && (
                <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
                    <h2 className="text-sm font-bold text-slate-900">Jadwal Preventive Maintenance Baru</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Jadwal</label>
                            <input
                                type="text"
                                required
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="Contoh: Pembersihan PC Poli Anak"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Lokasi / Poli</label>
                            <select
                                required
                                value={data.location_id}
                                onChange={(e) => setData({ ...data, location_id: e.target.value, device_reference_id: '' })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="">-- Pilih Lokasi --</option>
                                {locations.map((l) => (
                                    <option key={l.id} value={l.id}>{l.building_name} - {l.room_name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Perangkat Spesifik (Opsional)</label>
                            <select
                                value={data.device_reference_id}
                                onChange={(e) => setData('device_reference_id', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="">Semua Perangkat di Lokasi</option>
                                {filteredDevices.map((d) => (
                                    <option key={d.id} value={d.id}>{d.device_label} ({CATEGORY_LABELS[d.device_category]})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Frekuensi</label>
                            <select
                                value={data.frequency}
                                onChange={(e) => setData('frequency', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                {Object.entries(FREQUENCY_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>{v}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Jatuh Tempo</label>
                            <input
                                type="date"
                                required
                                value={data.next_due_date}
                                onChange={(e) => setData('next_due_date', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Penanggung Jawab</label>
                            <select
                                value={data.assigned_to_id}
                                onChange={(e) => setData('assigned_to_id', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="">-- Pilih Petugas --</option>
                                {technicians.map((t) => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setShowCreate(false)}
                            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 rounded-lg bg-teal-700 text-sm font-semibold text-white hover:bg-teal-800"
                        >
                            Simpan Jadwal
                        </button>
                    </div>
                </form>
            )}

            {/* Schedules Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-teal-700" />
                    <h2 className="text-sm font-bold text-slate-900">Daftar Jadwal Preventive Maintenance</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Judul Jadwal</th>
                                <th className="px-4 py-3">Lokasi & Target</th>
                                <th className="px-4 py-3">Frekuensi</th>
                                <th className="px-4 py-3">Jatuh Tempo</th>
                                <th className="px-4 py-3">Petugas</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {schedules.map((s) => (
                                <tr key={s.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3">
                                        <div className="font-semibold text-slate-900">{s.title}</div>
                                        {s.notes && <div className="text-xs text-slate-500">{s.notes}</div>}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="text-slate-800 font-medium">{s.location?.room_name}</div>
                                        <div className="text-xs text-slate-500">
                                            {s.device_reference ? s.device_reference.device_label : `Kategori: ${CATEGORY_LABELS[s.device_category] || 'Semua'}`}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-700">{FREQUENCY_LABELS[s.frequency]}</td>
                                    <td className="px-4 py-3 text-xs font-medium text-slate-800 whitespace-nowrap">
                                        {formatDateId(s.next_due_date)}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-700">{s.assigned_to?.name || '-'}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge
                                            status={s.effective_status}
                                            label={MAINTENANCE_STATUS_LABELS[s.effective_status]}
                                        />
                                    </td>
                                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                        {s.status === 'scheduled' && (
                                            <>
                                                <Link
                                                    href={`/sessions/create?maintenance_schedule_id=${s.id}`}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800"
                                                >
                                                    <Play className="w-3 h-3" />
                                                    Jalankan
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCancel(s.id)}
                                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-100"
                                                >
                                                    <XCircle className="w-3.5 h-3.5" />
                                                    Batal
                                                </button>
                                            </>
                                        )}
                                        {s.status === 'completed' && s.frequency !== 'one_time' && (
                                            <button
                                                type="button"
                                                onClick={() => handleClone(s)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100"
                                            >
                                                <Copy className="w-3 h-3" />
                                                Jadwal Berikutnya
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Execution History */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="px-5 py-3.5 border-b border-slate-200">
                    <h2 className="text-sm font-bold text-slate-900">Riwayat Eksekusi Maintenance</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {records.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">Belum ada riwayat eksekusi maintenance.</div>
                    ) : (
                        records.map((r) => (
                            <div key={r.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                                <div>
                                    <div className="font-semibold text-slate-900">{r.schedule?.title}</div>
                                    <div className="text-xs text-slate-500">
                                        {r.schedule?.location?.room_name} • Pelaksana: {r.executor?.name} • {formatDateTimeId(r.executed_at)}
                                    </div>
                                </div>
                                <Link
                                    href={`/sessions/${r.monitoring_session_id}`}
                                    className="text-xs font-semibold text-teal-700 hover:underline"
                                >
                                    Lihat Sesi {r.session?.session_code}
                                </Link>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
