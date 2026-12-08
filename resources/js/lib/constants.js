export const ROLE_LABELS = {
    technician: 'Teknisi IT',
    supervisor: 'IT Supervisor / Mentor',
    admin: 'Administrator',
};

export const CATEGORY_LABELS = {
    komputer: 'Komputer',
    jaringan: 'Jaringan',
    printer: 'Printer',
    finger_bpjs: 'Finger BPJS',
    webcam_bpjs: 'Webcam BPJS',
    lainnya: 'Lainnya',
};

export const SESSION_TYPE_LABELS = {
    routine: 'Monitoring Rutin',
    assigned: 'Monitoring yang Ditugaskan',
    follow_up: 'Inspeksi Lanjutan',
    preventive_maintenance: 'Maintenance Pencegahan',
};

export const SESSION_STATUS_LABELS = {
    draft: 'Draf',
    completed: 'Selesai',
};

export const INSPECTION_RESULT_LABELS = {
    normal: 'Normal',
    needs_attention: 'Perlu Perhatian',
    problem_found: 'Bermasalah',
};

export const CHECKLIST_ITEM_LABELS = {
    normal: 'Normal',
    needs_attention: 'Perlu Perhatian',
    problem: 'Bermasalah',
    not_checked: 'Belum Diperiksa',
    na: 'N/A',
};

export const FINDING_STATUS_LABELS = {
    needs_follow_up: 'Butuh Tindak Lanjut',
    reported: 'Dilaporkan',
    in_progress: 'Diproses',
    waiting: 'Menunggu',
    resolved: 'Selesai',
    verified: 'Terverifikasi',
    reopened: 'Dibuka Kembali',
};

export const IMPACT_LABELS = {
    low: 'Rendah',
    medium: 'Sedang',
    high: 'Tinggi',
    critical: 'Kritis',
};

export const MAINTENANCE_STATUS_LABELS = {
    scheduled: 'Terjadwal',
    due: 'Jatuh Tempo',
    overdue: 'Terlambat',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
};

export const FREQUENCY_LABELS = {
    one_time: 'Sekali Jalan',
    weekly: 'Mingguan',
    monthly: 'Bulanan',
    custom: 'Kustom',
};

export const STATUS_COLORS = {
    // Green
    normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    // Amber
    needs_attention: 'bg-amber-50 text-amber-700 border-amber-200',
    in_progress: 'bg-amber-50 text-amber-700 border-amber-200',
    due: 'bg-amber-50 text-amber-700 border-amber-200',
    reopened: 'bg-amber-50 text-amber-700 border-amber-200',
    needs_follow_up: 'bg-amber-50 text-amber-700 border-amber-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    // Red
    problem_found: 'bg-red-50 text-red-700 border-red-200',
    problem: 'bg-red-50 text-red-700 border-red-200',
    overdue: 'bg-red-50 text-red-700 border-red-200',
    critical: 'bg-red-50 text-red-700 border-red-200',
    high: 'bg-red-50 text-red-700 border-red-200',
    // Blue
    reported: 'bg-sky-50 text-sky-700 border-sky-200',
    scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
    waiting: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    resolved: 'bg-teal-50 text-teal-700 border-teal-200',
    // Gray
    draft: 'bg-slate-100 text-slate-700 border-slate-200',
    not_checked: 'bg-slate-100 text-slate-600 border-slate-200',
    na: 'bg-slate-100 text-slate-500 border-slate-200',
    cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
    low: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function formatDateId(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function formatDateTimeId(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
