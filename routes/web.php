<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FindingController;
use App\Http\Controllers\MaintenanceController;
use App\Http\Controllers\MasterDataController;
use App\Http\Controllers\MonitoringSessionController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect('/dashboard'));

Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login']);
Route::post('/demo-switch', [AuthController::class, 'demoSwitch'])->name('demo.switch');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Monitoring Sessions & Batch Inspection
    Route::get('/sessions', [MonitoringSessionController::class, 'index'])->name('sessions.index');
    Route::get('/sessions/create', [MonitoringSessionController::class, 'create'])->name('sessions.create');
    Route::post('/sessions', [MonitoringSessionController::class, 'store'])->name('sessions.store');
    Route::get('/sessions/{session}', [MonitoringSessionController::class, 'show'])->name('sessions.show');
    Route::get('/sessions/{session}/edit', [MonitoringSessionController::class, 'edit'])->name('sessions.edit');
    Route::put('/sessions/{session}', [MonitoringSessionController::class, 'update'])->name('sessions.update');
    Route::get('/inspections', [MonitoringSessionController::class, 'inspections'])->name('inspections.index');

    // Findings & Audit Trail
    Route::get('/findings', [FindingController::class, 'index'])->name('findings.index');
    Route::get('/findings/{finding}', [FindingController::class, 'show'])->name('findings.show');
    Route::post('/findings/{finding}/status', [FindingController::class, 'updateStatus'])->name('findings.status');

    // Preventive Maintenance
    Route::get('/maintenance', [MaintenanceController::class, 'index'])->name('maintenance.index');
    Route::post('/maintenance', [MaintenanceController::class, 'store'])->name('maintenance.store');
    Route::post('/maintenance/{schedule}/clone', [MaintenanceController::class, 'cloneSchedule'])->name('maintenance.clone');
    Route::post('/maintenance/{schedule}/cancel', [MaintenanceController::class, 'cancel'])->name('maintenance.cancel');

    // Reports & CSV Export
    Route::get('/reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/reports/export-csv', [ReportController::class, 'exportCsv'])->name('reports.export');

    // Master Data Reference (viewable by all authenticated users, mutations restricted to Admin)
    Route::get('/master', [MasterDataController::class, 'index'])->name('master.index');
    Route::middleware('role:admin')->group(function () {
        Route::post('/master/locations', [MasterDataController::class, 'storeLocation']);
        Route::post('/master/locations/{location}/toggle', [MasterDataController::class, 'toggleLocation']);
        Route::post('/master/devices', [MasterDataController::class, 'storeDevice']);
        Route::post('/master/devices/{device}/toggle', [MasterDataController::class, 'toggleDevice']);
        Route::post('/master/checklist-items', [MasterDataController::class, 'storeChecklistItem']);
        Route::delete('/master/checklist-items/{item}', [MasterDataController::class, 'deleteChecklistItem']);
        Route::post('/master/users', [MasterDataController::class, 'storeUser']);
        Route::post('/master/users/{user}/toggle', [MasterDataController::class, 'toggleUser']);
    });
});
