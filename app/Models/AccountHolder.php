<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class AccountHolder extends Model
{
    use HasFactory;

    protected $fillable = [
        'full_name',
        'id_number',
        'email',
        'image_path',
        'signature_path',
        'id_image_path',
        'date_of_birth',
        'phone_number',
        'address',
        'city',
        'country',
        'postal_code',
        'is_active'
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'is_active' => 'boolean'
    ];

    public function accounts()
    {
        return $this->hasMany(Account::class);
    }

    public function activeAccounts()
    {
        return $this->accounts()->where('status', 'active');
    }

    public function getAgeAttribute()
    {
        return $this->date_of_birth ? $this->date_of_birth->age : null;
    }
}