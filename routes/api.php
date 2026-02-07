<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AccountController;

Route::prefix('accounts')->group(function () {
    Route::get('/types', [AccountController::class, 'getAccountTypes']);
    Route::get('/search-holders', [AccountController::class, 'searchAccountHolders']);
    Route::get('/holder/{id}', [AccountController::class, 'getAccountHolder']);
    Route::post('/check-existing', [AccountController::class, 'checkExistingAccount']);
    Route::post('/create', [AccountController::class, 'store']);
    Route::get('/stats', [AccountController::class, 'getStats']);
});