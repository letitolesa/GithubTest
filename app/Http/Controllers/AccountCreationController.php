<?php

namespace App\Http\Controllers;

use App\Models\Account;
use App\Models\AccountHolder;
use App\Models\AccountType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AccountCreationController extends Controller
{
    public function index()
    {
        return Inertia::render('create-accounts/index', [
            'accountTypes' => AccountType::where('is_active', true)->get()
        ]);
    }

    public function store(Request $request)
    {
        // 1. Validate all incoming fields
        $validated = $request->validate([
            'full_name'       => 'required|string|max:255',
            'id_number'       => 'required|string|unique:account_holders,id_number',
            'email'           => 'required|email|unique:account_holders,email',
            'phone_number'    => 'required|string',
            'date_of_birth'   => 'required|date',
            'address'         => 'nullable|string',
            'city'            => 'nullable|string',
            'country'         => 'nullable|string',
            'postal_code'     => 'nullable|string',
            'image_path'      => 'nullable|image|max:2048',
            'signature_path'  => 'nullable|image|max:2048',
            'id_image_path'   => 'nullable|image|max:2048',
            'account_type_id' => 'required|exists:account_types,id',
            'initial_deposit' => 'required|numeric|min:0',
        ]);

        try {
            DB::transaction(function () use ($request, $validated) {
                // 2. Handle File Uploads and get their paths
                $filePaths = [];
                if ($request->hasFile('image_path')) {
                    $filePaths['image_path'] = $request->file('image_path')->store('holders/photos', 'public');
                }
                if ($request->hasFile('signature_path')) {
                    $filePaths['signature_path'] = $request->file('signature_path')->store('holders/signatures', 'public');
                }
                if ($request->hasFile('id_image_path')) {
                    $filePaths['id_image_path'] = $request->file('id_image_path')->store('holders/ids', 'public');
                }

                // 3. Merge validated text data with file paths
                $holderData = array_merge($validated, $filePaths, ['is_active' => true]);

                // 4. Create Account Holder
                $holder = AccountHolder::create($holderData);

                // 5. Create Bank Account
                Account::create([
                    'account_holder_id' => $holder->id,
                    'account_type_id'   => $validated['account_type_id'],
                    'account_number'    => 'BNK-' . strtoupper(Str::random(10)),
                    'current_balance'   => $validated['initial_deposit'],
                    'available_balance' => $validated['initial_deposit'],
                    'opened_date'       => now(),
                    'status'            => 'pending',
                ]);
            });

            return redirect()->route('create-accounts.index')->with('success', 'Customer account created successfully!');

        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Database Error: ' . $e->getMessage()]);
        }
    }
}