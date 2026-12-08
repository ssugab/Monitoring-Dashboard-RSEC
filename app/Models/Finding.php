<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Finding extends Model
{
    protected $fillable = [
        'finding_code',
        'inspection_record_id',
        'device_reference_id',
        'location_id',
        'issue_title',
        'issue_description',
        'issue_category',
        'impact_level',
        'current_follow_up_status',
        'resolution_notes',
        'resolved_at',
        'resolved_by',
        'verified_at',
        'verified_by',
    ];

    protected function casts(): array
    {
        return [
            'resolved_at' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }

    public function inspectionRecord(): BelongsTo
    {
        return $this->belongsTo(InspectionRecord::class, 'inspection_record_id');
    }

    public function deviceReference(): BelongsTo
    {
        return $this->belongsTo(DeviceReference::class, 'device_reference_id');
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class, 'location_id');
    }

    public function resolver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'resolved_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function histories(): HasMany
    {
        return $this->hasMany(FindingStatusHistory::class, 'finding_id')->orderBy('changed_at', 'asc')->orderBy('id', 'asc');
    }
}
