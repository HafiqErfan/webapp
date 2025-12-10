<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Member;
use App\Models\Loan;

class WebappController extends Controller
{
    /**
     * Display the library system webapp.
     *
     * @return \Illuminate\View\View
     */
    public function index()
    {
        // Pass initial data to the view (optional - can be loaded via API)
        $books = Book::all();
        $members = Member::all();
        $loans = Loan::with(['book', 'member'])->get();

        return view('webapp.index', [
            'books' => $books,
            'members' => $members,
            'loans' => $loans,
        ]);
    }
}

