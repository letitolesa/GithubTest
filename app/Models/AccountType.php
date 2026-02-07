<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class AccountType extends Model
{
    use HasFactory;

    protected $fillable = [
        'type_name',
        'interest_rate',
        'minimum_balance',
        'withdrawal_limit',
        'withdrawal_fee_percentage',
        'high_value_threshold',
        'is_active'
    ];

    protected $casts = [
        'interest_rate' => 'decimal:2',
        'minimum_balance' => 'decimal:2',
        'withdrawal_limit' => 'decimal:2',
        'withdrawal_fee_percentage' => 'decimal:2',
        'high_value_threshold' => 'decimal:2',
        'is_active' => 'boolean'
    ];

    public function accounts()
    {
        return $this->hasMany(Account::class);
    }
}