// DOM Elements
const form = document.getElementById('expense-form');
const nameInput = document.getElementById('expense-name');
const amountInput = document.getElementById('expense-amount');
const categoryInput = document.getElementById('expense-category');
const dateInput = document.getElementById('expense-date');
const expenseList = document.getElementById('expense-list');
const totalAmountDisplay = document.getElementById('total-amount');
const filterCategory = document.getElementById('filter-category');
const exportBtn = document.getElementById('export-btn');

// State
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let myChart; // Variable to hold the Chart instance

// Core Functions
const formatCurrency = (amount) => 'Rs.' + amount.toFixed(2);
const generateID = () => Math.floor(Math.random() * 100000000);

const addExpense = (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!name || isNaN(amount) || amount <= 0 || !date) return alert('Invalid inputs');

    const expense = { id: generateID(), name, amount, category, date };
    expenses.push(expense);
    
    updateLocalStorage();
    init(); // Refresh UI entirely
    form.reset();
};

const removeExpense = (id) => {
    expenses = expenses.filter(expense => expense.id !== id);
    updateLocalStorage();
    init();
};

const updateLocalStorage = () => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
};

// UI Rendering
const renderList = (filter = 'All') => {
    expenseList.innerHTML = '';
    
    const filteredExpenses = filter === 'All' 
        ? expenses 
        : expenses.filter(expense => expense.category === filter);

    filteredExpenses.forEach(expense => {
        const li = document.createElement('li');
        li.classList.add('expense-item');
        li.innerHTML = `
            <div class="expense-info">
                <h4>${expense.name}</h4>
                <p>${expense.category} | ${expense.date}</p>
            </div>
            <div class="expense-amount">
                ${formatCurrency(expense.amount)}
                <button class="delete-btn" onclick="removeExpense(${expense.id})">X</button>
            </div>
        `;
        expenseList.appendChild(li);
    });

    // Update Total
    const total = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    totalAmountDisplay.innerText = formatCurrency(total);
};

// Chart Logic
const updateChart = () => {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Group expenses by category
    const categoryTotals = expenses.reduce((acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
        return acc;
    }, {});

    // Destroy existing chart if it exists so we can redraw it
    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                data: Object.values(categoryTotals),
                backgroundColor: ['#2ecc71', '#3498db', '#9b59b6', '#f1c40f', '#e67e22'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
};

// CSV Export Logic
const downloadCSV = () => {
    if (expenses.length === 0) return alert('No data to export');
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Amount,Category,Date\n"; // Headers
    
    expenses.forEach(row => {
        csvContent += `"${row.name}",${row.amount},${row.category},${row.date}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "expenses.csv");
    document.body.appendChild(link); 
    link.click();
    document.body.removeChild(link);
};

// Initialization
const init = () => {
    const currentFilter = filterCategory.value;
    renderList(currentFilter);
    updateChart();
};

// Event Listeners
form.addEventListener('submit', addExpense);
filterCategory.addEventListener('change', (e) => renderList(e.target.value));
exportBtn.addEventListener('click', downloadCSV);

init();