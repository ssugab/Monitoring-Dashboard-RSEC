import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Check, Copy, Edit3, ExternalLink } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import {
    CATEGORY_LABELS,
    CHECKLIST_ITEM_LABELS,
    INSPECTION_RESULT_LABELS,
    SESSION_STATUS_LABELS,
    SESSION_TYPE_LABELS,
    formatDateId,
} from '@/lib/constants';

export default function SessionsShow({ session }) {
    const [copied, setCopied] = useState(false);

    const normalRecords = session.inspection_records.filter((r) => r.inspection_result === 'normal');
    const attentionRecords = session.inspection_records.filter((r) => r.inspection_result === 'needs_attention');
    const problemRecords = session.inspection_records.filter((r) => r.inspection_result === 'problem_found');

    const handleCopyWhatsApp = async () => {
        const lines = [
            `*LAPORAN MONITORING IT RSUD*`,
            `Kode Sesi: ${session.session_code}`,
            `Tipe: ${SESSION_TYPE_LABELS[session.session_type] || session.session_type}`,
            `Tanggal: ${formatDateId(session.session_date)} (${session.start_time ? session.start_time.slice(0, 5) : '-'} WIB)`,
            `Lokasi: ${session.location?.building_name} - ${session.location?.floor_name} - ${session.location?.room_name}`,
            `Petugas: ${session.inspector?.name}`,
            ``,
            `*Ringkasan:* Normal (${normalRecords.length}) | Perlu Perhatian (${attentionRecords.length}) | Bermasalah (${problemRecords.length})`,
        ];

        if (normalRecords.length > 0) {
            lines.push('', '*Perangkat Normal:*');
            normalRecords.forEach((r) => {
                lines.push(`- ${r.device_label_snapshot} (${CATEGORY_LABELS[r.device_category_snapshot] || r.device_category_snapshot})`);
            });
        }

        if (attentionRecords.length > 0) {
            lines.push('', '*Perlu Perhatian:*');
            attentionRecords.forEach((r) => {
                lines.push(`- ${r.device_label_snapshot}: ${r.notes || r.finding?.issue_title || 'Perlu pemantauan'}`);
            });
        }

        if (problemRecords.length > 0) {
            lines.push('', '*Perangkat Bermasalah:*');
            problemRecords.forEach((r) => {
                lines.push(`- ${r.device_label_snapshot}: ${r.finding?.issue_description || r.notes || 'Gangguan terdeteksi'}`);
            });
        }

        if (session.notes) {
            lines.push('', `Catatan: ${session.notes}`);
        }

        await navigator.clipboard.writeText(lines.join('\n'));
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <AppLayout title={`Detail Sesi ${session.session_code}`}>
            <Head title={`Sesi ${session.session_code}`} />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link href="/sessions" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                    ← Kembali ke Daftar Sesi
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    {session.status === 'draft' && (
                        <Link
                            href={`/sessions/${session.id}/edit`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100"
                        >
                            <Edit3 className="w-4 h-4" />
                            Lanjutkan / Edit Draf
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={handleCopyWhatsApp}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
                    >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Tersalin ke Clipboard!' : 'Salin Laporan ke WA'}
                    </button>
                </div>
            </div>

            {/* Session Info */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <div className="text-xs text-slate-500">Kode & Status Sesi</div>
                    <div className="mt-1 flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{session.session_code}</span>
                        <StatusBadge status={session.status} label={SESSION_STATUS_LABELS[session.status]} />
                    </div>
                </div>
                <div>
                    <div className="text-xs text-slate-500">Tipe & Tanggal</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">
                        {SESSION_TYPE_LABELS[session.session_type]}
                    </div>
                    <div className="text-xs text-slate-500">
                        {formatDateId(session.session_date)} • {session.start_time?.slice(0, 5) || '-'} - {session.end_time?.slice(0, 5) || '-'} WIB
                    </div>
                </div>
                <div>
                    <div className="text-xs text-slate-500">Lokasi / Poli</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{session.location?.room_name}</div>
                    <div className="text-xs text-slate-500">{session.location?.building_name} • {session.location?.floor_name}</div>
                </div>
                <div>
                    <div className="text-xs text-slate-500">Petugas Pemeriksa</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900">{session.inspector?.name}</div>
                    {session.assignment_reference && (
                        <div className="text-xs text-teal-700 mt-0.5">{session.assignment_reference}</div>
                    )}
                </div>
            </div>

            {/* Inspection Records */}
            <div className="space-y-3">
                <h2 className="text-sm font-bold text-slate-900">
                    Hasil Inspeksi Perangkat ({session.inspection_records.length})
                </h2>

                {session.inspection_records.map((rec) => (
                    <div key={rec.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <span className="font-bold text-slate-900">{rec.device_label_snapshot}</span>
                                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                    {CATEGORY_LABELS[rec.device_category_snapshot] || rec.device_category_snapshot}
                                </span>
                                <StatusBadge
                                    status={rec.inspection_result}
                                    label={INSPECTION_RESULT_LABELS[rec.inspection_result]}
                                />
                            </div>
                            {rec.finding && (
                                <Link
                                    href={`/findings/${rec.finding.id}`}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                                >
                                    Lihat Temuan {rec.finding.finding_code}
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </Link>
                            )}
                        </div>

                        {rec.notes && <p className="text-xs text-slate-600">Catatan: {rec.notes}</p>}

                        {rec.checklist_results?.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                                {rec.checklist_results.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 px-3 py-1.5 rounded-lg">
                                        <span className="text-slate-700">{item.item_label_snapshot}</span>
                                        <StatusBadge status={item.status} label={CHECKLIST_ITEM_LABELS[item.status]} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </AppLayout>
    );
}
