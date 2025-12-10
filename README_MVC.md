# Library System - MVC Laravel Structure

This document explains the MVC (Model-View-Controller) structure implemented for the Library System.

## Project Structure

```
app/
├── Http/
│   └── Controllers/
│       ├── BookController.php      # CRUD operations for books
│       ├── MemberController.php    # CRUD operations for members
│       ├── LoanController.php      # CRUD operations for loans
│       ├── DashboardController.php # Dashboard statistics
│       └── WebappController.php    # Main webapp view controller
├── Models/
│   ├── Book.php                    # Book model
│   ├── Member.php                  # Member model
│   └── Loan.php                    # Loan model

database/
├── migrations/
│   ├── 2024_01_01_000001_create_books_table.php
│   ├── 2024_01_01_000002_create_members_table.php
│   └── 2024_01_01_000003_create_loans_table.php
└── seeders/
    └── LibrarySeeder.php            # Sample data seeder

routes/
├── web.php                         # Web routes
└── api.php                         # API routes

resources/
└── views/
    └── webapp/
        └── index.blade.php         # Main view template

public/
└── webapp/
    ├── script.js                   # Frontend JavaScript (API calls)
    └── style.css                   # Custom styles
```

## Setup Instructions

### 1. Run Migrations

Create the database tables:

```bash
php artisan migrate
```

### 2. Seed Sample Data (Optional)

Populate the database with sample data:

```bash
php artisan db:seed --class=LibrarySeeder
```

### 3. Access the Application

- Main webapp: `http://localhost/webapp`
- API endpoints: `http://localhost/api/*`

## API Endpoints

### Books
- `GET /api/books` - List all books
- `POST /api/books` - Create a new book
- `GET /api/books/{id}` - Get a specific book
- `PUT /api/books/{id}` - Update a book
- `DELETE /api/books/{id}` - Delete a book

### Members
- `GET /api/members` - List all members
- `POST /api/members` - Create a new member
- `GET /api/members/{id}` - Get a specific member
- `PUT /api/members/{id}` - Update a member
- `DELETE /api/members/{id}` - Delete a member

### Loans
- `GET /api/loans` - List all loans
- `POST /api/loans` - Create a new loan
- `GET /api/loans/{id}` - Get a specific loan
- `PUT /api/loans/{id}/return` - Return a loan
- `DELETE /api/loans/{id}` - Delete a loan

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## MVC Components

### Models
- **Book**: Represents books in the library
- **Member**: Represents library members
- **Loan**: Represents book loans with relationships to books and members

### Controllers
- **BookController**: Handles all book-related operations
- **MemberController**: Handles all member-related operations
- **LoanController**: Handles all loan-related operations
- **DashboardController**: Provides dashboard statistics
- **WebappController**: Serves the main webapp view

### Views
- **index.blade.php**: Main SPA (Single Page Application) view with Bootstrap 5 UI

### Frontend
- **script.js**: JavaScript that makes API calls to Laravel backend
- **style.css**: Custom styling for the application

## Features

- ✅ Full CRUD operations for Books, Members, and Loans
- ✅ RESTful API endpoints
- ✅ Database relationships (Books ↔ Loans ↔ Members)
- ✅ Automatic book availability tracking
- ✅ Dashboard with statistics
- ✅ Chart.js visualization
- ✅ Responsive Bootstrap 5 UI
- ✅ CSRF protection for API calls

## Database Schema

### Books Table
- id (primary key)
- title
- author
- category
- copies (total copies)
- available (available copies)
- timestamps

### Members Table
- id (primary key)
- name
- email (unique)
- since (member since date)
- timestamps

### Loans Table
- id (primary key)
- book_id (foreign key to books)
- member_id (foreign key to members)
- loan_date
- return_date (nullable)
- timestamps

## Notes

- The frontend authentication is simulated (localStorage-based) for demo purposes
- All data operations go through Laravel API endpoints
- Book availability is automatically updated when loans are created/returned
- The application uses SQLite by default (can be changed in `.env`)

