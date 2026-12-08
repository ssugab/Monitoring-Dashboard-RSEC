<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MaintenanceSchedule extends Model
{
    protected $fillable = [
        'title',
        'location_id',
        'device_reference_id',
        'device_category',
        'frequency',
        'custom_interval_days',
        'next_due_date',
        'status',
        'assigned_to_id',
        'notes',
    ];

    protected $appends = ['effective_status'];

    protected function casts(): array
    {
        return [
            'next_due_date' => 'date:Y-m-d',
        ];
    }

    public function getEffectiveStatusAttribute(): string
    {
        if ($this->status !== 'scheduled') {
            return $this->status;
        }

        $today = Carbon::today();
        $dueDate = Carbon::parse($this->next_due_date)->startOfDay();

        if ($dueDate->lt($today)) {
            return 'overdue';
        }

        if ($dueDate->eq($today) || $dueDate->lte($today->copy()->addDays(2))) {
            return 'due';
        }

        return 'scheduled';
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function deviceReference(): BelongsTo
    {
        return $this->belongsTo(DeviceReference::class, 'device_reference_id');
    }

    public function assignedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to_id');
    }

    public function records(): HasMany
    {
        return $this->hasMany(MaintenanceRecord::class, 'maintenance_schedule_id');
    }
}
