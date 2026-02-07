<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Account extends Model
{
    use HasFactory;

    protected $fillable = [
        'account_number',
        'account_holder_id',
        'account_type_id',
        'nickname',
        'current_balance',
        'available_balance',
        'status',
        'opened_date',
        'closed_date',
        'last_transaction_date'
    ];

    protected $casts = [
        'current_balance' => 'decimal:2',
        'available_balance' => 'decimal:2',
        'opened_date' => 'date',
        'closed_date' => 'date',
        'last_transaction_date' => 'datetime'
    ];

    protected $attributes = [
        'status' => 'active'
    ];

    public function accountHolder()
    {
        return $this->belongsTo(AccountHolder::class);
    }

    public function accountType()
    {
        return $this->belongsTo(AccountType::class);
    }

    public function fromTransactions()
    {
        return $this->hasMany(Transaction::class, 'from_account_id');
    }

    public function toTransactions()
    {
        return $this->hasMany(Transaction::class, 'to_account_id');
    }

    public function getFullAccountInfoAttribute()
    {
        return "{$this->account_number} - {$this->accountHolder->full_name}";
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeSuspended($query)
    {
        return $query->where('status', 'suspended');
    }

    public function scopeByAccountNumber($query, $accountNumber)
    {
        return $query->where('account_number', $accountNumber);
    }
}