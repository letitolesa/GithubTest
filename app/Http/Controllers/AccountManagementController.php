<?php

namespace App\Http\Controllers;

use App\Models\Account;
use App\Models\AccountHolder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class AccountManagementController extends Controller
{
    public function index(Request $request)
    {
        // Fetch ONLY pending accounts with correct relationships
        $pendingAccounts = Account::with(['accountHolder', 'accountType'])
            ->where('status', 'pending')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($account) {
                return [
                    'id' => $account->id,
                    'account_number' => $account->account_number,
                    'account_type' => $account->accountType ? $account->accountType->type_name : 'N/A',
                    'holder_id' => $account->account_holder_id,
                    'holder_name' => $account->accountHolder ? $account->accountHolder->full_name : 'N/A',
                    'holder_email' => $account->accountHolder ? $account->accountHolder->email : 'N/A',
                    'holder_phone' => $account->accountHolder ? $account->accountHolder->phone_number : 'N/A',
                    'holder_id_number' => $account->accountHolder ? $account->accountHolder->id_number : 'N/A',
                    'holder_dob' => $account->accountHolder && $account->accountHolder->date_of_birth 
                        ? $account->accountHolder->date_of_birth->format('Y-m-d') 
                        : 'N/A',
                    'holder_address' => $account->accountHolder ? $account->accountHolder->address : 'N/A',
                    'holder_city' => $account->accountHolder ? $account->accountHolder->city : 'N/A',
                    'holder_country' => $account->accountHolder ? $account->accountHolder->country : 'N/A',
                    'holder_postal_code' => $account->accountHolder ? $account->accountHolder->postal_code : 'N/A',
                    'current_balance' => number_format($account->current_balance, 2),
                    'available_balance' => number_format($account->available_balance, 2),
                    'opened_date' => $account->opened_date ? $account->opened_date->format('Y-m-d') : 'N/A',
                    'created_at' => $account->created_at->format('Y-m-d H:i'),
                    // File paths for verification - using correct relationship access
                    'holder_image' => $account->accountHolder ? $account->accountHolder->image_path : null,
                    'holder_signature' => $account->accountHolder ? $account->accountHolder->signature_path : null,
                    'holder_id_image' => $account->accountHolder ? $account->accountHolder->id_image_path : null,
                    // Account status
                    'status' => $account->status,
                ];
            });

        return Inertia::render('manage-accounts/index', [
            'pendingAccounts' => $pendingAccounts,
            'totalPending' => count($pendingAccounts),
            'success' => $request->session()->get('success'),
            'error' => $request->session()->get('error'),
        ]);
    }

    /**
     * Approve a pending account - set to active
     */
    public function approve(Request $request, Account $account)
    {
        // Check if account is pending
        if ($account->status !== 'pending') {
            return back()->with('error', 'Account is not pending approval.');
        }

        // Update status to active (matching your schema)
        $account->update([
            'status' => 'active'
        ]);

        return back()->with('success', "Account {$account->account_number} approved successfully!");
    }

    /**
     * Reject a pending account - set to inactive
     */
    public function reject(Request $request, Account $account)
    {
        // Check if account is pending
        if ($account->status !== 'pending') {
            return back()->with('error', 'Account is not pending approval.');
        }

        // Update status to inactive
        $account->update([
            'status' => 'inactive'
        ]);

        return back()->with('success', "Account {$account->account_number} rejected successfully!");
    }
}