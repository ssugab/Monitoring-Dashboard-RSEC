<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class MonitoringSession extends Model
{
    protected $fillable = [
        'session_code',
        'session_type',
        'session_date',
        'start_time',
        'end_time',
        'inspector_id',
        'location_id',
        'assignment_reference',
        'follow_up_finding_id',
        'maintenance_schedule_id',
        'notes',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'session_date' => 'date:Y-m-d',
        ];
    }

    public function inspector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'inspector_id');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function followUpFinding(): BelongsTo
    {
        return $this->belongsTo(Finding::class, 'follow_up_finding_id');
    }

    public function maintenanceSchedule(): BelongsTo
    {
        return $this->belongsTo(MaintenanceSchedule::class, 'maintenance_schedule_id');
    }

    public function inspectionRecords(): HasMany
    {
        return $this->hasMany(InspectionRecord::class, 'session_id');
    }

    public function maintenanceRecord(): HasOne
    {
        return $this->hasOne(MaintenanceRecord::class, 'monitoring_session_id');
    }
}
