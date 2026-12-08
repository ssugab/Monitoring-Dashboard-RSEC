import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import { FINDING_STATUS_LABELS, IMPACT_LABELS, formatDateTimeId } from '@/lib/constants';

export default function FindingsIndex({ findings, tab, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [impact, setImpact] = useState(filters.impact || '');

    const applyFilters = (overrides = {}) => {
        router.get(
            '/findings',
            { tab, search, status, impact, ...overrides },
            { preserveState: true, replace: true }
        );
    };

    return (
        <AppLayout title="Temuan & Tindak Lanjut">
            <Head title="Temuan & Tindak Lanjut" />

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => applyFilters({ tab: 'all' })}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                        tab === 'all' ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                >
                    Semua Temuan
                </button>
                <button
                    type="button"
                    onClick={() => applyFilters({ tab: 'pending', status: '' })}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                        tab === 'pending' ? 'bg-amber-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                >
                    Perlu Tindak Lanjut
                </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                        placeholder="Cari kode temuan, judul, atau perangkat..."
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
                    />
                </div>
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        applyFilters({ status: e.target.value });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                    <option value="">Semua Status Tindak Lanjut</option>
                    {Object.entries(FINDING_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
                <select
                    value={impact}
                    onChange={(e) => {
                        setImpact(e.target.value);
                        applyFilters({ impact: e.target.value });
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                    <option value="">Semua Tingkat Dampak</option>
                    {Object.entries(IMPACT_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Judul Temuan</th>
                                <th className="px-4 py-3">Perangkat & Lokasi</th>
                                <th className="px-4 py-3">Dampak</th>
                                <th className="px-4 py-3">Status Tindak Lanjut</th>
                                <th className="px-4 py-3">Dicatat</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {findings.data.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                                        Tidak ada temuan yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                findings.data.map((f) => (
                                    <tr key={f.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 font-mono text-xs font-semibold text-teal-700 whitespace-nowrap">
                                            <Link href={`/findings/${f.id}`} className="hover:underline">
                                                {f.finding_code}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-semibold text-slate-900">{f.issue_title}</div>
                                            <div className="text-xs text-slate-500">{f.issue_category}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-slate-800">{f.device_reference?.device_label}</div>
                                            <div className="text-xs text-slate-500">{f.location?.room_name}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={f.impact_level} label={IMPACT_LABELS[f.impact_level]} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge
                                                status={f.current_follow_up_status}
                                                label={FINDING_STATUS_LABELS[f.current_follow_up_status]}
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                                            {formatDateTimeId(f.created_at)}
                                        </td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                            <Link
                                                href={`/findings/${f.id}`}
                                                className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
                                            >
                                                Kelola & Audit Trail
                                            </Link>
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
