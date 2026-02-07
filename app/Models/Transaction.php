<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'transaction_reference',
        'from_account_id',
        'to_account_id',
        'teller_id',
        'amount',
        'service_fee',
        'transaction_type',
        'status',
        'description',
        'balance_before',
        'balance_after',
        'requires_approval',
        'approved_by',
        'approval_date',
        'approval_notes',
        'transaction_date'
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'service_fee' => 'decimal:2',
        'balance_before' => 'decimal:2',
        'balance_after' => 'decimal:2',
        'requires_approval' => 'boolean',
        'approval_date' => 'datetime',
        'transaction_date' => 'datetime'
    ];

    protected $attributes = [
        'status' => 'pending'
    ];

    public function fromAccount()
    {
        return $this->belongsTo(Account::class, 'from_account_id');
    }

    public function toAccount()
    {
        return $this->belongsTo(Account::class, 'to_account_id');
    }

    public function teller()
    {
        return $this->belongsTo(Teller::class);
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function approvals()
    {
        return $this->hasMany(TransactionApproval::class);
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeNeedsApproval($query)
    {
        return $query->where('requires_approval', true);
    }

    public function scopeForAccount($query, $accountId)
    {
        return $query->where(function($q) use ($accountId) {
            $q->where('from_account_id', $accountId)
              ->orWhere('to_account_id', $accountId);
        });
    }
}