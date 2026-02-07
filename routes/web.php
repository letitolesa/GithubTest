<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\UserController;
use App\Http\Controllers\AccountCreationController;
use App\Http\Controllers\AccountManagementController;

// Auth / Welcome
Route::get('/', function () {
    return Inertia::render('auth/login', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// Protected Routes
Route::middleware(['auth', 'verified'])->group(function () {
    
    Route::get('dashboard', fn() => Inertia::render('dashboard'))->name('dashboard');

    // Users Management
    Route::middleware('can:view users')->group(function () {
        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
    });

Route::middleware(['auth', 'verified'])->group(function () {
    // Account Management Routes
    Route::get('/manage-accounts', [AccountManagementController::class, 'index'])->name('manage-accounts.index');
    Route::post('/manage-accounts/{account}/update', [AccountManagementController::class, 'update'])->name('manage-accounts.update');
    Route::post('/manage-accounts/{account}/approve', [AccountManagementController::class, 'approve'])->name('manage-accounts.approve');
});
    // Other Sections
    Route::get('/create-accounts', [AccountCreationController::class, 'index'])->name('create-accounts.index')->middleware('can:create-accounts');
    Route::post('/create-accounts', [AccountCreationController::class, 'store'])->name('create-accounts.store')->middleware('can:create-accounts');
    Route::get('/requests', fn() => Inertia::render('requests/index'))->name('requests.index')->middleware('can:view users');
    Route::get('/reports', fn() => Inertia::render('reports/index'))->name('reports.index')->middleware('can:view reports');
    Route::get('/new-customer', fn() => Inertia::render('new-customer/index'))->name('new-customer.index')->middleware('can:create-accounts');
});

require __DIR__ . '/settings.php';