<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TellerCashDenomination extends Model
{
    use HasFactory;

    protected $fillable = [
        'teller_cash_drawer_id',
        'denomination_value',
        'quantity',
        'type'
    ];

    protected $casts = [
        'denomination_value' => 'decimal:2',
        'quantity' => 'integer'
    ];

    public function cashDrawer()
    {
        return $this->belongsTo(TellerCashDrawer::class);
    }
}