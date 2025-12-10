# Setup Instructions - Library System MVC

## Quick Start

### 1. Install Dependencies (if not already done)
```bash
composer install
npm install
```

### 2. Configure Environment
Make sure your `.env` file is configured. The default uses SQLite.

### 3. Run Migrations
```bash
php artisan migrate
```

This will create the following tables:
- `books`
- `members`
- `loans`

### 4. Seed Sample Data (Optional)
```bash
php artisan db:seed --class=LibrarySeeder
```

This will populate the database with sample books, members, and loans.

### 5. Start the Development Server
```bash
php artisan serve
```

### 6. Access the Application
- Webapp: http://localhost:8000/webapp
- API: http://localhost:8000/api/*

## MVC Structure Overview

### Models (app/Models/)
- **Book.php** - Book model with relationships
- **Member.php** - Member model with relationships  
- **Loan.php** - Loan model with book and member relationships

### Controllers (app/Http/Controllers/)
- **BookController.php** - Full CRUD for books
- **MemberController.php** - Full CRUD for members
- **LoanController.php** - Full CRUD for loans + return functionality
- **DashboardController.php** - Dashboard statistics
- **WebappController.php** - Main view controller

### Migrations (database/migrations/)
- **2024_01_01_000001_create_books_table.php**
- **2024_01_01_000002_create_members_table.php**
- **2024_01_01_000003_create_loans_table.php**

### Routes
- **routes/web.php** - Web routes (main webapp view)
- **routes/api.php** - API routes (RESTful endpoints)

### Views
- **resources/views/webapp/index.blade.php** - Main SPA view

### Frontend Assets
- **public/webapp/script.js** - JavaScript with API integration
- **public/webapp/style.css** - Custom styles

## API Endpoints Reference

### Books
```
GET    /api/books           - List all books
POST   /api/books           - Create book
GET    /api/books/{id}      - Get book
PUT    /api/books/{id}       - Update book
DELETE /api/books/{id}      - Delete book
```

### Members
```
GET    /api/members          - List all members
POST   /api/members          - Create member
GET    /api/members/{id}     - Get member
PUT    /api/members/{id}     - Update member
DELETE /api/members/{id}     - Delete member
```

### Loans
```
GET    /api/loans            - List all loans
POST   /api/loans            - Create loan
GET    /api/loans/{id}       - Get loan
PUT    /api/loans/{id}/return - Return loan
DELETE /api/loans/{id}       - Delete loan
```

### Dashboard
```
GET    /api/dashboard/stats  - Get statistics
```

## Testing the Application

1. Visit http://localhost:8000/webapp
2. Login with demo credentials: `librarian / lib2025`
3. Navigate through Dashboard, Books, Members, and Loans sections
4. Add new books and members using the "Add" buttons
5. View statistics on the Dashboard

## Features Implemented

✅ Full MVC architecture
✅ RESTful API endpoints
✅ Database relationships
✅ Automatic book availability tracking
✅ Dashboard with Chart.js visualization
✅ Responsive Bootstrap 5 UI
✅ CSRF protection
✅ Form validation
✅ Error handling

## Notes

- Frontend authentication is simulated (localStorage) for demo purposes
- All data persists in the database
- Book availability updates automatically when loans are created/returned
- The application uses Laravel's default SQLite database (can be changed to MySQL/PostgreSQL in `.env`)

