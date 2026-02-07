<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Teller extends Model
{
    use HasFactory;

    // Use the User ID as the primary key
    protected $primaryKey = 'id';

    // Disable auto-incrementing since we are manually assigning the User ID
    public $incrementing = false;

    protected $fillable = [
        'id',             // Added this to allow saving the User ID from the form
        'employee_id',
        'is_active',
        'hire_date'
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'hire_date' => 'date'
    ];

    /**
     * Relationship with the User model
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'id');
    }

    public function cashDrawers()
    {
        return $this->hasMany(TellerCashDrawer::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }

    public function cashRequests()
    {
        return $this->hasMany(CashRequest::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}