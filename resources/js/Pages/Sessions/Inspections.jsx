import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import { CATEGORY_LABELS, INSPECTION_RESULT_LABELS, formatDateTimeId } from '@/lib/constants';

export default function SessionsInspections({ records, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [result, setResult] = useState(filters.result || '');
    const [category, setCategory] = useState(filters.category || '');

    const applyFilters = (overrides = {}) => {
        router.get(
            '/inspections',
            { search, result, category, ...overrides },
            { preserveState: true, replace: true }
        );
    };

    return (
        <AppLayout title="Riwayat Inspeksi Perangkat">
            <Head title="Riwayat Inspeksi Perangkat" />

            <div className="flex items-center gap-2">
                <Link
                    href="/sessions"
                    className="px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                    Daftar Sesi
                </Link>
                <Link
                    href="/inspections"
                    className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-teal-700 text-white"
                >
                    Riwayat Inspeksi Perangkat
                </Link>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Cari perangkat atau lokasi..."
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
                    />
                </div>
                <select
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        applyFilters({ category: e.target.value });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                    <option value="">Semua Kategori</option>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
                <select
                    value={result}
                    onChange={(e) => {
                        setResult(e.target.value);
                        applyFilters({ result: e.target.value });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                    <option value="">Semua Hasil</option>
                    {Object.entries(INSPECTION_RESULT_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Waktu Inspeksi</th>
                                <th className="px-4 py-3">Perangkat</th>
                                <th className="px-4 py-3">Lokasi (Snapshot)</th>
                                <th className="px-4 py-3">Hasil</th>
                                <th className="px-4 py-3">Petugas</th>
                                <th className="px-4 py-3">Sesi / Temuan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {records.data.map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50/70">
                                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                                        {formatDateTimeId(r.inspected_at)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="font-semibold text-slate-900">{r.device_label_snapshot}</div>
                                        <div className="text-xs text-slate-500">{CATEGORY_LABELS[r.device_category_snapshot]}</div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-700">{r.location_snapshot}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={r.inspection_result} label={INSPECTION_RESULT_LABELS[r.inspection_result]} />
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-700">{r.inspector?.name}</td>
                                    <td className="px-4 py-3 text-xs space-x-2 whitespace-nowrap">
                                        <Link href={`/sessions/${r.session_id}`} className="text-teal-700 font-medium hover:underline">
                                            {r.session?.session_code}
                                        </Link>
                                        {r.finding && (
                                            <Link href={`/findings/${r.finding.id}`} className="text-red-600 font-medium hover:underline">
                                                • {r.finding.finding_code}
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
