import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Download, FileSpreadsheet } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import {
    CATEGORY_LABELS,
    FINDING_STATUS_LABELS,
    INSPECTION_RESULT_LABELS,
    formatDateId,
} from '@/lib/constants';

const REPORT_PERIODS = [
    { key: 'daily', label: 'Harian (Hari Ini)' },
    { key: 'weekly', label: 'Mingguan (7 Hari)' },
    { key: 'monthly', label: 'Bulanan (Bulan Ini)' },
    { key: 'custom', label: 'Rentang Kustom' },
];

export default function ReportsIndex({ period, startDate, endDate, summary, inspections, findings }) {
    const [customStart, setCustomStart] = useState(startDate);
    const [customEnd, setCustomEnd] = useState(endDate);

    const handlePeriodChange = (newPeriod) => {
        router.get(
            '/reports',
            { period: newPeriod, start_date: customStart, end_date: customEnd },
            { preserveState: true }
        );
    };

    const handleCustomApply = () => {
        router.get(
            '/reports',
            { period: 'custom', start_date: customStart, end_date: customEnd },
            { preserveState: true }
        );
    };

    const exportUrl = `/reports/export-csv?period=${period}&start_date=${customStart}&end_date=${customEnd}`;

    return (
        <AppLayout title="Laporan & Analitik">
            <Head title="Laporan & Analitik" />

            {/* Filter & Export Bar */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    {REPORT_PERIODS.map((p) => (
                        <button
                            key={p.key}
                            type="button"
                            onClick={() => handlePeriodChange(p.key)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                                period === p.key
                                    ? 'bg-teal-700 text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                    {period === 'custom' && (
                        <div className="flex items-center gap-2 ml-2">
                            <input
                                type="date"
                                value={customStart}
                                onChange={(e) => setCustomStart(e.target.value)}
                                className="rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                            <span className="text-xs text-slate-500">s/d</span>
                            <input
                                type="date"
                                value={customEnd}
                                onChange={(e) => setCustomEnd(e.target.value)}
                                className="rounded border border-slate-300 px-2 py-1 text-xs"
                            />
                            <button
                                type="button"
                                onClick={handleCustomApply}
                                className="px-2.5 py-1 rounded bg-slate-800 text-white text-xs font-semibold"
                            >
                                Terapkan
                            </button>
                        </div>
                    )}
                </div>

                <a
                    href={exportUrl}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
                >
                    <Download className="w-4 h-4" />
                    Export CSV
                </a>
            </div>

            <div className="text-xs text-slate-500">
                Periode aktif: <strong>{formatDateId(startDate)}</strong> s/d <strong>{formatDateId(endDate)}</strong> • Total Sesi: <strong>{summary.sessions_count}</strong>
            </div>

            {/* 3 Separated Metric Groups (PRD Section 4.5) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-2.5">
                    <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">1. Metrik Hasil Inspeksi</h2>
                    <div className="flex justify-between text-sm"><span>Total Perangkat Diperiksa</span><strong>{summary.inspection.total}</strong></div>
                    <div className="flex justify-between text-sm text-emerald-700"><span>Normal</span><strong>{summary.inspection.normal}</strong></div>
                    <div className="flex justify-between text-sm text-amber-700"><span>Perlu Perhatian</span><strong>{summary.inspection.needs_attention}</strong></div>
                    <div className="flex justify-between text-sm text-red-700"><span>Bermasalah</span><strong>{summary.inspection.problem_found}</strong></div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-2.5">
                    <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">2. Status Tindak Lanjut Temuan</h2>
                    <div className="flex justify-between text-sm"><span>Total Temuan Periode Ini</span><strong>{summary.findings.total}</strong></div>
                    <div className="flex justify-between text-sm text-amber-700"><span>Butuh Tindak Lanjut / Dilaporkan</span><strong>{summary.findings.needs_follow_up + summary.findings.reported}</strong></div>
                    <div className="flex justify-between text-sm text-sky-700"><span>Diproses / Menunggu</span><strong>{summary.findings.in_progress + summary.findings.waiting}</strong></div>
                    <div className="flex justify-between text-sm text-emerald-700"><span>Selesai / Terverifikasi</span><strong>{summary.findings.resolved + summary.findings.verified}</strong></div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-2.5">
                    <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">3. Eksekusi Preventive Maintenance</h2>
                    <div className="flex justify-between text-sm"><span>Dieksekusi pada Periode Ini</span><strong>{summary.maintenance.executed_in_period}</strong></div>
                    <div className="flex justify-between text-sm text-amber-700"><span>Jadwal Jatuh Tempo Saat Ini</span><strong>{summary.maintenance.due_now}</strong></div>
                    <div className="flex justify-between text-sm text-red-700"><span>Jadwal Terlambat Saat Ini</span><strong>{summary.maintenance.overdue_now}</strong></div>
                    <div className="flex justify-between text-sm text-emerald-700"><span>Total Jadwal Selesai</span><strong>{summary.maintenance.completed_total}</strong></div>
                </div>
            </div>

            {/* Detailed Table Preview */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="px-5 py-3.5 border-b border-slate-200 flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-teal-700" />
                    <h2 className="text-sm font-bold text-slate-900">Rincian Data Inspeksi ({inspections.length})</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Tanggal</th>
                                <th className="px-4 py-3">Sesi</th>
                                <th className="px-4 py-3">Lokasi / Poli</th>
                                <th className="px-4 py-3">Perangkat</th>
                                <th className="px-4 py-3">Hasil</th>
                                <th className="px-4 py-3">Petugas</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {inspections.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                                        Tidak ada data inspeksi pada rentang tanggal ini.
                                    </td>
                                </tr>
                            ) : (
                                inspections.map((r) => (
                                    <tr key={r.id}>
                                        <td className="px-4 py-2.5 text-xs text-slate-600">{formatDateId(r.session?.session_date)}</td>
                                        <td className="px-4 py-2.5 font-mono text-xs text-teal-700">{r.session?.session_code}</td>
                                        <td className="px-4 py-2.5 text-xs text-slate-700">{r.location_snapshot}</td>
                                        <td className="px-4 py-2.5">
                                            <div className="font-medium text-slate-900">{r.device_label_snapshot}</div>
                                            <div className="text-[11px] text-slate-500">{CATEGORY_LABELS[r.device_category_snapshot]}</div>
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <StatusBadge status={r.inspection_result} label={INSPECTION_RESULT_LABELS[r.inspection_result]} />
                                        </td>
                                        <td className="px-4 py-2.5 text-xs text-slate-700">{r.session?.inspector?.name}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {findings.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                    <div className="px-5 py-3.5 border-b border-slate-200">
                        <h2 className="text-sm font-bold text-slate-900">Temuan pada Periode Ini ({findings.length})</h2>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {findings.map((f) => (
                            <div key={f.id} className="px-5 py-3 flex items-center justify-between gap-3 text-sm">
                                <div>
                                    <span className="font-mono text-xs text-teal-700 mr-2">{f.finding_code}</span>
                                    <span className="font-semibold text-slate-900">{f.issue_title}</span>
                                    <span className="text-xs text-slate-500 ml-2">({f.device_reference?.device_label})</span>
                                </div>
                                <StatusBadge
                                    status={f.current_follow_up_status}
                                    label={FINDING_STATUS_LABELS[f.current_follow_up_status]}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
