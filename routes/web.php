<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\WebappController;

// Main view - Library System
Route::get('/', [WebappController::class, 'index'])->name('webapp.index');

// Keep /webapp as an alias for backward compatibility
Route::get('/webapp', [WebappController::class, 'index'])->name('webapp.alias');
