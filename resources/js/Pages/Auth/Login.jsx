import React from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { ROLE_LABELS } from '@/lib/constants';

export default function Login({ demoUsers = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        login: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    const handleDemoLogin = (username) => {
        router.post('/demo-switch', { username, redirect: '/dashboard' });
    };

    return (
        <>
            <Head title="Masuk" />
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    {/* Left: Login Form */}
                    <div className="p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-teal-700 text-white flex items-center justify-center">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-slate-900">HINTS IT Operations</h1>
                                <p className="text-xs text-slate-500">Monitoring Kesiapan Infrastruktur IT RSUD</p>
                            </div>
                        </div>

                        <h2 className="text-base font-semibold text-slate-900 mb-1">Masuk ke Sistem</h2>
                        <p className="text-xs text-slate-500 mb-5">Gunakan akun internal Tim IT RSUD atau pilih akun demo di samping.</p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Username atau Email</label>
                                <input
                                    type="text"
                                    value={data.login}
                                    onChange={(e) => setData('login', e.target.value)}
                                    placeholder="contoh: teknisi"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                                    required
                                />
                                {errors.login && <p className="mt-1 text-xs text-red-600">{errors.login}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">Kata Sandi</label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50 transition"
                            >
                                {processing ? 'Memproses...' : 'Masuk'}
                            </button>
                        </form>
                    </div>

                    {/* Right: Demo Switcher */}
                    <div className="bg-slate-50 p-8 border-t md:border-t-0 md:border-l border-slate-200 flex flex-col justify-center">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-2">
                            <UserCheck className="w-4 h-4 text-teal-700" />
                            Akses Cepat Akun Demo
                        </div>
                        <p className="text-xs text-slate-500 mb-4">
                            Klik salah satu peran di bawah untuk langsung mencoba alur kerja sesuai hak akses (kata sandi default: <code className="bg-slate-200 px-1 rounded">password123</code>).
                        </p>

                        <div className="space-y-2.5">
                            {demoUsers.map((u) => (
                                <button
                                    key={u.id}
                                    type="button"
                                    onClick={() => handleDemoLogin(u.username)}
                                    className="w-full text-left rounded-xl bg-white border border-slate-200 p-3.5 hover:border-teal-500 hover:bg-teal-50/40 transition shadow-2xs"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-semibold text-slate-900">{u.name}</span>
                                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                                            {ROLE_LABELS[u.role] || u.role}
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-500 mt-0.5">@{u.username} • {u.email}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
