// DOM REFERENCES
const balance = document.querySelector('#balance');
const income = document.querySelector('#income');
const expense = document.querySelector('#expense');
const list = document.querySelector('#list');
const form = document.querySelector('#form');
const textInput = document.querySelector('#text');
const amountInput = document.querySelector('#amount');
const typeSelect = document.querySelector('#type');
const categorySelect = document.querySelector('#category');

// APPLICATION STATE
let transactions = [];
let currentFilter = 'all';
let currentDateFilter = 'all';

// EVENT LISTENERS
form.addEventListener('submit', handleFormSubmit);

// Event delegation for delete buttons
list.addEventListener('click', function (e) {
  if (e.target.classList.contains('delete-btn')) {
    // Get the transaction ID from the button
    const id = Number(e.target.dataset.id);

    deleteTransaction(id);
  }
});

// Category filter event listener
document
  .querySelector('.category-filters')
  .addEventListener('click', function (e) {
    // Check if a filter button was clicked
    if (e.target.classList.contains('filter-btn')) {
      // remove active class from all buttons
      document.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.classList.remove('active');
      });
    }

    // Add active class to clicked button
    e.target.classList.add('active');

    // Update current filter
    currentFilter = e.target.dataset.category;

    // Re-display transactions with filter
    displayTransactions();
  });

// Date filter event listener
document.querySelector('.date-filters').addEventListener('click', function (e) {
  // Remove active class from all date filter buttons
  if (e.target.classList.contains('date-filter-btn')) {
    document.querySelectorAll('.date-filter-btn').forEach((btn) => {
      btn.classList.remove('active');
    });
  }

  // Add active class to the clicked one
  e.target.classList.add('active');

  // update curent date filter
  currentDateFilter = e.target.dataset.period;

  // Re-display trnsactions with filter
  displayTransactions();
});

// Handle form submission
function handleFormSubmit(e) {
  e.preventDefault();

  // Get form values
  const text = textInput.value.trim();
  const amount = amountInput.value;
  const type = typeSelect.value;

  // Validate input
  if (!text || !amount) {
    alert('Please enter both description and amount');
    return;
  }

  const parsedAmount = parseFloat(amount);

  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    alert('Please enter a valid amount greater than 0');
    return;
  }

  // Create a transaction object
  const transaction = {
    id: Date.now(),
    text: text,
    amount: parsedAmount,
    type: type,
    category: categorySelect.value,
    date: new Date().toISOString(),
  };

  // Add to transactions array
  transactions.push(transaction);
  displayTransactions();
  updateBalance();
  saveTransactions();

  // Clear form inputs
  textInput.value = '';
  amountInput.value = '';
  typeSelect.value = 'income';
  categorySelect.value = 'salary';

  // Focus back on the first input
  textInput.focus();
}

// DISPLAY FUNCTIONS
function displayTransactions() {
  // Clear existing content
  list.innerHTML = '';

  // Filter transactions based on category
  let filteredTransactions = transactions;

  if (currentFilter !== 'all') {
    filteredTransactions = transactions.filter(
      (t) => t.category === currentFilter,
    );
  }

  // Apply date filters
  if (currentDateFilter !== 'all') {
    filteredTransactions = filteredTransactions.filter((t) => {
      if (currentDateFilter === 'today') {
        return isToday(t.date);
      } else if (currentDateFilter === 'week') {
        return isThisWeek(t.date);
      } else if (currentDateFilter === 'month') {
        return isThisMonth(t.date);
      }
      return true;
    });
  }

  // Show message if no transactions
  if (transactions.length === 0) {
    list.innerHTML = `
      <li class="empty">No transactions yet, add one from the left 👈</li>
    `;
    return;
  }

  // Loop through transactions and create elements
  filteredTransactions.forEach((transaction) => {
    displayTransaction(transaction);
  });

  // Update balance after displaying
  updateBalance();
}

// Initial load
displayTransactions();

function displayTransaction(transaction) {
  // Create list item element
  const li = document.createElement('li');

  // Add classes for styling
  li.classList.add('transaction-item');
  list.classList.add(transaction.type);

  // Get category emoji for display
  const categoryEmoji = getCategoryEmoji(transaction.category);

  // For the date for display
  const date = new Date(transaction.date);
  const formattedDate = formatDate(date);

  // Create the HTML content
  li.innerHTML = `
    <span class="transaction-desc">
      ${transaction.text}
      <span class="category-tag">${categoryEmoji} ${transaction.category}</span>
      <span class="transaction-date">${formattedDate}</span>
    </span>
    <span class="transaction-amount">${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}</span>
    <button class="delete-btn" data-id="${transaction.id}">Delete</button>
  `;

  // Add data attribute for the ID
  li.setAttribute('data-id', transaction.id);

  // Add to the DOM
  list.appendChild(li);
}

// HELPER FUNCTIONS
function getCategoryEmoji(category) {
  const categoryEmojis = {
    salary: '💼',
    freelance: '💻',
    investment: '📈',
    food: '🍔',
    transport: '🚗',
    utilities: '💡',
    entertainment: '🎬',
    shopping: '🛍️',
    health: '⚕️',
    other: '📦',
  };

  return categoryEmojis[category] || '📦';
}

function formatDate(date) {
  const today = new Date();
  const transactionDate = new Date(date);

  // Check if it's today
  if (transactionDate.toDateString() === today.toDateString()) {
    return `Today at ${transactionDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  }

  // Check if it's yesterday
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (transactionDate.toDateString() === yesterday.toDateString()) {
    return `Yesterday at ${transactionDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  }

  // Otherwise show the full date
  return transactionDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// isToday
function isToday(date) {
  const today = new Date();
  const transactionDate = new Date(date);
  return transactionDate.toDateString() === today.toDateString();
}

// isThisWeek
function isThisWeek(date) {
  const today = new Date();
  const transactionDate = new Date(date);

  // Get the start of the week (sunday)
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  weekStart.setHours(0, 0, 0, 0);

  // Get the end of this week (Saturday)
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  return transactionDate >= weekStart && transactionDate <= weekEnd;
}

// isThisMonth
function isThisMonth(date) {
  const today = new Date();
  const transactionDate = new Date(date);
  return (
    transactionDate.getMonth() === today.getMonth() &&
    transactionDate.getFullYear() === today.getFullYear()
  );
}

// BALANCE CALCULATIONS
function updateBalance() {
  // Calculate total income
  const totalIncome = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);

  // Calculate total expenses
  const totalExpense = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);

  // Calculate balance (income - expenses)
  const totalBalance = totalIncome - totalExpense;

  // Update the DOM elements
  balance.textContent = `$${totalBalance.toFixed(2)}`;
  income.textContent = `$${totalIncome.toFixed(2)}`;
  expense.textContent = `$${totalExpense.toFixed(2)}`;
}

// DELETE FUNCTIONALITY
function deleteTransaction(id) {
  // Find the index fo the transaction with the given ID
  const index = transactions.findIndex((transaction) => transaction.id === id);

  // if found, remove it from the array
  if (index !== -1) {
    transactions.splice(index, 1);

    // update the display
    displayTransactions();
    updateBalance();
    saveTransactions();
  }
}

// LOCAL STORAGE FUNCTIONS
// Save to local storage
function saveTransactions() {
  // Convert transactions array to jSON string
  const transactionsJSON = JSON.stringify(transactions);

  // Save to local storage with key 'transactions'
  localStorage.setItem('transactions', transactionsJSON);
}

// Load transactions from local storage
function loadTransactions() {
  // Get the JSON string from local storage
  const transactionsJSON = localStorage.getItem('transactions');

  // if there's data, parse it and set our transactions array
  if (transactionsJSON) {
    transactions = JSON.parse(transactionsJSON);
  }
}

// INITIALIZATION
function init() {
  // Load transactions from local storage
  loadTransactions();

  // display transactions
  displayTransactions();

  // update balance
  updateBalance();
}

// Initialise the app
init();
