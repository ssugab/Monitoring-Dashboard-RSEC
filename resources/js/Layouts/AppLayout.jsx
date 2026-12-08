import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    BarChart3,
    CalendarClock,
    ClipboardCheck,
    Database,
    LogOut,
    Menu,
    PlusCircle,
    ShieldCheck,
    UserCheck,
    X,
} from 'lucide-react';
import { ROLE_LABELS } from '@/lib/constants';

const NAV_ITEMS = [
    { href: '/dashboard', label: 'Dashboard Overview', icon: Activity, match: '/dashboard' },
    { href: '/sessions', label: 'Sesi Monitoring', icon: ClipboardCheck, match: '/sessions' },
    { href: '/findings', label: 'Temuan & Tindak Lanjut', icon: AlertTriangle, match: '/findings' },
    { href: '/maintenance', label: 'Preventive Maintenance', icon: CalendarClock, match: '/maintenance' },
    { href: '/reports', label: 'Laporan & Analitik', icon: BarChart3, match: '/reports' },
    { href: '/master', label: 'Referensi Data', icon: Database, match: '/master' },
];

const DEMO_ACCOUNTS = [
    { username: 'teknisi', label: 'Teknisi IT' },
    { username: 'mentor', label: 'Supervisor / Mentor' },
    { username: 'admin', label: 'Administrator' },
];

export default function AppLayout({ title, children }) {
    const { auth, flash } = usePage().props;
    const currentUrl = usePage().url;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const user = auth?.user;

    const handleDemoSwitch = (username) => {
        router.post('/demo-switch', {
            username,
            redirect: currentUrl,
        });
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-68 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center shadow-sm">
                            <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-sm font-bold text-slate-900 leading-tight">HINTS IT Ops</div>
                            <div className="text-[11px] text-slate-500">Readiness Monitoring RSUD</div>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="px-4 pt-4 pb-2">
                    <Link
                        href="/sessions/create"
                        className="w-full flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition"
                    >
                        <PlusCircle className="w-4 h-4" />
                        Buat Sesi Monitoring
                    </Link>
                </div>

                <div className="px-4 py-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                        Operasional Infrastruktur IT
                    </div>
                    <nav className="space-y-1">
                        {NAV_ITEMS.map((item) => {
                            const Icon = item.icon;
                            const active = currentUrl.startsWith(item.match) || (item.match === '/sessions' && currentUrl.startsWith('/inspections'));
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                        active
                                            ? 'bg-teal-50 text-teal-800 border border-teal-200/70'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                                >
                                    <Icon className={`w-4 h-4 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto p-4 border-t border-slate-200 space-y-3">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                            <UserCheck className="w-3.5 h-3.5 text-teal-700" />
                            Demo Role Switcher
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                            {DEMO_ACCOUNTS.map((acc) => {
                                const isCurrent = user?.username === acc.username;
                                return (
                                    <button
                                        key={acc.username}
                                        type="button"
                                        onClick={() => handleDemoSwitch(acc.username)}
                                        className={`text-left px-2.5 py-1.5 rounded text-xs font-medium transition ${
                                            isCurrent
                                                ? 'bg-teal-700 text-white'
                                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                                        }`}
                                    >
                                        {acc.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {user && (
                        <div className="flex items-center justify-between gap-2 px-1">
                            <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-900 truncate">{user.name}</div>
                                <div className="text-xs text-slate-500 truncate">{ROLE_LABELS[user.role] || user.role}</div>
                            </div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                title="Keluar"
                                className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <h1 className="text-lg font-bold text-slate-900 truncate">{title || 'HINTS IT Monitoring'}</h1>
                    </div>
                    <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                        <span>RSUD IT Readiness System</span>
                    </div>
                </header>

                <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-5">
                    {flash?.success && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                            {flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
