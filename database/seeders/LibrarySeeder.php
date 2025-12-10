<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Book;
use App\Models\Member;
use App\Models\Loan;

class LibrarySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create Books
        $books = [
            [
                'title' => 'Pengurusan Maklumat',
                'author' => 'A. Rahman',
                'category' => 'Education',
                'copies' => 5,
                'available' => 4,
            ],
            [
                'title' => 'JavaScript for Beginners',
                'author' => 'I. Ahmad',
                'category' => 'Programming',
                'copies' => 3,
                'available' => 1,
            ],
            [
                'title' => 'Sejarah Malaysia',
                'author' => 'S. Lim',
                'category' => 'History',
                'copies' => 2,
                'available' => 2,
            ],
            [
                'title' => 'Design Basics',
                'author' => 'M. Noor',
                'category' => 'Art',
                'copies' => 4,
                'available' => 0,
            ],
        ];

        foreach ($books as $bookData) {
            Book::create($bookData);
        }

        // Create Members
        $members = [
            [
                'name' => 'Aisyah',
                'email' => 'aisyah@example.com',
                'since' => '2024-02-01',
            ],
            [
                'name' => 'Faiz',
                'email' => 'faiz@example.com',
                'since' => '2024-06-12',
            ],
        ];

        $createdMembers = [];
        foreach ($members as $memberData) {
            $createdMembers[] = Member::create($memberData);
        }

        // Create Loans
        $books = Book::all();
        $loans = [
            [
                'book_id' => $books->where('title', 'JavaScript for Beginners')->first()->id,
                'member_id' => $createdMembers[0]->id,
                'loan_date' => '2025-11-01',
                'return_date' => '2025-11-15',
            ],
            [
                'book_id' => $books->where('title', 'Design Basics')->first()->id,
                'member_id' => $createdMembers[1]->id,
                'loan_date' => '2025-11-10',
                'return_date' => null,
            ],
        ];

        foreach ($loans as $loanData) {
            Loan::create($loanData);
        }
    }
}

