<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\AccountType;
use Illuminate\Http\Request;

class LookupController extends Controller
{
    // Get all active account types
    public function getAccountTypes(Request $request)
    {
        $query = AccountType::where('is_active', true);

        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        $accountTypes = $query->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => $accountTypes
        ]);
    }

    // Get ID types
    public function getIdTypes()
    {
        $idTypes = [
            ['value' => 'national_id', 'label' => 'National ID'],
            ['value' => 'passport', 'label' => 'Passport'],
            ['value' => 'driving_license', 'label' => 'Driving License'],
        ];

        return response()->json([
            'success' => true,
            'data' => $idTypes
        ]);
    }
}