/* Library System Prototype - script.js - MVC Laravel Version */

/* --- API Configuration --- */
const API_BASE = '/api';
const CSRF_TOKEN = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

/* --- Helper function for API calls --- */
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': CSRF_TOKEN || '',
        },
    };

    if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || result.error || 'API request failed');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

/* --- Demo credential (for frontend auth simulation) --- */
const DEMO = { username: "librarian", password: "lib2025", name: "Head Librarian" };

/* --- Data storage (will be loaded from API) --- */
let BOOKS = [];
let MEMBERS = [];
let LOANS = [];

/* --- Helper functions for session (frontend auth simulation) --- */
function setLoggedIn(user){ localStorage.setItem('loggedInUser', JSON.stringify(user)); updateUIForAuth(); }
function getLoggedIn(){ return JSON.parse(localStorage.getItem('loggedInUser') || 'null'); }
function logout(){ localStorage.removeItem('loggedInUser'); location.hash=''; initApp(); showAuth(); }

/* --- SPA navigation --- */
function hideAll(){ document.querySelectorAll('main section').forEach(s=>s.classList.add('d-none')); }
async function showPage(page){ 
    if(!getLoggedIn()){ showAuth(); return; } 
    hideAll(); 
    document.getElementById(page).classList.remove('d-none'); 
    if(page==='dashboard') await renderDashboard(); 
    else if(page==='books') { await loadAllData(); renderBooks(); }
    else if(page==='members') { await loadAllData(); renderMembers(); }
    else if(page==='loans') { await loadAllData(); renderLoans(); }
    else if(page==='documentation') renderDocumentation(); 
    window.scrollTo(0,0); 
}

function showAuth(){ hideAll(); document.getElementById('authSection').classList.remove('d-none'); document.getElementById('mainNav').classList.add('d-none'); document.getElementById('currentUser').textContent=''; }
function showAppNav(){ document.getElementById('mainNav').classList.remove('d-none'); document.getElementById('authSection').classList.add('d-none'); }

/* --- Auth handlers (simulated frontend auth) --- */
function handleLogin(e){
  e.preventDefault();
  const u = document.getElementById('username').value.trim();
  const p = document.getElementById('password').value;
  const alertEl = document.getElementById('authAlert');
  const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]');
  const matchedLocal = localUsers.find(x=>x.username===u && x.password===p);
  if((u===DEMO.username && p===DEMO.password) || matchedLocal){
    const userObj = matchedLocal ? {username:matchedLocal.username, name: matchedLocal.name || matchedLocal.username} : {username:DEMO.username, name:DEMO.name};
    setLoggedIn(userObj);
    alertEl.classList.add('d-none');
    document.getElementById('loginForm').reset();
    showAppNav();
    loadAllData();
    showPage('dashboard');
  } else {
    alertEl.className = 'alert alert-danger';
    alertEl.textContent = 'Invalid username or password. Please try again.';
    alertEl.classList.remove('d-none');
  }
  return false;
}

function handleRegister(e){
  e.preventDefault();
  const username = document.getElementById('regUser').value.trim();
  const name = document.getElementById('regName').value.trim();
  const password = document.getElementById('regPass').value;
  const users = JSON.parse(localStorage.getItem('localUsers') || '[]');
  if(users.find(u=>u.username===username)){
    alert('Username already exists (stored in browser). Choose another.');
    return false;
  }
  users.push({username, password, name});
  localStorage.setItem('localUsers', JSON.stringify(users));
  alert('Registration successful (stored locally). You can now login.');
  document.getElementById('registerForm').reset();
  showLogin();
  return false;
}

function showRegister(){ document.getElementById('loginForm').classList.add('d-none'); document.getElementById('registerForm').classList.remove('d-none'); document.getElementById('authTitle').textContent='Create account'; }
function showLogin(){ document.getElementById('registerForm').classList.add('d-none'); document.getElementById('loginForm').classList.remove('d-none'); document.getElementById('authTitle').textContent='Login to Library System'; }

/* --- Load data from API --- */
async function loadAllData() {
    try {
        [BOOKS, MEMBERS, LOANS] = await Promise.all([
            apiCall('/books'),
            apiCall('/members'),
            apiCall('/loans')
        ]);
    } catch (error) {
        console.error('Error loading data:', error);
        showAlert('Error loading data. Please refresh the page.', 'danger');
    }
}

/* --- Render pages --- */
function renderBooks(){
  const tbody = document.querySelector('#booksTable tbody');
  tbody.innerHTML='';
  BOOKS.forEach(b=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${b.id}</td><td>${b.title}</td><td>${b.author}</td><td>${b.category}</td><td>${b.copies}</td><td>${b.available}</td>`;
    tbody.appendChild(tr);
  });
  const totalCopies = BOOKS.reduce((a,c)=>a+c.copies,0);
  if(document.getElementById('statBooks')) {
    document.getElementById('statBooks').textContent = totalCopies;
  }
}

function renderMembers(){
  const tbody = document.querySelector('#membersTable tbody');
  tbody.innerHTML='';
  MEMBERS.forEach(m=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${m.id}</td><td>${m.name}</td><td>${m.email}</td><td>${m.since}</td>`;
    tbody.appendChild(tr);
  });
  if(document.getElementById('statMembers')) {
    document.getElementById('statMembers').textContent = MEMBERS.length;
  }
}

/* --- Helper function to format date (date only) --- */
function formatDateOnly(dateString) {
  if (!dateString) return '—';
  // Extract date part only (YYYY-MM-DD)
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    // If it's already in YYYY-MM-DD format, return as is
    return dateString.split(' ')[0].split('T')[0];
  }
  return date.toISOString().split('T')[0];
}

function renderLoans(){
  const tbody = document.querySelector('#loansTable tbody');
  tbody.innerHTML='';
  LOANS.forEach(l=>{
    const book = l.book || {title:'Unknown'};
    const member = l.member || {name:'Unknown'};
    const tr = document.createElement('tr');
    const returnButton = l.return_date ? 
      '<span class="badge bg-success">Returned</span>' : 
      `<button class="btn btn-sm btn-warning" onclick="returnLoan(${l.id})">Return</button>`;
    const loanDate = formatDateOnly(l.loan_date);
    const returnDate = l.return_date ? formatDateOnly(l.return_date) : '—';
    tr.innerHTML = `<td>${l.id}</td><td>${book.title}</td><td>${member.name}</td><td>${loanDate}</td><td>${returnDate}</td><td>${returnButton}</td>`;
    tbody.appendChild(tr);
  });
  const activeLoans = LOANS.filter(l=>!l.return_date).length;
  if(document.getElementById('statLoans')) {
    document.getElementById('statLoans').textContent = activeLoans;
  }
}

function renderDocumentation(){
  // Documentation page doesn't need dynamic rendering
}

let booksChart;
async function renderDashboard(){
  try {
    // Load fresh data
    await loadAllData();
    
    // Render tables
    renderBooks(); 
    renderMembers(); 
    renderLoans();
    
    // Get stats from API
    const stats = await apiCall('/dashboard/stats');
    
    // Update stats display
    if(document.getElementById('statBooks')) {
      document.getElementById('statBooks').textContent = stats.total_books || 0;
    }
    if(document.getElementById('statAvailable')) {
      document.getElementById('statAvailable').textContent = stats.total_available || 0;
    }
    if(document.getElementById('statMembers')) {
      document.getElementById('statMembers').textContent = stats.total_members || 0;
    }
    if(document.getElementById('statLoans')) {
      document.getElementById('statLoans').textContent = stats.active_loans || 0;
    }

    // Render chart
    const ctx = document.getElementById('booksChart').getContext('2d');
    if(booksChart) booksChart.destroy();
    booksChart = new Chart(ctx, {
      type: 'doughnut',
      data: { 
        labels: ['Available','On Loan'], 
        datasets:[{ 
          data:[stats.total_available || 0, stats.total_loaned || 0],
          backgroundColor: ['#28a745', '#ffc107'],
          borderWidth: 2,
          borderColor: '#fff'
        }] 
      },
      options: { 
        plugins:{
          legend:{position:'bottom'},
          tooltip: {
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const value = context.parsed || 0;
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        }, 
        maintainAspectRatio:false,
        responsive: true
      }
    });

    // Render recent loans
    renderRecentLoans();

    // Render top categories
    renderTopCategories();
  } catch (error) {
    console.error('Error rendering dashboard:', error);
    showAlert('Error loading dashboard data.', 'danger');
  }
}

function renderRecentLoans(){
  const tbody = document.querySelector('#recentLoans');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  // Get recent 5 loans (most recent first)
  const recentLoans = [...LOANS]
    .sort((a, b) => new Date(b.loan_date) - new Date(a.loan_date))
    .slice(0, 5);
  
  if (recentLoans.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">No loans yet</td></tr>';
    return;
  }
  
  recentLoans.forEach(loan => {
    const book = loan.book || {title:'Unknown'};
    const member = loan.member || {name:'Unknown'};
    const status = loan.return_date ? 
      '<span class="badge bg-success">Returned</span>' : 
      '<span class="badge bg-warning">Active</span>';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><small>${book.title}</small></td>
      <td><small>${member.name}</small></td>
      <td>${status}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderTopCategories(){
  const container = document.getElementById('topCategories');
  if (!container) return;
  
  // Count books by category
  const categoryCount = {};
  BOOKS.forEach(book => {
    categoryCount[book.category] = (categoryCount[book.category] || 0) + book.copies;
  });
  
  // Sort by count and get top 5
  const topCategories = Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  if (topCategories.length === 0) {
    container.innerHTML = '<div class="text-center text-muted">No categories</div>';
    return;
  }
  
  container.innerHTML = '';
  topCategories.forEach(([category, count]) => {
    const item = document.createElement('div');
    item.className = 'list-group-item d-flex justify-content-between align-items-center';
    item.innerHTML = `
      <span>${category}</span>
      <span class="badge bg-primary rounded-pill">${count}</span>
    `;
    container.appendChild(item);
  });
}

/* --- Simple add modal (books/members) --- */
let addMode = null;
let isSubmitting = false;
const addModal = new bootstrap.Modal(document.getElementById('addModal'));
const loanModal = new bootstrap.Modal(document.getElementById('loanModal'));

function openAddBook(){
  addMode = 'book';
  document.getElementById('addModalTitle').textContent = 'Add New Book';
  document.getElementById('addModalBody').innerHTML = `
    <div class="mb-2"><input class="form-control" id="inputTitle" placeholder="Title" required></div>
    <div class="mb-2"><input class="form-control" id="inputAuthor" placeholder="Author" required></div>
    <div class="mb-2"><input class="form-control" id="inputCategory" placeholder="Category" required></div>
    <div class="mb-2"><input type="number" min="1" class="form-control" id="inputCopies" placeholder="Copies" value="1" required></div>
  `;
  addModal.show();
}

function openAddMember(){
  addMode = 'member';
  document.getElementById('addModalTitle').textContent = 'Add New Member';
  document.getElementById('addModalBody').innerHTML = `
    <div class="mb-2"><input class="form-control" id="inputName" placeholder="Full name" required></div>
    <div class="mb-2"><input type="email" class="form-control" id="inputEmail" placeholder="Email" required></div>
  `;
  addModal.show();
}

async function handleAdd(e){
  e.preventDefault();
  e.stopPropagation();
  
  // Prevent double submission
  if (isSubmitting) {
    return false;
  }
  
  isSubmitting = true;
  
  try {
    if(addMode==='book'){
      const title = document.getElementById('inputTitle').value.trim();
      const author = document.getElementById('inputAuthor').value.trim();
      const category = document.getElementById('inputCategory').value.trim();
      const copies = parseInt(document.getElementById('inputCopies').value) || 1;
      
      await apiCall('/books', 'POST', {
        title,
        author,
        category,
        copies
      });
      
      // Reload data from API instead of manually adding
      await loadAllData();
      addModal.hide();
      renderBooks();
      showAlert('Book added successfully!', 'success');
    } else if(addMode==='member'){
      const name = document.getElementById('inputName').value.trim();
      const email = document.getElementById('inputEmail').value.trim();
      
      await apiCall('/members', 'POST', {
        name,
        email
      });
      
      // Reload data from API instead of manually adding
      await loadAllData();
      addModal.hide();
      renderMembers();
      showAlert('Member added successfully!', 'success');
    }
  } catch (error) {
    console.error('Error adding item:', error);
    showAlert(error.message || 'Error adding item. Please try again.', 'danger');
  } finally {
    isSubmitting = false;
  }
  return false;
}

/* --- UI after login --- */
function updateUIForAuth(){
  const user = getLoggedIn();
  if(user){
    document.getElementById('currentUser').textContent = user.name || user.username;
    document.getElementById('mainNav').classList.remove('d-none');
    document.getElementById('authSection').classList.add('d-none');
  } else {
    document.getElementById('mainNav').classList.add('d-none');
    document.getElementById('authSection').classList.remove('d-none');
  }
}

/* --- Alert helper --- */
function showAlert(message, type = 'info') {
  const alertEl = document.getElementById('authAlert');
  if (alertEl) {
    alertEl.className = `alert alert-${type}`;
    alertEl.textContent = message;
    alertEl.classList.remove('d-none');
    setTimeout(() => {
      alertEl.classList.add('d-none');
    }, 5000);
  } else {
    alert(message);
  }
}

/* --- Initialization --- */
async function initApp(){
  updateUIForAuth();
  const logged = getLoggedIn();
  if(logged){
    showAppNav();
    await loadAllData();
    const hash = location.hash.replace('#','');
    if(hash) showPage(hash); else showPage('dashboard');
  } else {
    showAuth();
  }
}

/* --- Loan functionality --- */
function openAddLoan(){
  // Populate book dropdown (only available books)
  const bookSelect = document.getElementById('loanBook');
  bookSelect.innerHTML = '<option value="">-- Select a book --</option>';
  BOOKS.filter(b => b.available > 0).forEach(book => {
    const option = document.createElement('option');
    option.value = book.id;
    option.textContent = `${book.title} by ${book.author} (${book.available} available)`;
    bookSelect.appendChild(option);
  });

  // Populate member dropdown
  const memberSelect = document.getElementById('loanMember');
  memberSelect.innerHTML = '<option value="">-- Select a member --</option>';
  MEMBERS.forEach(member => {
    const option = document.createElement('option');
    option.value = member.id;
    option.textContent = `${member.name} (${member.email})`;
    memberSelect.appendChild(option);
  });

  // Set today's date as default
  document.getElementById('loanDate').value = new Date().toISOString().split('T')[0];

  loanModal.show();
}

async function handleLoan(e){
  e.preventDefault();
  e.stopPropagation();
  
  if (isSubmitting) {
    return false;
  }
  
  isSubmitting = true;
  
  try {
    const bookId = parseInt(document.getElementById('loanBook').value);
    const memberId = parseInt(document.getElementById('loanMember').value);
    const loanDate = document.getElementById('loanDate').value;
    
    if (!bookId || !memberId || !loanDate) {
      throw new Error('Please fill in all fields');
    }
    
    await apiCall('/loans', 'POST', {
      book_id: bookId,
      member_id: memberId,
      loan_date: loanDate
    });
    
    // Reload data from API
    await loadAllData();
    loanModal.hide();
    renderLoans();
    showAlert('Book loaned successfully!', 'success');
  } catch (error) {
    console.error('Error creating loan:', error);
    showAlert(error.message || 'Error creating loan. Please try again.', 'danger');
  } finally {
    isSubmitting = false;
  }
  return false;
}

async function returnLoan(loanId){
  if (!confirm('Mark this loan as returned?')) {
    return;
  }
  
  try {
    await apiCall(`/loans/${loanId}/return`, 'PUT');
    
    // Reload data from API
    await loadAllData();
    renderLoans();
    showAlert('Loan returned successfully!', 'success');
  } catch (error) {
    console.error('Error returning loan:', error);
    showAlert(error.message || 'Error returning loan. Please try again.', 'danger');
  }
}

window.addEventListener('load', ()=>{
  // wire add form submit
  document.getElementById('addForm').addEventListener('submit', handleAdd);
  // wire loan form submit
  document.getElementById('loanForm').addEventListener('submit', handleLoan);
  initApp();
});
