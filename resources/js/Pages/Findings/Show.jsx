import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, ClipboardPlus, Clock } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import {
    FINDING_STATUS_LABELS,
    IMPACT_LABELS,
    ROLE_LABELS,
    formatDateTimeId,
} from '@/lib/constants';

export default function FindingsShow({ finding }) {
    const { auth } = usePage().props;
    const userRole = auth?.user?.role;
    const canVerify = userRole === 'supervisor' || userRole === 'admin';
    const canReopen = finding.current_follow_up_status === 'resolved' || finding.current_follow_up_status === 'verified';

    const { data, setData, post, processing, errors, reset } = useForm({
        new_status: finding.current_follow_up_status,
        change_note: '',
        resolution_notes: finding.resolution_notes || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(`/findings/${finding.id}/status`, {
            onSuccess: () => reset('change_note'),
        });
    };

    const statusOptions = Object.entries(FINDING_STATUS_LABELS).filter(([key]) => {
        if (key === 'verified' && !canVerify) return false;
        if (key === 'reopened' && !canReopen) return false;
        return true;
    });

    return (
        <AppLayout title={`Detail Temuan ${finding.finding_code}`}>
            <Head title={`Temuan ${finding.finding_code}`} />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link href="/findings" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                    ← Kembali ke Daftar Temuan
                </Link>

                <Link
                    href={`/sessions/create?finding_id=${finding.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 transition"
                >
                    <ClipboardPlus className="w-4 h-4" />
                    Buat Sesi Inspeksi Lanjutan
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Left: Finding Info & Update Status Form */}
                <div className="lg:col-span-2 space-y-5">
                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <div className="text-xs font-mono font-semibold text-teal-700">{finding.finding_code}</div>
                                <h2 className="text-lg font-bold text-slate-900 mt-0.5">{finding.issue_title}</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <StatusBadge status={finding.impact_level} label={`Dampak: ${IMPACT_LABELS[finding.impact_level]}`} />
                                <StatusBadge
                                    status={finding.current_follow_up_status}
                                    label={FINDING_STATUS_LABELS[finding.current_follow_up_status]}
                                />
                            </div>
                        </div>

                        <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3.5 border border-slate-200/80">
                            {finding.issue_description}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                            <div>
                                <div className="text-slate-500">Perangkat</div>
                                <div className="font-semibold text-slate-900 mt-0.5">{finding.device_reference?.device_label}</div>
                            </div>
                            <div>
                                <div className="text-slate-500">Lokasi / Poli</div>
                                <div className="font-semibold text-slate-900 mt-0.5">
                                    {finding.location?.building_name} • {finding.location?.room_name}
                                </div>
                            </div>
                            <div>
                                <div className="text-slate-500">Asal Sesi Monitoring</div>
                                <Link
                                    href={`/sessions/${finding.inspection_record?.session_id}`}
                                    className="font-semibold text-teal-700 hover:underline mt-0.5 inline-block"
                                >
                                    {finding.inspection_record?.session?.session_code}
                                </Link>
                            </div>
                        </div>

                        {finding.resolution_notes && (
                            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900">
                                <div className="font-bold flex items-center gap-1.5 mb-1">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                                    Catatan Penyelesaian
                                </div>
                                <p>{finding.resolution_notes}</p>
                                <div className="mt-1.5 text-[11px] text-emerald-700">
                                    Diselesaikan oleh {finding.resolver?.name || '-'} pada {formatDateTimeId(finding.resolved_at)}
                                    {finding.verified_at && ` • Diverifikasi oleh ${finding.verifier?.name || '-'} pada ${formatDateTimeId(finding.verified_at)}`}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Update Status Form */}
                    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Perbarui Status Tindak Lanjut</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status Baru</label>
                                    <select
                                        value={data.new_status}
                                        onChange={(e) => setData('new_status', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    >
                                        {statusOptions.map(([k, v]) => (
                                            <option key={k} value={k}>{v}</option>
                                        ))}
                                    </select>
                                    {!canVerify && (
                                        <p className="mt-1 text-[11px] text-slate-500">
                                            Status <strong>Terverifikasi</strong> hanya dapat dipilih oleh IT Supervisor / Mentor atau Administrator.
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Catatan Perubahan {data.new_status === 'reopened' && <span className="text-red-600">*</span>}
                                    </label>
                                    <input
                                        type="text"
                                        value={data.change_note}
                                        onChange={(e) => setData('change_note', e.target.value)}
                                        placeholder="Contoh: Sudah dilaporkan ke grup WA / menunggu sparepart..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.change_note && <p className="mt-1 text-xs text-red-600">{errors.change_note}</p>}
                                </div>
                            </div>

                            {data.new_status === 'resolved' && (
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                        Catatan Penyelesaian (Wajib) <span className="text-red-600">*</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={data.resolution_notes}
                                        onChange={(e) => setData('resolution_notes', e.target.value)}
                                        placeholder="Jelaskan tindakan perbaikan yang telah dilakukan..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                    {errors.resolution_notes && <p className="mt-1 text-xs text-red-600">{errors.resolution_notes}</p>}
                                </div>
                            )}

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={processing || data.new_status === finding.current_follow_up_status}
                                    className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Perubahan Status'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Right: Chronological Audit Trail */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-4 h-4 text-teal-700" />
                        <h3 className="text-sm font-bold text-slate-900">Audit Trail Kronologis</h3>
                    </div>

                    <div className="relative pl-5 space-y-5 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                        {finding.histories.map((h) => (
                            <div key={h.id} className="relative">
                                <span className="absolute -left-[18px] top-1.5 w-2.5 h-2.5 rounded-full bg-teal-600 ring-4 ring-white" />
                                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                    {h.previous_status && (
                                        <>
                                            <StatusBadge status={h.previous_status} label={FINDING_STATUS_LABELS[h.previous_status]} />
                                            <ArrowRight className="w-3 h-3 text-slate-400" />
                                        </>
                                    )}
                                    <StatusBadge status={h.new_status} label={FINDING_STATUS_LABELS[h.new_status]} />
                                </div>
                                {h.change_note && <p className="text-xs text-slate-700 mt-1.5">{h.change_note}</p>}
                                <div className="text-[11px] text-slate-400 mt-1">
                                    {h.changed_by_user?.name} ({ROLE_LABELS[h.changed_by_user?.role] || ''}) • {formatDateTimeId(h.changed_at)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
