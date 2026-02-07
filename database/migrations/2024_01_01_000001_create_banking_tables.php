<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Account Types Table
        Schema::create('account_types', function (Blueprint $table) {
            $table->id();
            $table->string('type_name', 50)->unique();
            $table->decimal('interest_rate', 5, 2)->default(0.00);
            $table->decimal('minimum_balance', 15, 2)->default(0.00);
            $table->decimal('withdrawal_limit', 15, 2)->default(0.00);
            $table->decimal('withdrawal_fee_percentage', 5, 2)->default(0.00);
            $table->decimal('high_value_threshold', 15, 2)->default(100000.00);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Account Holders Table
        Schema::create('account_holders', function (Blueprint $table) {
            $table->id();
            $table->string('full_name', 100);
            $table->string('id_number', 20)->unique();
            $table->string('email')->unique();
            $table->string('image_path', 255)->nullable();
            $table->string('signature_path', 255)->nullable();
            $table->string('id_image_path', 255)->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('phone_number', 20);
            $table->text('address')->nullable();
            $table->string('city', 50)->nullable();
            $table->string('country', 50)->nullable();
            $table->string('postal_code', 20)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('id_number');
            $table->index('full_name');
            $table->index(['phone_number', 'email']);
        });

        // Accounts Table
        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->string('account_number', 20)->unique();
            $table->foreignId('account_holder_id')->constrained('account_holders');
            $table->foreignId('account_type_id')->constrained('account_types');
            $table->string('nickname')->nullable();
            $table->decimal('current_balance', 15, 2)->default(0.00);
            $table->decimal('available_balance', 15, 2)->default(0.00);
            $table->enum('status', ['active', 'inactive', 'suspended', 'closed'])->default('active');
            $table->date('opened_date');
            $table->date('closed_date')->nullable();
            $table->timestamp('last_transaction_date')->nullable();
            $table->timestamps();

            $table->index('account_number');
            $table->index('account_holder_id');
            $table->index('status');
            $table->unique(['account_holder_id', 'account_type_id', 'nickname'], 'unique_account_holder_type');
        });

        // Tellers Table
        Schema::create('tellers', function (Blueprint $table) {
            $table->id();
            $table->string('employee_id', 20)->unique();
            $table->boolean('is_active')->default(true);
            $table->date('hire_date');
            $table->timestamps();

            $table->index('employee_id');
            $table->index('is_active');
        });

        // Teller Cash Drawers Table
        Schema::create('teller_cash_drawers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teller_id')->constrained('tellers');
            $table->date('date');
            $table->timestamp('opening_time')->useCurrent();
            $table->timestamp('closing_time')->nullable();
            $table->decimal('opening_total', 15, 2)->default(0.00);
            $table->decimal('closing_total', 15, 2)->default(0.00);
            $table->enum('status', ['open', 'closed', 'verified'])->default('open');
            $table->foreignId('verified_by')->nullable()->constrained('users');
            $table->timestamp('verified_at')->nullable();
            $table->decimal('discrepancy', 15, 2)->default(0.00);
            $table->text('discrepancy_notes')->nullable();
            $table->timestamps();

            $table->index(['teller_id', 'date']);
            $table->index('status');
        });

        // Teller Cash Denominations Table
        Schema::create('teller_cash_denominations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teller_cash_drawer_id')->constrained('teller_cash_drawers')->onDelete('cascade');
            $table->decimal('denomination_value', 10, 2);
            $table->integer('quantity')->default(0);
            $table->decimal('total_amount', 15, 2)->virtualAs('denomination_value * quantity');
            $table->enum('type', ['bill', 'coin'])->default('bill');
            $table->timestamps();

            $table->unique(['teller_cash_drawer_id', 'denomination_value'], 'unique_drawer_denomination');
            $table->index('denomination_value');
        });

        // Vault Table
        Schema::create('vault', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50)->default('Main Vault');
            $table->decimal('total_cash', 15, 2)->default(0.00);
            $table->decimal('minimum_threshold', 15, 2)->default(1000000.00);
            $table->decimal('maximum_capacity', 15, 2)->default(10000000.00);
            $table->date('last_audit_date')->nullable();
            $table->timestamp('last_updated')->useCurrent();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // Vault Cash Denominations Table
        Schema::create('vault_cash_denominations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vault_id')->constrained('vault')->onDelete('cascade');
            $table->decimal('denomination_value', 10, 2);
            $table->integer('quantity')->default(0);
            $table->decimal('total_amount', 15, 2)->virtualAs('denomination_value * quantity');
            $table->enum('type', ['bill', 'coin'])->default('bill');
            $table->timestamp('last_updated')->useCurrent();
            $table->timestamps();

            $table->unique(['vault_id', 'denomination_value'], 'unique_vault_denomination');
            $table->index('denomination_value');
        });

        // Transactions Table
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_reference', 50)->unique();
            $table->foreignId('from_account_id')->nullable()->constrained('accounts');
            $table->foreignId('to_account_id')->nullable()->constrained('accounts');
            $table->foreignId('teller_id')->nullable()->constrained('tellers');
            $table->decimal('amount', 15, 2);
            $table->decimal('service_fee', 15, 2)->default(0.00);
            $table->decimal('total_debit', 15, 2)->virtualAs('amount + service_fee');
            $table->enum('transaction_type', ['deposit', 'withdrawal', 'transfer', 'payment', 'fee']);
            $table->enum('status', ['pending', 'completed', 'failed', 'cancelled', 'awaiting_approval'])->default('pending');
            $table->text('description')->nullable();
            $table->decimal('balance_before', 15, 2)->nullable();
            $table->decimal('balance_after', 15, 2)->nullable();
            $table->boolean('requires_approval')->default(false);
            $table->foreignId('approved_by')->nullable()->constrained('users');
            $table->timestamp('approval_date')->nullable();
            $table->text('approval_notes')->nullable();
            $table->timestamp('transaction_date')->useCurrent();
            $table->timestamps();

            $table->index('transaction_reference');
            $table->index('from_account_id');
            $table->index('to_account_id');
            $table->index('teller_id');
            $table->index('transaction_date');
            $table->index('status');
            $table->index('transaction_type');
            $table->index('requires_approval');
            $table->index('approved_by');
        });

        // Cash Requests Table
        Schema::create('cash_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teller_id')->constrained('tellers');
            $table->enum('request_type', ['vault_to_teller', 'teller_to_vault']);
            $table->decimal('amount', 15, 2);
            $table->enum('status', ['pending', 'approved', 'rejected', 'completed'])->default('pending');
            $table->foreignId('approved_by')->nullable()->constrained('users');
            $table->timestamp('request_date')->useCurrent();
            $table->timestamp('approval_date')->nullable();
            $table->timestamp('completion_date')->nullable();
            $table->text('reason')->nullable();
            $table->text('notes')->nullable();
            $table->json('denominations');
            $table->json('fulfilled_denominations')->nullable();
            $table->timestamps();

            $table->index(['teller_id', 'status']);
            $table->index('request_type');
            $table->index('request_date');
            $table->index('approved_by');
        });

        // Transaction Approvals Table
        Schema::create('transaction_approvals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained('transactions')->onDelete('cascade');
            $table->foreignId('approver_id')->constrained('users');
            $table->enum('approval_type', ['withdrawal', 'other'])->default('withdrawal');
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();

            $table->unique(['transaction_id', 'approver_id']);
            $table->index('status');
            $table->index(['approver_id', 'status']);
            $table->index('approval_type');
        });

        // Log History Table
        Schema::create('log_history', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->string('action', 100);
            $table->text('description')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->string('affected_table', 50)->nullable();
            $table->unsignedBigInteger('affected_id')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->timestamp('timestamp')->useCurrent();

            $table->index('user_id');
            $table->index('action');
            $table->index('timestamp');
            $table->index(['affected_table', 'affected_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('log_history');
        Schema::dropIfExists('transaction_approvals');
        Schema::dropIfExists('cash_requests');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('vault_cash_denominations');
        Schema::dropIfExists('vault');
        Schema::dropIfExists('teller_cash_denominations');
        Schema::dropIfExists('teller_cash_drawers');
        Schema::dropIfExists('tellers');
        Schema::dropIfExists('accounts');
        Schema::dropIfExists('account_holders');
        Schema::dropIfExists('account_types');
    }
};