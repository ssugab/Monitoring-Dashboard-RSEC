import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ClipboardCheck, History, PlusCircle, Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import { SESSION_STATUS_LABELS, SESSION_TYPE_LABELS, formatDateId } from '@/lib/constants';

export default function SessionsIndex({ sessions, locations, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [sessionType, setSessionType] = useState(filters.session_type || '');
    const [locationId, setLocationId] = useState(filters.location_id || '');
    const [status, setStatus] = useState(filters.status || '');

    const applyFilters = (overrides = {}) => {
        router.get(
            '/sessions',
            {
                search,
                session_type: sessionType,
                location_id: locationId,
                status,
                ...overrides,
            },
            { preserveState: true, replace: true }
        );
    };

    return (
        <AppLayout title="Sesi Monitoring">
            <Head title="Sesi Monitoring" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Link
                        href="/sessions"
                        className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-teal-700 text-white"
                    >
                        Daftar Sesi
                    </Link>
                    <Link
                        href="/inspections"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                    >
                        <History className="w-4 h-4" />
                        Riwayat Inspeksi Perangkat
                    </Link>
                </div>

                <Link
                    href="/sessions/create"
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition"
                >
                    <PlusCircle className="w-4 h-4" />
                    Buat Sesi Baru
                </Link>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="relative lg:col-span-2">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Cari kode sesi, catatan, atau referensi..."
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-teal-600 focus:outline-none"
                    />
                </div>
                <select
                    value={sessionType}
                    onChange={(e) => {
                        setSessionType(e.target.value);
                        applyFilters({ session_type: e.target.value });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                    <option value="">Semua Tipe Sesi</option>
                    {Object.entries(SESSION_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
                <select
                    value={locationId}
                    onChange={(e) => {
                        setLocationId(e.target.value);
                        applyFilters({ location_id: e.target.value });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                    <option value="">Semua Lokasi / Poli</option>
                    {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                            {loc.building_name} - {loc.room_name}
                        </option>
                    ))}
                </select>
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        applyFilters({ status: e.target.value });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                    <option value="">Semua Status</option>
                    <option value="completed">Selesai</option>
                    <option value="draft">Draf</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Kode Sesi</th>
                                <th className="px-4 py-3">Tanggal & Jam</th>
                                <th className="px-4 py-3">Tipe Sesi</th>
                                <th className="px-4 py-3">Lokasi / Poli</th>
                                <th className="px-4 py-3">Petugas</th>
                                <th className="px-4 py-3 text-center">Perangkat</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sessions.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                                        Belum ada sesi monitoring yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                sessions.data.map((s) => (
                                    <tr key={s.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-teal-700">
                                            <Link href={`/sessions/${s.id}`} className="hover:underline">
                                                {s.session_code}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="font-medium text-slate-900">{formatDateId(s.session_date)}</div>
                                            <div className="text-xs text-slate-500">
                                                {s.start_time ? `${s.start_time.slice(0, 5)} WIB` : '-'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs font-medium text-slate-700">
                                                {SESSION_TYPE_LABELS[s.session_type] || s.session_type}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-slate-900">{s.location?.room_name}</div>
                                            <div className="text-xs text-slate-500">{s.location?.building_name} • {s.location?.floor_name}</div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700">{s.inspector?.name}</td>
                                        <td className="px-4 py-3 text-center font-semibold text-slate-800">
                                            {s.inspection_records_count}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={s.status} label={SESSION_STATUS_LABELS[s.status]} />
                                        </td>
                                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                                            <Link
                                                href={`/sessions/${s.id}`}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
                                            >
                                                <ClipboardCheck className="w-3.5 h-3.5" />
                                                Detail
                                            </Link>
                                            {s.status === 'draft' && (
                                                <Link
                                                    href={`/sessions/${s.id}/edit`}
                                                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                                                >
                                                    Lanjutkan
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
