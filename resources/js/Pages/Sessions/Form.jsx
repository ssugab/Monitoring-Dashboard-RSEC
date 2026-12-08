import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Save, Send } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import {
    CATEGORY_LABELS,
    CHECKLIST_ITEM_LABELS,
    IMPACT_LABELS,
    INSPECTION_RESULT_LABELS,
    SESSION_TYPE_LABELS,
} from '@/lib/constants';

const ISSUE_CATEGORIES = ['Hardware', 'Jaringan', 'Perangkat BPJS', 'Aplikasi HINTS', 'Kelistrikan', 'Lainnya'];

function buildInitialRecords(devices, templates, locationId, existingRecords = null) {
    if (existingRecords && existingRecords.length > 0) {
        return existingRecords.map((rec) => ({
            device_reference_id: rec.device_reference_id,
            device_label: rec.device_label_snapshot,
            device_category: rec.device_category_snapshot,
            inspection_result: rec.inspection_result,
            notes: rec.notes || '',
            checklist_results: (rec.checklist_results || []).map((c) => ({
                checklist_item_id: c.checklist_item_id,
                item_label_snapshot: c.item_label_snapshot,
                status: c.status,
            })),
            create_finding: rec.inspection_result === 'problem_found' || Boolean(rec.finding),
            issue_title: rec.finding?.issue_title || '',
            issue_description: rec.finding?.issue_description || '',
            issue_category: rec.finding?.issue_category || 'Hardware',
            impact_level: rec.finding?.impact_level || 'medium',
        }));
    }

    if (!locationId) return [];

    return devices
        .filter((d) => String(d.location_id) === String(locationId))
        .map((d) => {
            const tpl = templates[d.device_category];
            const items = tpl?.items || [];
            return {
                device_reference_id: d.id,
                device_label: d.device_label,
                device_category: d.device_category,
                optional_asset_code: d.optional_asset_code,
                inspection_result: 'normal',
                notes: '',
                checklist_results: items.map((item) => ({
                    checklist_item_id: item.id,
                    item_label_snapshot: item.item_label,
                    status: 'not_checked',
                })),
                create_finding: true,
                issue_title: '',
                issue_description: '',
                issue_category: d.device_category === 'jaringan' ? 'Jaringan' : d.device_category.includes('bpjs') ? 'Perangkat BPJS' : 'Hardware',
                impact_level: 'medium',
            };
        });
}

export default function SessionsForm({ mode = 'create', session = null, locations, devices, templates, prefill }) {
    const todayStr = new Date().toISOString().slice(0, 10);

    const initialLocationId = session ? String(session.location_id) : (prefill?.location_id || '');
    const [sessionType, setSessionType] = useState(session?.session_type || prefill?.session_type || 'routine');
    const [sessionDate, setSessionDate] = useState(session?.session_date?.slice(0, 10) || todayStr);
    const [startTime, setStartTime] = useState(session?.start_time?.slice(0, 5) || '07:30');
    const [endTime, setEndTime] = useState(session?.end_time?.slice(0, 5) || '08:00');
    const [locationId, setLocationId] = useState(initialLocationId);
    const [assignmentReference, setAssignmentReference] = useState(session?.assignment_reference || prefill?.assignment_reference || '');
    const [notes, setNotes] = useState(session?.notes || prefill?.notes || '');

    const [records, setRecords] = useState(() =>
        buildInitialRecords(devices, templates, initialLocationId, session?.inspection_records || null)
    );
    const [expandedRows, setExpandedRows] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [clientError, setClientError] = useState('');

    const handleLocationChange = (newLocId) => {
        setLocationId(newLocId);
        setRecords(buildInitialRecords(devices, templates, newLocId, null));
        setExpandedRows({});
    };

    const toggleExpand = (deviceId) => {
        setExpandedRows((prev) => ({ ...prev, [deviceId]: !prev[deviceId] }));
    };

    const updateRecord = (idx, patch) => {
        setRecords((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
    };

    const markAllChecklistNormal = (idx) => {
        setRecords((prev) =>
            prev.map((r, i) => {
                if (i !== idx) return r;
                return {
                    ...r,
                    inspection_result: 'normal',
                    checklist_results: r.checklist_results.map((c) => ({ ...c, status: 'normal' })),
                };
            })
        );
    };

    const updateChecklistItem = (recIdx, itemIdx, newStatus) => {
        setRecords((prev) =>
            prev.map((r, i) => {
                if (i !== recIdx) return r;
                const nextChecklist = r.checklist_results.map((c, j) =>
                    j === itemIdx ? { ...c, status: newStatus } : c
                );
                let nextResult = r.inspection_result;
                if (nextChecklist.some((c) => c.status === 'problem')) {
                    nextResult = 'problem_found';
                } else if (nextChecklist.some((c) => c.status === 'needs_attention') && nextResult === 'normal') {
                    nextResult = 'needs_attention';
                }
                return {
                    ...r,
                    checklist_results: nextChecklist,
                    inspection_result: nextResult,
                };
            })
        );
    };

    const summaryCounts = useMemo(() => {
        return {
            total: records.length,
            normal: records.filter((r) => r.inspection_result === 'normal').length,
            needs_attention: records.filter((r) => r.inspection_result === 'needs_attention').length,
            problem_found: records.filter((r) => r.inspection_result === 'problem_found').length,
        };
    }, [records]);

    const handleSubmit = (targetStatus) => {
        setClientError('');
        if (!locationId) {
            setClientError('Silakan pilih Lokasi / Poli terlebih dahulu.');
            return;
        }
        if (records.length === 0) {
            setClientError('Tidak ada perangkat aktif pada lokasi ini untuk diperiksa.');
            return;
        }

        if (targetStatus === 'completed') {
            for (const rec of records) {
                if (rec.inspection_result === 'problem_found' && !rec.issue_description.trim() && !rec.notes.trim()) {
                    setClientError(`Perangkat ${rec.device_label} berstatus Bermasalah. Mohon isi deskripsi masalah terlebih dahulu.`);
                    return;
                }
            }
        }

        setSubmitting(true);
        const payload = {
            session_type: sessionType,
            session_date: sessionDate,
            start_time: startTime,
            end_time: endTime,
            location_id: locationId,
            assignment_reference: assignmentReference,
            follow_up_finding_id: session?.follow_up_finding_id || prefill?.follow_up_finding_id || null,
            maintenance_schedule_id: session?.maintenance_schedule_id || prefill?.maintenance_schedule_id || null,
            notes,
            status: targetStatus,
            records,
        };

        if (mode === 'edit' && session) {
            router.put(`/sessions/${session.id}`, payload, {
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/sessions', payload, {
                onFinish: () => setSubmitting(false),
            });
        }
    };

    return (
        <AppLayout title={mode === 'edit' ? `Lanjutkan Sesi ${session?.session_code}` : 'Buat Sesi Monitoring (Batch Entry)'}>
            <Head title={mode === 'edit' ? 'Edit Sesi Monitoring' : 'Buat Sesi Monitoring'} />

            {clientError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    {clientError}
                </div>
            )}

            {/* Header Form */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                        <h2 className="text-sm font-bold text-slate-900">1. Informasi Sesi Kunjungan</h2>
                        <p className="text-xs text-slate-500">Pilih tipe sesi dan lokasi poli untuk memuat daftar perangkat secara otomatis.</p>
                    </div>
                    <Link href="/sessions" className="text-xs font-medium text-slate-500 hover:text-slate-800">
                        Kembali ke Daftar Sesi
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Tipe Sesi</label>
                        <select
                            value={sessionType}
                            onChange={(e) => setSessionType(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                            {Object.entries(SESSION_TYPE_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>{v}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Lokasi / Poli</label>
                        <select
                            value={locationId}
                            onChange={(e) => handleLocationChange(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        >
                            <option value="">-- Pilih Lokasi / Poli --</option>
                            {locations.map((loc) => (
                                <option key={loc.id} value={loc.id}>
                                    {loc.building_name} • {loc.floor_name} • {loc.room_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Monitoring</label>
                        <input
                            type="date"
                            value={sessionDate}
                            onChange={(e) => setSessionDate(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Mulai</label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Selesai</label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {(sessionType !== 'routine' || assignmentReference) && (
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Referensi Penugasan / Jadwal / Temuan</label>
                            <input
                                type="text"
                                value={assignmentReference}
                                onChange={(e) => setAssignmentReference(e.target.value)}
                                placeholder="Contoh: Penugasan Mentor #045 atau Jadwal Maintenance"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                    )}
                    <div className={sessionType === 'routine' && !assignmentReference ? 'lg:col-span-2' : ''}>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Umum Sesi</label>
                        <input
                            type="text"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Contoh: Patroli kesiapan pagi sebelum jam layanan poliklinik dibuka."
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Batch Device List */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                        <h2 className="text-sm font-bold text-slate-900">2. Daftar Inspeksi Perangkat ({summaryCounts.total})</h2>
                        <p className="text-xs text-slate-500">
                            Klik <strong>Checklist</strong> untuk memeriksa detail per item, atau gunakan <strong>Semua Normal</strong> untuk perangkat yang sehat.
                        </p>
                    </div>
                    {records.length > 0 && (
                        <div className="flex items-center gap-2 text-xs">
                            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">Normal: {summaryCounts.normal}</span>
                            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-medium">Perlu Perhatian: {summaryCounts.needs_attention}</span>
                            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 font-medium">Bermasalah: {summaryCounts.problem_found}</span>
                        </div>
                    )}
                </div>

                {!locationId ? (
                    <div className="py-10 text-center text-sm text-slate-400">
                        Pilih <strong>Lokasi / Poli</strong> di atas untuk memuat daftar perangkat.
                    </div>
                ) : records.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-400">
                        Belum ada perangkat aktif terdaftar di lokasi ini. Tambahkan di menu <strong>Referensi Data</strong>.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {records.map((rec, idx) => {
                            const isExpanded = !!expandedRows[rec.device_reference_id];
                            const showFindingPanel = rec.inspection_result === 'problem_found' || rec.inspection_result === 'needs_attention';
                            return (
                                <div
                                    key={rec.device_reference_id}
                                    className={`rounded-xl border p-4 transition ${rec.inspection_result === 'problem_found'
                                            ? 'border-red-300 bg-red-50/30'
                                            : rec.inspection_result === 'needs_attention'
                                                ? 'border-amber-300 bg-amber-50/30'
                                                : 'border-slate-200 bg-white'
                                        }`}
                                >
                                    {/* Device Row Header */}
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-slate-900">{rec.device_label}</span>
                                                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                                                    {CATEGORY_LABELS[rec.device_category] || rec.device_category}
                                                </span>
                                                {rec.optional_asset_code && (
                                                    <span className="text-xs font-mono text-slate-400">{rec.optional_asset_code}</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {/* Result selector */}
                                            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                                                {(['normal', 'needs_attention', 'problem_found']).map((res) => {
                                                    const active = rec.inspection_result === res;
                                                    const activeStyles = {
                                                        normal: 'bg-emerald-600 text-white',
                                                        needs_attention: 'bg-amber-500 text-white',
                                                        problem_found: 'bg-red-600 text-white',
                                                    }[res];
                                                    return (
                                                        <button
                                                            key={res}
                                                            type="button"
                                                            onClick={() => updateRecord(idx, {
                                                                inspection_result: res,
                                                                create_finding: res === 'problem_found' ? true : rec.create_finding,
                                                            })}
                                                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${active ? activeStyles : 'text-slate-600 hover:bg-slate-100'
                                                                }`}
                                                        >
                                                            {INSPECTION_RESULT_LABELS[res]}
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => markAllChecklistNormal(idx)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                Semua Normal
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => toggleExpand(rec.device_reference_id)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
                                            >
                                                Checklist ({rec.checklist_results.length})
                                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Notes */}
                                    <div className="mt-3">
                                        <input
                                            type="text"
                                            value={rec.notes}
                                            onChange={(e) => updateRecord(idx, { notes: e.target.value })}
                                            placeholder="Catatan pemeriksaan perangkat (opsional)..."
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>

                                    {/* Expandable Checklist */}
                                    {isExpanded && (
                                        <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-2">
                                            <div className="text-xs font-semibold text-slate-600">Item Checklist Kategori:</div>
                                            {rec.checklist_results.map((item, itemIdx) => (
                                                <div
                                                    key={itemIdx}
                                                    className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-lg border border-slate-200 px-3 py-2"
                                                >
                                                    <span className="text-xs text-slate-800">{item.item_label_snapshot}</span>
                                                    <select
                                                        value={item.status}
                                                        onChange={(e) => updateChecklistItem(idx, itemIdx, e.target.value)}
                                                        className="rounded border border-slate-300 px-2 py-1 text-xs font-medium"
                                                    >
                                                        {Object.entries(CHECKLIST_ITEM_LABELS).map(([k, v]) => (
                                                            <option key={k} value={k}>{v}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Inline Finding Panel */}
                                    {showFindingPanel && (
                                        <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-slate-800">
                                                    Detail Temuan Tindak Lanjut
                                                </span>
                                                {rec.inspection_result === 'needs_attention' && (
                                                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={rec.create_finding}
                                                            onChange={(e) => updateRecord(idx, { create_finding: e.target.checked })}
                                                            className="rounded border-slate-300 text-teal-700"
                                                        />
                                                        Buat Temuan Tindak Lanjut
                                                    </label>
                                                )}
                                            </div>

                                            {(rec.inspection_result === 'problem_found' || rec.create_finding) && (
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-lg border border-slate-200">
                                                    <div className="sm:col-span-2">
                                                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Judul Masalah</label>
                                                        <input
                                                            type="text"
                                                            value={rec.issue_title}
                                                            onChange={(e) => updateRecord(idx, { issue_title: e.target.value })}
                                                            placeholder={`Contoh: Gangguan pada ${rec.device_label}`}
                                                            className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <div>
                                                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Kategori</label>
                                                            <select
                                                                value={rec.issue_category}
                                                                onChange={(e) => updateRecord(idx, { issue_category: e.target.value })}
                                                                className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs"
                                                            >
                                                                {ISSUE_CATEGORIES.map((c) => (
                                                                    <option key={c} value={c}>{c}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Dampak</label>
                                                            <select
                                                                value={rec.impact_level}
                                                                onChange={(e) => updateRecord(idx, { impact_level: e.target.value })}
                                                                className="w-full rounded border border-slate-300 px-2 py-1.5 text-xs"
                                                            >
                                                                {Object.entries(IMPACT_LABELS).map(([k, v]) => (
                                                                    <option key={k} value={k}>{v}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div className="sm:col-span-3">
                                                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                                            Deskripsi Masalah {rec.inspection_result === 'problem_found' && <span className="text-red-600">*</span>}
                                                        </label>
                                                        <textarea
                                                            rows={2}
                                                            value={rec.issue_description}
                                                            onChange={(e) => updateRecord(idx, { issue_description: e.target.value })}
                                                            placeholder="Jelaskan gejala kendala yang ditemukan di lapangan..."
                                                            className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Footer Actions */}
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSubmit('draft')}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        Simpan sebagai Draf
                    </button>
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleSubmit('completed')}
                        className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                    >
                        <Send className="w-4 h-4" />
                        Selesaikan Sesi
                    </button>
                </div>
            </div>
        </AppLayout>
    );
}
