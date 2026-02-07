<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class CashRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'teller_id',
        'request_type',
        'amount',
        'status',
        'approved_by',
        'request_date',
        'approval_date',
        'completion_date',
        'reason',
        'notes',
        'denominations',
        'fulfilled_denominations'
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'request_date' => 'datetime',
        'approval_date' => 'datetime',
        'completion_date' => 'datetime',
        'denominations' => 'array',
        'fulfilled_denominations' => 'array'
    ];

    protected $attributes = [
        'status' => 'pending'
    ];

    public function teller()
    {
        return $this->belongsTo(Teller::class);
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopeForTeller($query, $tellerId)
    {
        return $query->where('teller_id', $tellerId);
    }

    public function isVaultToTeller()
    {
        return $this->request_type === 'vault_to_teller';
    }
}