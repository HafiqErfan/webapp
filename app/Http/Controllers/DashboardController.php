<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Member;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics.
     */
    public function stats(): JsonResponse
    {
        $totalBooks = Book::sum('copies');
        $totalMembers = Member::count();
        $activeLoans = Loan::whereNull('return_date')->count();
        $totalAvailable = Book::sum('available');
        $totalLoaned = $totalBooks - $totalAvailable;

        return response()->json([
            'total_books' => $totalBooks,
            'total_members' => $totalMembers,
            'active_loans' => $activeLoans,
            'total_available' => $totalAvailable,
            'total_loaned' => $totalLoaned,
        ]);
    }
}

