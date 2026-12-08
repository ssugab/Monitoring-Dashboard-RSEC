<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AuthController extends Controller
{
    public function showLogin()
    {
        $demoUsers = User::where('is_active', true)
            ->orderByRaw("CASE role WHEN 'technician' THEN 1 WHEN 'supervisor' THEN 2 WHEN 'admin' THEN 3 ELSE 4 END")
            ->get(['id', 'name', 'username', 'email', 'role']);

        return Inertia::render('Auth/Login', [
            'demoUsers' => $demoUsers,
        ]);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $field = filter_var($credentials['login'], FILTER_VALIDATE_EMAIL) ? 'email' : 'username';

        if (Auth::attempt([$field => $credentials['login'], 'password' => $credentials['password'], 'is_active' => true], $request->boolean('remember'))) {
            $request->session()->regenerate();

            return redirect()->intended('/dashboard');
        }

        return back()->withErrors([
            'login' => 'Username/email atau kata sandi tidak sesuai, atau akun nonaktif.',
        ]);
    }

    public function demoSwitch(Request $request)
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'exists:users,username'],
        ]);

        $user = User::where('username', $data['username'])
            ->where('is_active', true)
            ->firstOrFail();

        Auth::login($user);
        $request->session()->regenerate();

        $redirectTo = $request->input('redirect', '/dashboard');

        return redirect($redirectTo)->with('success', "Masuk sebagai {$user->name} ({$this->roleLabel($user->role)}).");
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }

    private function roleLabel(string $role): string
    {
        return match ($role) {
            'admin' => 'Administrator',
            'supervisor' => 'IT Supervisor / Mentor',
            default => 'Teknisi IT',
        };
    }
}
