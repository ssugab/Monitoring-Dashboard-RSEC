<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Location extends Model
{
    protected $fillable = [
        'building_name',
        'floor_name',
        'room_name',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function devices(): HasMany
    {
        return $this->hasMany(DeviceReference::class);
    }

    public function monitoringSessions(): HasMany
    {
        return $this->hasMany(MonitoringSession::class);
    }

    public function getFullNameAttribute(): string
    {
        return "{$this->building_name} - {$this->floor_name} - {$this->room_name}";
    }
}
