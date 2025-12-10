<?php

namespace App\Http\Controllers;

use App\Models\Loan;
use App\Models\Book;
use App\Models\Member;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class LoanController extends Controller
{
    /**
     * Display a listing of loans.
     */
    public function index(): JsonResponse
    {
        $loans = Loan::with(['book', 'member'])->get();
        return response()->json($loans);
    }

    /**
     * Store a newly created loan.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'book_id' => 'required|exists:books,id',
            'member_id' => 'required|exists:members,id',
            'loan_date' => 'required|date',
        ]);

        $book = Book::findOrFail($validated['book_id']);
        
        if ($book->available <= 0) {
            return response()->json(['error' => 'No copies available'], 400);
        }

        $loan = Loan::create([
            'book_id' => $validated['book_id'],
            'member_id' => $validated['member_id'],
            'loan_date' => $validated['loan_date'],
            'return_date' => null,
        ]);

        // Update book availability
        $book->decrement('available');

        $loan->load(['book', 'member']);

        return response()->json($loan, 201);
    }

    /**
     * Return a loan (mark as returned).
     */
    public function returnLoan(Loan $loan): JsonResponse
    {
        if ($loan->return_date !== null) {
            return response()->json(['error' => 'Loan already returned'], 400);
        }

        $loan->update(['return_date' => now()->toDateString()]);

        // Update book availability
        $loan->book->increment('available');

        $loan->load(['book', 'member']);

        return response()->json($loan);
    }

    /**
     * Display the specified loan.
     */
    public function show(Loan $loan): JsonResponse
    {
        $loan->load(['book', 'member']);
        return response()->json($loan);
    }

    /**
     * Remove the specified loan.
     */
    public function destroy(Loan $loan): JsonResponse
    {
        // If loan is active, restore book availability
        if ($loan->return_date === null) {
            $loan->book->increment('available');
        }

        $loan->delete();
        return response()->json(['message' => 'Loan deleted successfully']);
    }
}

