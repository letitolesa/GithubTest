<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TransactionApproval extends Model
{
    use HasFactory;

    protected $fillable = [
        'transaction_id',
        'approver_id',
        'approval_type',
        'status',
        'notes',
        'approved_at'
    ];

    protected $casts = [
        'approved_at' => 'datetime'
    ];

    protected $attributes = [
        'status' => 'pending'
    ];

    public function transaction()
    {
        return $this->belongsTo(Transaction::class);
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approver_id');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function approve($notes = null)
    {
        $this->update([
            'status' => 'approved',
            'notes' => $notes,
            'approved_at' => now()
        ]);
    }

    public function reject($notes = null)
    {
        $this->update([
            'status' => 'rejected',
            'notes' => $notes,
            'approved_at' => now()
        ]);
    }
}