import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    CalendarClock,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    Cpu,
    Repeat,
    Wrench,
} from 'lucide-react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AppLayout from '@/Layouts/AppLayout';
import StatusBadge from '@/Components/StatusBadge';
import {
    CATEGORY_LABELS,
    FINDING_STATUS_LABELS,
    IMPACT_LABELS,
    SESSION_STATUS_LABELS,
    SESSION_TYPE_LABELS,
    formatDateId,
} from '@/lib/constants';

const PERIODS = [
    { key: 'today', label: 'Hari Ini' },
    { key: '7d', label: '7 Hari' },
    { key: '30d', label: '30 Hari' },
    { key: 'all', label: 'Semua' },
];

export default function DashboardIndex({ period, kpis, charts, pendingFollowUps, recentSessions }) {
    const handlePeriodChange = (newPeriod) => {
        router.get('/dashboard', { period: newPeriod }, { preserveState: true, preserveScroll: true });
    };

    const kpiCards = [
        { label: 'Total Sesi Monitoring', value: kpis.total_sessions, icon: ClipboardCheck, tone: 'text-slate-700 bg-slate-100' },
        { label: 'Perangkat Diperiksa', value: kpis.total_inspected, icon: Cpu, tone: 'text-sky-700 bg-sky-100' },
        { label: 'Hasil Normal', value: kpis.normal_count, icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-100' },
        { label: 'Perlu Perhatian', value: kpis.needs_attention_count, icon: Clock, tone: 'text-amber-700 bg-amber-100' },
        { label: 'Bermasalah', value: kpis.problem_found_count, icon: AlertTriangle, tone: 'text-red-700 bg-red-100' },
        { label: 'Temuan Perlu Tindak Lanjut', value: kpis.open_findings_count, icon: Wrench, tone: 'text-amber-700 bg-amber-100' },
        { label: 'Selesai & Terverifikasi', value: kpis.resolved_verified_count, icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-100' },
        {
            label: 'Maintenance Jatuh Tempo / Terlambat',
            value: `${kpis.maintenance_due_count} / ${kpis.maintenance_overdue_count}`,
            icon: CalendarClock,
            tone: kpis.maintenance_overdue_count > 0 ? 'text-red-700 bg-red-100' : 'text-sky-700 bg-sky-100',
        },
    ];

    const hasInspectionData = charts.inspectionDistribution.some((d) => d.value > 0);

    return (
        <AppLayout title="Dashboard Overview">
            <Head title="Dashboard Overview" />

            {/* Period Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-600">
                        Ringkasan kesiapan infrastruktur IT rumah sakit berdasarkan catatan inspeksi aktual.
                    </p>
                </div>
                <div className="inline-flex rounded-lg bg-white border border-slate-200 p-1 shadow-2xs">
                    {PERIODS.map((p) => (
                        <button
                            key={p.key}
                            type="button"
                            onClick={() => handlePeriodChange(p.key)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                                period === p.key
                                    ? 'bg-teal-700 text-white'
                                    : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {kpiCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                                <span className={`p-1.5 rounded-lg ${card.tone}`}>
                                    <Icon className="w-4 h-4" />
                                </span>
                            </div>
                            <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                        </div>
                    );
                })}
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Distribusi Hasil Inspeksi */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-slate-900 mb-4">Distribusi Hasil Inspeksi</h2>
                    {hasInspectionData ? (
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={charts.inspectionDistribution}
                                        dataKey="value"
                                        nameKey="name"
                                        innerRadius={52}
                                        outerRadius={80}
                                        paddingAngle={3}
                                    >
                                        {charts.inspectionDistribution.map((entry) => (
                                            <Cell key={entry.name} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-56 flex items-center justify-center text-xs text-slate-400">Belum ada data inspeksi pada periode ini.</div>
                    )}
                    <div className="flex justify-center gap-4 mt-2 text-xs">
                        {charts.inspectionDistribution.map((d) => (
                            <div key={d.name} className="flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                                <span className="text-slate-600">{d.name}: <strong>{d.value}</strong></span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Temuan per Kategori Perangkat */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-slate-900 mb-4">Temuan per Kategori Perangkat</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={charts.findingsByCategory} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" />
                                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                                <Tooltip />
                                <Bar dataKey="total" name="Jumlah Temuan" fill="#0f766e" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Temuan per Lokasi / Poli */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <h2 className="text-sm font-bold text-slate-900 mb-4">Temuan per Lokasi / Poli</h2>
                    <div className="h-64">
                        {charts.findingsByLocation.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={charts.findingsByLocation} layout="vertical" margin={{ top: 5, right: 15, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                                    <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11 }} />
                                    <Tooltip />
                                    <Bar dataKey="total" name="Temuan" fill="#d97706" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-xs text-slate-400">Belum ada temuan pada periode ini.</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Charts Row 2: Recurring Devices & Monthly Trend */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Repeat className="w-4 h-4 text-red-600" />
                            <h2 className="text-sm font-bold text-slate-900">Perangkat dengan Gangguan Berulang</h2>
                        </div>
                        <Link href="/findings" className="text-xs font-medium text-teal-700 hover:underline">
                            Lihat Semua
                        </Link>
                    </div>
                    {charts.recurringDevices.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {charts.recurringDevices.map((dev) => (
                                <div key={dev.device_id} className="py-2.5 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="text-sm font-semibold text-slate-900">{dev.device_label}</div>
                                        <div className="text-xs text-slate-500">
                                            {CATEGORY_LABELS[dev.device_category] || dev.device_category} • {dev.location_name}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                                            {dev.finding_count} temuan
                                        </span>
                                        {dev.open_count > 0 && (
                                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                                {dev.open_count} aktif
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-400 py-8 text-center">Belum ada data gangguan berulang.</p>
                    )}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <div className="flex items-center gap-2 mb-4">
                        <Activity className="w-4 h-4 text-teal-700" />
                        <h2 className="text-sm font-bold text-slate-900">Tren Temuan & Penyelesaian</h2>
                    </div>
                    <div className="h-56">
                        {charts.monthlyTrend.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={charts.monthlyTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="temuan" name="Total Temuan" stroke="#dc2626" fill="#fecaca" />
                                    <Area type="monotone" dataKey="selesai" name="Selesai/Terverifikasi" stroke="#16a34a" fill="#bbf7d0" />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-xs text-slate-400">Belum ada data tren.</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Widgets */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Pending Follow-ups */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-bold text-slate-900">Temuan Menunggu Tindak Lanjut</h2>
                        <Link href="/findings?tab=pending" className="text-xs font-medium text-teal-700 hover:underline">
                            Kelola Temuan
                        </Link>
                    </div>
                    {pendingFollowUps.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {pendingFollowUps.map((f) => (
                                <Link
                                    key={f.id}
                                    href={`/findings/${f.id}`}
                                    className="block py-2.5 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-semibold text-slate-900 truncate">{f.issue_title}</span>
                                        <StatusBadge
                                            status={f.current_follow_up_status}
                                            label={FINDING_STATUS_LABELS[f.current_follow_up_status]}
                                        />
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                                        <span className="font-mono">{f.finding_code}</span>
                                        <span>•</span>
                                        <span>{f.device_reference?.device_label}</span>
                                        <span>•</span>
                                        <span>Dampak: {IMPACT_LABELS[f.impact_level] || f.impact_level}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-400 py-6 text-center">Semua temuan sudah ditindaklanjuti.</p>
                    )}
                </div>

                {/* Recent Monitoring Sessions */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-bold text-slate-900">Aktivitas Monitoring Terbaru</h2>
                        <Link href="/sessions" className="text-xs font-medium text-teal-700 hover:underline">
                            Semua Sesi
                        </Link>
                    </div>
                    {recentSessions.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {recentSessions.map((s) => (
                                <Link
                                    key={s.id}
                                    href={`/sessions/${s.id}`}
                                    className="block py-2.5 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-semibold text-slate-900 truncate">
                                            {s.location?.room_name} ({s.inspection_records_count} perangkat)
                                        </span>
                                        <StatusBadge status={s.status} label={SESSION_STATUS_LABELS[s.status]} />
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                                        <span className="font-mono">{s.session_code}</span>
                                        <span>•</span>
                                        <span>{SESSION_TYPE_LABELS[s.session_type]}</span>
                                        <span>•</span>
                                        <span>{formatDateId(s.session_date)}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-400 py-6 text-center">Belum ada sesi monitoring.</p>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
