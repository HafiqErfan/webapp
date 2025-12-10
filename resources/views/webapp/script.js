/* Library System Prototype - script.js */

/* --- Demo credential --- */
const DEMO = { username: "librarian", password: "lib2025", name: "Head Librarian" };

/* --- Sample data --- */
let BOOKS = [
  {id:1, title:"Pengurusan Maklumat", author:"A. Rahman", category:"Education", copies:5, available:4},
  {id:2, title:"JavaScript for Beginners", author:"I. Ahmad", category:"Programming", copies:3, available:1},
  {id:3, title:"Sejarah Malaysia", author:"S. Lim", category:"History", copies:2, available:2},
  {id:4, title:"Design Basics", author:"M. Noor", category:"Art", copies:4, available:0}
];

let MEMBERS = [
  {id:1, name:"Aisyah", email:"aisyah@example.com", since:"2024-02-01"},
  {id:2, name:"Faiz", email:"faiz@example.com", since:"2024-06-12"}
];

let LOANS = [
  {id:1, bookId:2, memberId:1, loanDate:"2025-11-01", returnDate:"2025-11-15"},
  {id:2, bookId:4, memberId:2, loanDate:"2025-11-10", returnDate:null}
];

/* --- Helper functions for session --- */
function setLoggedIn(user){ localStorage.setItem('loggedInUser', JSON.stringify(user)); updateUIForAuth(); }
function getLoggedIn(){ return JSON.parse(localStorage.getItem('loggedInUser') || 'null'); }
function logout(){ localStorage.removeItem('loggedInUser'); location.hash=''; initApp(); showAuth(); }

/* --- SPA navigation --- */
function hideAll(){ document.querySelectorAll('main section').forEach(s=>s.classList.add('d-none')); }
function showPage(page){ if(!getLoggedIn()){ showAuth(); return; } hideAll(); document.getElementById(page).classList.remove('d-none'); if(page==='dashboard') renderDashboard(); if(page==='books') renderBooks(); if(page==='members') renderMembers(); if(page==='loans') renderLoans(); if(page==='documentation') renderDocumentation(); window.scrollTo(0,0); }

function showAuth(){ hideAll(); document.getElementById('authSection').classList.remove('d-none'); document.getElementById('mainNav').classList.add('d-none'); document.getElementById('currentUser').textContent=''; }
function showAppNav(){ document.getElementById('mainNav').classList.remove('d-none'); document.getElementById('authSection').classList.add('d-none'); }

/* --- Auth handlers --- */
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

/* --- Render pages --- */
function renderBooks(){
  const tbody = document.querySelector('#booksTable tbody');
  tbody.innerHTML='';
  BOOKS.forEach(b=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${b.id}</td><td>${b.title}</td><td>${b.author}</td><td>${b.category}</td><td>${b.copies}</td><td>${b.available}</td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('statBooks').textContent = BOOKS.reduce((a,c)=>a+c.copies,0);
}

function renderMembers(){
  const tbody = document.querySelector('#membersTable tbody');
  tbody.innerHTML='';
  MEMBERS.forEach(m=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${m.id}</td><td>${m.name}</td><td>${m.email}</td><td>${m.since}</td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('statMembers').textContent = MEMBERS.length;
}

function renderLoans(){
  const tbody = document.querySelector('#loansTable tbody');
  tbody.innerHTML='';
  LOANS.forEach(l=>{
    const book = BOOKS.find(b=>b.id===l.bookId) || {title:'Unknown'};
    const member = MEMBERS.find(m=>m.id===l.memberId) || {name:'Unknown'};
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${l.id}</td><td>${book.title}</td><td>${member.name}</td><td>${l.loanDate}</td><td>${l.returnDate || '—'}</td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('statLoans').textContent = LOANS.filter(l=>!l.returnDate).length;
}

let booksChart;
function renderDashboard(){
  renderBooks(); renderMembers(); renderLoans();
  const totalCopies = BOOKS.reduce((a,c)=>a+c.copies,0);
  const totalAvailable = BOOKS.reduce((a,c)=>a+c.available,0);
  const totalLoaned = totalCopies - totalAvailable;
  document.getElementById('statBooks').textContent = totalCopies;
  document.getElementById('statMembers').textContent = MEMBERS.length;
  document.getElementById('statLoans').textContent = LOANS.filter(l=>!l.returnDate).length;

  const ctx = document.getElementById('booksChart').getContext('2d');
  if(booksChart) booksChart.destroy();
  booksChart = new Chart(ctx, {
    type: 'doughnut',
    data: { labels: ['Available','Loaned'], datasets:[{ data:[totalAvailable,totalLoaned] }] },
    options: { plugins:{legend:{position:'bottom'}}, maintainAspectRatio:false }
  });
}

/* --- Simple add modal (books/members) --- */
let addMode = null;
const addModal = new bootstrap.Modal(document.getElementById('addModal'));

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
    <div class="mb-2"><input class="form-control" id="inputEmail" placeholder="Email" required></div>
  `;
  addModal.show();
}

function handleAdd(e){
  e.preventDefault();
  if(addMode==='book'){
    const title = document.getElementById('inputTitle').value.trim();
    const author = document.getElementById('inputAuthor').value.trim();
    const category = document.getElementById('inputCategory').value.trim();
    const copies = parseInt(document.getElementById('inputCopies').value) || 1;
    const id = BOOKS.length? Math.max(...BOOKS.map(b=>b.id))+1:1;
    BOOKS.push({id,title,author,category,copies,available:copies});
    addModal.hide();
    renderBooks();
  } else if(addMode==='member'){
    const name = document.getElementById('inputName').value.trim();
    const email = document.getElementById('inputEmail').value.trim();
    const id = MEMBERS.length? Math.max(...MEMBERS.map(m=>m.id))+1:1;
    const since = new Date().toISOString().slice(0,10);
    MEMBERS.push({id,name,email,since});
    addModal.hide();
    renderMembers();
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

/* --- Initialization --- */
function initApp(){
  updateUIForAuth();
  const logged = getLoggedIn();
  if(logged){
    showAppNav();
    const hash = location.hash.replace('#','');
    if(hash) showPage(hash); else showPage('dashboard');
  } else {
    showAuth();
  }
}

window.addEventListener('load', ()=>{
  // wire add form submit
  document.getElementById('addForm').addEventListener('submit', handleAdd);
  initApp();
});
