<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Vault extends Model
{
    use HasFactory;

    protected $table = 'vault';

    protected $fillable = [
        'name',
        'total_cash',
        'minimum_threshold',
        'maximum_capacity',
        'last_audit_date',
        'notes'
    ];

    protected $casts = [
        'total_cash' => 'decimal:2',
        'minimum_threshold' => 'decimal:2',
        'maximum_capacity' => 'decimal:2',
        'last_audit_date' => 'date'
    ];

    public function denominations()
    {
        return $this->hasMany(VaultCashDenomination::class);
    }

    public function getCashPercentageAttribute()
    {
        if ($this->maximum_capacity == 0) return 0;
        return ($this->total_cash / $this->maximum_capacity) * 100;
    }

    public function isBelowThreshold()
    {
        return $this->total_cash < $this->minimum_threshold;
    }
}