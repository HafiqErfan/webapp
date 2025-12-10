<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\BookController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\LoanController;
use App\Http\Controllers\DashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Dashboard stats
Route::get('/dashboard/stats', [DashboardController::class, 'stats']);

// Books API
Route::apiResource('books', BookController::class);

// Members API
Route::apiResource('members', MemberController::class);

// Loans API
Route::apiResource('loans', LoanController::class);
Route::put('/loans/{loan}/return', [LoanController::class, 'returnLoan']);

