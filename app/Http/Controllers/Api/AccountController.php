<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\AccountHolder;
use App\Models\AccountType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AccountController extends Controller
{
    /**
     * Get all active account types for dropdown
     */
    public function getAccountTypes()
    {
        try {
            $accountTypes = AccountType::where('is_active', true)
                ->select('id', 'type_name', 'minimum_balance', 'interest_rate', 'withdrawal_limit')
                ->orderBy('type_name')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $accountTypes
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch account types'
            ], 500);
        }
    }

    /**
     * Search account holders by name, ID number, or email
     */
    public function searchAccountHolders(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'search' => 'required|string|min:2'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Search term must be at least 2 characters'
            ], 422);
        }

        try {
            $search = $request->search;
            
            $accountHolders = AccountHolder::where('is_active', true)
                ->where(function($query) use ($search) {
                    $query->where('full_name', 'like', "%{$search}%")
                          ->orWhere('id_number', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%")
                          ->orWhere('phone_number', 'like', "%{$search}%");
                })
                ->select('id', 'full_name', 'id_number', 'email', 'phone_number')
                ->orderBy('full_name')
                ->limit(15)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $accountHolders
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to search account holders'
            ], 500);
        }
    }

    /**
     * Get account holder details by ID
     */
    public function getAccountHolder($id)
    {
        try {
            $accountHolder = AccountHolder::with(['accounts' => function($query) {
                $query->with('accountType')
                      ->where('status', 'active')
                      ->select('id', 'account_number', 'account_type_id', 'current_balance', 'nickname', 'status');
            }])->find($id);

            if (!$accountHolder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Account holder not found'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $accountHolder
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch account holder details'
            ], 500);
        }
    }

    /**
     * Check if account holder already has same account type
     */
    public function checkExistingAccount(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'account_holder_id' => 'required|exists:account_holders,id',
            'account_type_id' => 'required|exists:account_types,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid input data'
            ], 422);
        }

        try {
            $existingAccount = Account::where('account_holder_id', $request->account_holder_id)
                ->where('account_type_id', $request->account_type_id)
                ->where('status', 'active')
                ->first();

            return response()->json([
                'success' => true,
                'data' => [
                    'exists' => $existingAccount ? true : false,
                    'account' => $existingAccount ? [
                        'account_number' => $existingAccount->account_number,
                        'nickname' => $existingAccount->nickname,
                        'current_balance' => $existingAccount->current_balance,
                        'created_at' => $existingAccount->created_at->format('Y-m-d'),
                    ] : null
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to check existing account'
            ], 500);
        }
    }

    /**
     * Generate unique account number
     */
    private function generateAccountNumber()
    {
        do {
            // Format: BK-YYYYMMDD-RANDOM6DIGITS
            $accountNumber = 'BK-' . date('Ymd') . '-' . strtoupper(Str::random(6));
        } while (Account::where('account_number', $accountNumber)->exists());
        
        return $accountNumber;
    }

    /**
     * Create new account
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'account_holder_id' => 'required|exists:account_holders,id',
            'account_type_id' => 'required|exists:account_types,id',
            'nickname' => 'nullable|string|max:50',
            'initial_deposit' => 'required|numeric|min:0',
            'opened_date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $accountHolder = AccountHolder::findOrFail($request->account_holder_id);
            $accountType = AccountType::findOrFail($request->account_type_id);

            // Validation checks
            if (!$accountHolder->is_active) {
                throw new \Exception('Account holder is inactive');
            }

            if (!$accountType->is_active) {
                throw new \Exception('Account type is inactive');
            }

            if ($request->initial_deposit < $accountType->minimum_balance) {
                throw new \Exception('Initial deposit must be at least ' . number_format($accountType->minimum_balance, 2));
            }

            // Check for existing account of same type
            $existingAccount = Account::where('account_holder_id', $request->account_holder_id)
                ->where('account_type_id', $request->account_type_id)
                ->where('status', 'active')
                ->exists();

            if ($existingAccount) {
                throw new \Exception('Account holder already has an active account of this type');
            }

            // Generate account number
            $accountNumber = $this->generateAccountNumber();

            // Create account
            $account = Account::create([
                'account_number' => $accountNumber,
                'account_holder_id' => $request->account_holder_id,
                'account_type_id' => $request->account_type_id,
                'nickname' => $request->nickname,
                'current_balance' => $request->initial_deposit,
                'available_balance' => $request->initial_deposit,
                'status' => 'active',
                'opened_date' => $request->opened_date,
                'last_transaction_date' => now(),
            ]);

            DB::commit();

            // Return success with account details
            return response()->json([
                'success' => true,
                'message' => 'Account created successfully!',
                'data' => [
                    'account' => [
                        'id' => $account->id,
                        'account_number' => $account->account_number,
                        'account_type' => $accountType->type_name,
                        'nickname' => $account->nickname,
                        'current_balance' => $account->current_balance,
                        'opened_date' => $account->opened_date,
                        'created_at' => $account->created_at->format('Y-m-d H:i:s'),
                    ],
                    'account_holder' => [
                        'id' => $accountHolder->id,
                        'name' => $accountHolder->full_name,
                        'id_number' => $accountHolder->id_number,
                    ]
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Get account creation statistics (optional, for dashboard)
     */
    public function getStats()
    {
        try {
            $today = date('Y-m-d');
            $weekStart = date('Y-m-d', strtotime('-7 days'));
            
            $stats = [
                'total_accounts' => Account::count(),
                'active_accounts' => Account::where('status', 'active')->count(),
                'today_accounts' => Account::whereDate('created_at', $today)->count(),
                'week_accounts' => Account::whereDate('created_at', '>=', $weekStart)->count(),
                'total_holders' => AccountHolder::count(),
                'active_holders' => AccountHolder::where('is_active', true)->count(),
            ];

            return response()->json([
                'success' => true,
                'data' => $stats
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch statistics'
            ], 500);
        }
    }
}