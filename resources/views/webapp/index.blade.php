<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>Library Management System</title>
  <meta name="description" content="Library Management System - Manage books, members, and loans.">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <link rel="stylesheet" href="{{ asset('webapp/style.css') }}">
</head>
<body>
  <!-- NAV (hidden until login) -->
  <nav id="mainNav" class="navbar navbar-expand-lg navbar-dark bg-primary d-none">
    <div class="container-fluid">
      <a class="navbar-brand" href="#" onclick="showPage('dashboard')">Perpustakaan</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navMenu">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item"><a class="nav-link" href="#" onclick="showPage('dashboard')">Dashboard</a></li>
          <li class="nav-item"><a class="nav-link" href="#" onclick="showPage('books')">Books</a></li>
          <li class="nav-item"><a class="nav-link" href="#" onclick="showPage('members')">Members</a></li>
          <li class="nav-item"><a class="nav-link" href="#" onclick="showPage('loans')">Loans</a></li>
          <!-- <li class="nav-item"><a class="nav-link" href="#" onclick="showPage('documentation')">Docs</a></li> -->
        </ul>
        <div class="d-flex align-items-center">
          <span id="currentUser" class="text-light me-3"></span>
          <button class="btn btn-outline-light btn-sm" onclick="logout()">Logout</button>
        </div>
      </div>
    </div>
  </nav>

  <main class="container my-4">
    <!-- AUTH CARD -->
    <section id="authSection" class="card p-4 mx-auto" style="max-width:720px;">
      <h4 id="authTitle">Login to Library System</h4>
      <div id="authAlert" class="alert d-none" role="alert"></div>

      <!-- LOGIN FORM -->
      <form id="loginForm" onsubmit="return handleLogin(event)">
        <div class="mb-3">
          <label for="username" class="form-label">Username</label>
          <input id="username" class="form-control" required autocomplete="username">
        </div>
        <div class="mb-3">
          <label for="password" class="form-label">Password</label>
          <input id="password" type="password" class="form-control" required autocomplete="current-password">
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-primary" type="submit">Login</button>
          <button type="button" class="btn btn-outline-secondary" onclick="showRegister()">Register</button>
        </div>
        <p class="mt-3 mb-0"><small>Demo credentials: <strong>librarian / lib2025</strong></small></p>
      </form>

      <!-- REGISTER FORM -->
      <form id="registerForm" class="d-none mt-3" onsubmit="return handleRegister(event)">
        <h5>Register (simulated)</h5>
        <div class="mb-2"><input id="regUser" class="form-control" placeholder="Username" required></div>
        <div class="mb-2"><input id="regName" class="form-control" placeholder="Full name (optional)"></div>
        <div class="mb-2"><input id="regPass" type="password" class="form-control" placeholder="Password" required></div>
        <div class="d-flex gap-2">
          <button class="btn btn-success" type="submit">Create Account</button>
          <button type="button" class="btn btn-outline-secondary" onclick="showLogin()">Back to Login</button>
        </div>
      </form>
    </section>

    <!-- DASHBOARD -->
    <section id="dashboard" class="d-none">
      <div class="row g-3 mb-4">
        <!-- Stats Cards -->
        <div class="col-md-3">
          <div class="card text-white bg-primary">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-1">Total Books</h6>
                  <h3 class="mb-0" id="statBooks">-</h3>
                  <small class="text-white-50">Total copies</small>
                </div>
                <div class="fs-1 opacity-50">📚</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card text-white bg-success">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-1">Available</h6>
                  <h3 class="mb-0" id="statAvailable">-</h3>
                  <small class="text-white-50">Books available</small>
                </div>
                <div class="fs-1 opacity-50">✓</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card text-white bg-warning">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-1">On Loan</h6>
                  <h3 class="mb-0" id="statLoans">-</h3>
                  <small class="text-white-50">Active loans</small>
                </div>
                <div class="fs-1 opacity-50">📖</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card text-white bg-info">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-1">Members</h6>
                  <h3 class="mb-0" id="statMembers">-</h3>
                  <small class="text-white-50">Registered</small>
                </div>
                <div class="fs-1 opacity-50">👥</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <!-- Chart Section -->
        <div class="col-md-8">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Books Status Overview</h5>
            </div>
            <div class="card-body">
              <div style="height:300px;">
                <canvas id="booksChart" aria-label="Books status chart" role="img"></canvas>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="col-md-4">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Recent Loans</h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive" style="max-height:300px;">
                <table class="table table-sm table-hover mb-0">
                  <thead class="table-light sticky-top">
                    <tr>
                      <th>Book</th>
                      <th>Member</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody id="recentLoans">
                    <tr><td colspan="3" class="text-center text-muted">Loading...</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Additional Stats Row -->
      <div class="row g-3 mt-2">
        <div class="col-md-6">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Top Categories</h5>
            </div>
            <div class="card-body">
              <div id="topCategories" class="list-group list-group-flush">
                <div class="text-center text-muted">Loading...</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Quick Actions</h5>
            </div>
            <div class="card-body">
              <div class="d-grid gap-2">
                <button class="btn btn-primary" onclick="showPage('books'); openAddBook();">
                  <i class="bi bi-plus-circle"></i> Add New Book
                </button>
                <button class="btn btn-success" onclick="showPage('members'); openAddMember();">
                  <i class="bi bi-person-plus"></i> Add New Member
                </button>
                <button class="btn btn-warning" onclick="showPage('loans'); openAddLoan();">
                  <i class="bi bi-book"></i> Loan a Book
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- BOOKS PAGE -->
    <section id="books" class="d-none">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4>Books</h4>
          <button class="btn btn-sm btn-primary" onclick="openAddBook()">Add Book</button>
        </div>
        <p>List of books in the library.</p>
        <div class="table-responsive">
          <table class="table table-striped" id="booksTable">
            <thead><tr><th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>Copies</th><th>Available</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- MEMBERS PAGE -->
    <section id="members" class="d-none">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4>Members</h4>
          <button class="btn btn-sm btn-primary" onclick="openAddMember()">Add Member</button>
        </div>
        <p>Registered library members.</p>
        <div class="table-responsive">
          <table class="table table-hover" id="membersTable">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Member Since</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- LOANS PAGE -->
    <section id="loans" class="d-none">
      <div class="card p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4>Loans</h4>
          <button class="btn btn-sm btn-primary" onclick="openAddLoan()">Loan Book</button>
        </div>
        <p>Current loan transactions.</p>
        <div class="table-responsive">
          <table class="table" id="loansTable">
            <thead><tr><th>ID</th><th>Book</th><th>Member</th><th>Loan Date</th><th>Return Date</th><th>Actions</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- DOCUMENTATION -->
    <section id="documentation" class="d-none">
      <div class="card p-3">
        <h4>Project Documentation</h4>
        <p>This page summarises features and instructions for the assignment.</p>
        <h6>How to test login</h6>
        <ol>
          <li>Use demo credentials: <code>librarian / lib2025</code>.</li>
          <li>Or click <strong>Register</strong> and create a new account (stored in browser localStorage).</li>
        </ol>
        <h6>Features</h6>
        <ul>
          <li>Authentication (simulated)</li>
          <li>Responsive navigation</li>
          <li>Dashboard with Chart.js visualisation (Available vs Loaned books)</li>
          <li>Books, Members, Loans data views</li>
        </ul>
        <h6>Frameworks / Libraries</h6>
        <ul><li>Bootstrap 5 (CDN)</li><li>Chart.js (CDN)</li></ul>
      </div>
    </section>
  </main>

  <!-- Modal templates for adding book/member (simple) -->
  <div class="modal fade" id="addModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <form id="addForm">
          <div class="modal-header"><h5 id="addModalTitle" class="modal-title">Add</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
          <div class="modal-body" id="addModalBody"></div>
          <div class="modal-footer"><button type="submit" class="btn btn-primary">Save</button><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button></div>
        </form>
      </div>
    </div>
  </div>

  <!-- Modal for loaning a book -->
  <div class="modal fade" id="loanModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <form id="loanForm">
          <div class="modal-header">
            <h5 class="modal-title">Loan Book to Member</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label for="loanBook" class="form-label">Select Book</label>
              <select class="form-select" id="loanBook" required>
                <option value="">-- Select a book --</option>
              </select>
              <small class="form-text text-muted">Only books with available copies are shown.</small>
            </div>
            <div class="mb-3">
              <label for="loanMember" class="form-label">Select Member</label>
              <select class="form-select" id="loanMember" required>
                <option value="">-- Select a member --</option>
              </select>
            </div>
            <div class="mb-3">
              <label for="loanDate" class="form-label">Loan Date</label>
              <input type="date" class="form-control" id="loanDate" required>
            </div>
          </div>
          <div class="modal-footer">
            <button type="submit" class="btn btn-primary">Create Loan</button>
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <footer class="text-center py-3"><small>Library System Prototype • For IMS assignment</small></footer>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="{{ asset('webapp/script.js') }}"></script>
</body>
</html>

