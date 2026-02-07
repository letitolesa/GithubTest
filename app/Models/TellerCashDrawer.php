<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TellerCashDrawer extends Model
{
    use HasFactory;

    protected $fillable = [
        'teller_id',
        'date',
        'opening_time',
        'closing_time',
        'opening_total',
        'closing_total',
        'status',
        'verified_by',
        'verified_at',
        'discrepancy',
        'discrepancy_notes'
    ];

    protected $casts = [
        'date' => 'date',
        'opening_time' => 'datetime',
        'closing_time' => 'datetime',
        'opening_total' => 'decimal:2',
        'closing_total' => 'decimal:2',
        'discrepancy' => 'decimal:2',
        'verified_at' => 'datetime'
    ];

    protected $attributes = [
        'status' => 'open'
    ];

    public function teller()
    {
        return $this->belongsTo(Teller::class);
    }

    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function denominations()
    {
        return $this->hasMany(TellerCashDenomination::class);
    }

    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }

    public function scopeForDate($query, $date)
    {
        return $query->where('date', $date);
    }

    public function getCashTotalAttribute()
    {
        return $this->denominations->sum('total_amount');
    }
}