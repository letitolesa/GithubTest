<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\User;
use App\Models\ApprovalRequest;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class CustomerController extends Controller
{
    // Register new customer
    public function register(Request $request)
    {
        // Validate request
        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:100',
            'middle_name' => 'nullable|string|max:100',
            'last_name' => 'required|string|max:100',
            'mother_name' => 'required|string|max:100',
            'gender' => 'required|in:male,female',
            'date_of_birth' => 'required|date|before:today',
            'phone' => 'required|string|max:20|unique:customers,phone',
            'email' => 'nullable|email|max:150|unique:customers,email',
            'id_type' => 'required|in:national_id,passport,driving_license',
            'id_number' => 'required|string|max:50|unique:customers,id_number',
            'address' => 'required|string',
            'occupation' => 'nullable|string|max:100',
            'emergency_contact_name' => 'nullable|string|max:200',
            'emergency_contact_phone' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            // Generate unique customer code
            $customerCode = $this->generateCustomerCode();
            
            // Create customer
            $customer = Customer::create([
                'customer_code' => $customerCode,
                'first_name' => $request->first_name,
                'middle_name' => $request->middle_name,
                'last_name' => $request->last_name,
                'mother_name' => $request->mother_name,
                'gender' => $request->gender,
                'date_of_birth' => $request->date_of_birth,
                'phone' => $request->phone,
                'email' => $request->email,
                'id_type' => $request->id_type,
                'id_number' => $request->id_number,
                'address' => $request->address,
                'occupation' => $request->occupation,
                'emergency_contact_name' => $request->emergency_contact_name,
                'emergency_contact_phone' => $request->emergency_contact_phone,
                'created_by' => auth()->id(),
                'status' => 'pending', // Requires approval
            ]);

            // Create approval request
            $approvalRequest = ApprovalRequest::createForCustomerRegistration(
                $customer, 
                auth()->user()
            );

            // Log the action
            AuditLog::logCustomerCreation($customer, auth()->user());

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Customer registered successfully. Awaiting approval.',
                'data' => [
                    'customer' => $customer,
                    'approval_request_id' => $approvalRequest->id
                ]
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to register customer',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Get all customers (with filtering)
    public function index(Request $request)
    {
        $query = Customer::with(['creator', 'approver'])
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('customer_code', 'like', "%{$search}%")
                  ->orWhere('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('id_number', 'like', "%{$search}%");
            });
        }

        $perPage = $request->per_page ?? 20;
        $customers = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $customers
        ]);
    }

    // Get single customer
    public function show($id)
    {
        $customer = Customer::with(['creator', 'approver', 'accounts.accountType'])
            ->find($id);

        if (!$customer) {
            return response()->json([
                'success' => false,
                'message' => 'Customer not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $customer
        ]);
    }

    // Update customer
    public function update(Request $request, $id)
    {
        $customer = Customer::find($id);

        if (!$customer) {
            return response()->json([
                'success' => false,
                'message' => 'Customer not found'
            ], 404);
        }

        // Only allow updates for pending customers
        if ($customer->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Only pending customers can be updated'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'first_name' => 'sometimes|required|string|max:100',
            'middle_name' => 'nullable|string|max:100',
            'last_name' => 'sometimes|required|string|max:100',
            'mother_name' => 'sometimes|required|string|max:100',
            'address' => 'sometimes|required|string',
            'occupation' => 'nullable|string|max:100',
            'emergency_contact_name' => 'nullable|string|max:200',
            'emergency_contact_phone' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $customer->update($request->only([
            'first_name', 'middle_name', 'last_name', 'mother_name',
            'address', 'occupation', 'emergency_contact_name', 'emergency_contact_phone'
        ]));

        // Log the update
        AuditLog::log(
            'customer.updated',
            'Customer',
            $customer->id,
            null,
            $customer->getChanges(),
            auth()->user()
        );

        return response()->json([
            'success' => true,
            'message' => 'Customer updated successfully',
            'data' => $customer
        ]);
    }

    // Approve customer (for managers/supervisors)
    public function approve($id)
    {
        $customer = Customer::find($id);

        if (!$customer) {
            return response()->json([
                'success' => false,
                'message' => 'Customer not found'
            ], 404);
        }

        if ($customer->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Customer is not pending approval'
            ], 400);
        }

        DB::beginTransaction();
        try {
            $customer->approve(auth()->user());

            // Update approval request
            $approvalRequest = ApprovalRequest::where('request_type', 'customer_registration')
                ->where('request_data->customer_id', $customer->id)
                ->where('status', 'pending')
                ->first();

            if ($approvalRequest) {
                $approvalRequest->approve(auth()->user(), 'Customer approved');
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Customer approved successfully',
                'data' => $customer
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to approve customer',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Reject customer
    public function reject($id, Request $request)
    {
        $request->validate([
            'reason' => 'required|string'
        ]);

        $customer = Customer::find($id);

        if (!$customer) {
            return response()->json([
                'success' => false,
                'message' => 'Customer not found'
            ], 404);
        }

        if ($customer->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Customer is not pending approval'
            ], 400);
        }

        DB::beginTransaction();
        try {
            $customer->reject(auth()->user());

            // Update approval request
            $approvalRequest = ApprovalRequest::where('request_type', 'customer_registration')
                ->where('request_data->customer_id', $customer->id)
                ->where('status', 'pending')
                ->first();

            if ($approvalRequest) {
                $approvalRequest->reject(auth()->user(), $request->reason);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Customer rejected successfully',
                'data' => $customer
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to reject customer',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Generate unique customer code
    private function generateCustomerCode(): string
    {
        $prefix = 'CUST';
        $year = date('Y');
        $month = date('m');
        
        $lastCustomer = Customer::where('customer_code', 'like', "{$prefix}{$year}{$month}%")
            ->orderBy('customer_code', 'desc')
            ->first();

        if ($lastCustomer) {
            $lastNumber = intval(substr($lastCustomer->customer_code, -4));
            $newNumber = str_pad($lastNumber + 1, 4, '0', STR_PAD_LEFT);
        } else {
            $newNumber = '0001';
        }

        return "{$prefix}{$year}{$month}{$newNumber}";
    }
}