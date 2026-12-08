<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class InspectionRecord extends Model
{
    protected $fillable = [
        'session_id',
        'device_reference_id',
        'device_label_snapshot',
        'device_category_snapshot',
        'location_snapshot',
        'inspection_result',
        'notes',
        'inspected_at',
        'inspected_by',
    ];

    protected function casts(): array
    {
        return [
            'inspected_at' => 'datetime',
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(MonitoringSession::class, 'session_id');
    }

    public function deviceReference(): BelongsTo
    {
        return $this->belongsTo(DeviceReference::class, 'device_reference_id');
    }

    public function inspector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'inspected_by');
    }

    public function checklistResults(): HasMany
    {
        return $this->hasMany(InspectionChecklistResult::class, 'inspection_record_id');
    }

    public function finding(): HasOne
    {
        return $this->hasOne(Finding::class, 'inspection_record_id');
    }
}
