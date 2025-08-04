// Smart Budget Calculator - JavaScript

class BudgetCalculator {
   constructor() {
      this.income = [];
      this.expenses = [];
      this.charts = {};
      this.init();
   }

   init() {
      this.loadData();
      this.setupEventListeners();
      this.updateSummary();
      this.renderTransactions();
      this.initCharts();
      this.showWelcomeMessage();
   }

   // Data Management
   loadData() {
      const savedIncome = localStorage.getItem('budgetIncome');
      const savedExpenses = localStorage.getItem('budgetExpenses');

      this.income = savedIncome ? JSON.parse(savedIncome) : [];
      this.expenses = savedExpenses ? JSON.parse(savedExpenses) : [];
   }

   saveData() {
      localStorage.setItem('budgetIncome', JSON.stringify(this.income));
      localStorage.setItem('budgetExpenses', JSON.stringify(this.expenses));
   }

   // Event Listeners
   setupEventListeners() {
      // Income form
      document.getElementById('incomeForm').addEventListener('submit', (e) => {
         e.preventDefault();
         this.addIncome();
      });

      // Expense form
      document.getElementById('expenseForm').addEventListener('submit', (e) => {
         e.preventDefault();
         this.addExpense();
      });

      // Clear buttons
      document.querySelectorAll('[onclick*="clear"]').forEach(btn => {
         btn.addEventListener('click', (e) => {
            e.preventDefault();
            if (btn.onclick.toString().includes('Income')) {
               this.clearIncome();
            } else {
               this.clearExpenses();
            }
         });
      });

      // Export and reset buttons
      document.querySelector('[onclick="exportData()"]').addEventListener('click', (e) => {
         e.preventDefault();
         this.exportData();
      });

      document.querySelector('[onclick="resetBudget()"]').addEventListener('click', (e) => {
         e.preventDefault();
         this.resetBudget();
      });
   }

   // Add Income
   addIncome() {
      const description = document.getElementById('incomeDescription').value.trim();
      const amount = parseFloat(document.getElementById('incomeAmount').value);
      const category = document.getElementById('incomeCategory').value;

      if (!description || !amount || !category) {
         this.showToast('Please fill in all fields', 'error');
         return;
      }

      const income = {
         id: Date.now(),
         description,
         amount,
         category,
         date: new Date().toISOString()
      };

      this.income.push(income);
      this.saveData();
      this.updateSummary();
      this.renderTransactions();
      this.updateCharts();
      this.showToast('Income added successfully!', 'success');
      this.resetForm('incomeForm');
   }

   // Add Expense
   addExpense() {
      const description = document.getElementById('expenseDescription').value.trim();
      const amount = parseFloat(document.getElementById('expenseAmount').value);
      const category = document.getElementById('expenseCategory').value;

      if (!description || !amount || !category) {
         this.showToast('Please fill in all fields', 'error');
         return;
      }

      const expense = {
         id: Date.now(),
         description,
         amount,
         category,
         date: new Date().toISOString()
      };

      this.expenses.push(expense);
      this.saveData();
      this.updateSummary();
      this.renderTransactions();
      this.updateCharts();
      this.showToast('Expense added successfully!', 'success');
      this.resetForm('expenseForm');
   }

   // Update Summary
   updateSummary() {
      const totalIncome = this.income.reduce((sum, item) => sum + item.amount, 0);
      const totalExpenses = this.expenses.reduce((sum, item) => sum + item.amount, 0);
      const balance = totalIncome - totalExpenses;

      document.getElementById('totalIncome').textContent = this.formatCurrency(totalIncome);
      document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
      document.getElementById('balance').textContent = this.formatCurrency(balance);

      // Update balance color
      const balanceElement = document.getElementById('balance');
      if (balance >= 0) {
         balanceElement.style.color = '#10b981';
      } else {
         balanceElement.style.color = '#ef4444';
      }
   }

   // Render Transactions
   renderTransactions() {
      this.renderTransactionList('incomeList', this.income, 'income');
      this.renderTransactionList('expenseList', this.expenses, 'expense');
   }

   renderTransactionList(containerId, transactions, type) {
      const container = document.getElementById(containerId);

      if (transactions.length === 0) {
         container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-${type === 'income' ? 'arrow-up' : 'arrow-down'}"></i>
                    <p>No ${type} entries yet</p>
                </div>
            `;
         return;
      }

      container.innerHTML = transactions.map(transaction => `
            <div class="transaction-item ${type}" data-id="${transaction.id}">
                <div class="transaction-info">
                    <h6>${transaction.description}</h6>
                    <p class="category-${transaction.category.toLowerCase().replace(' ', '-')}">
                        <i class="fas fa-tag me-1"></i>${transaction.category}
                    </p>
                    <small class="text-muted">${new Date(transaction.date).toLocaleDateString()}</small>
                </div>
                <div class="d-flex align-items-center">
                    <span class="transaction-amount ${type} me-3">
                        ${type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                    </span>
                    <div class="transaction-actions">
                        <button class="btn btn-sm btn-outline-danger" onclick="budgetCalculator.deleteTransaction('${type}', ${transaction.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
   }

   // Delete Transaction
   deleteTransaction(type, id) {
      if (confirm(`Are you sure you want to delete this ${type}?`)) {
         if (type === 'income') {
            this.income = this.income.filter(item => item.id !== id);
         } else {
            this.expenses = this.expenses.filter(item => item.id !== id);
         }

         this.saveData();
         this.updateSummary();
         this.renderTransactions();
         this.updateCharts();
         this.showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`, 'success');
      }
   }

   // Clear Functions
   clearIncome() {
      if (this.income.length === 0) {
         this.showToast('No income to clear', 'info');
         return;
      }

      if (confirm('Are you sure you want to clear all income entries?')) {
         this.income = [];
         this.saveData();
         this.updateSummary();
         this.renderTransactions();
         this.updateCharts();
         this.showToast('All income cleared!', 'success');
      }
   }

   clearExpenses() {
      if (this.expenses.length === 0) {
         this.showToast('No expenses to clear', 'info');
         return;
      }

      if (confirm('Are you sure you want to clear all expense entries?')) {
         this.expenses = [];
         this.saveData();
         this.updateSummary();
         this.renderTransactions();
         this.updateCharts();
         this.showToast('All expenses cleared!', 'success');
      }
   }

   // Charts
   initCharts() {
      this.initExpenseChart();
      this.initOverviewChart();
   }

   initExpenseChart() {
      const ctx = document.getElementById('expenseChart').getContext('2d');
      this.charts.expense = new Chart(ctx, {
         type: 'doughnut',
         data: {
            labels: [],
            datasets: [{
               data: [],
               backgroundColor: [
                  '#ef4444', '#f59e0b', '#10b981', '#3b82f6',
                  '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#6b7280'
               ],
               borderWidth: 2,
               borderColor: '#fff'
            }]
         },
         options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
               legend: {
                  position: 'bottom',
                  labels: {
                     padding: 20,
                     usePointStyle: true
                  }
               }
            },
            cutout: '60%'
         }
      });
   }

   initOverviewChart() {
      const ctx = document.getElementById('overviewChart').getContext('2d');
      this.charts.overview = new Chart(ctx, {
         type: 'bar',
         data: {
            labels: ['Income', 'Expenses', 'Balance'],
            datasets: [{
               label: 'Amount ($)',
               data: [0, 0, 0],
               backgroundColor: ['#10b981', '#ef4444', '#4f46e5'],
               borderRadius: 8
            }]
         },
         options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
               legend: {
                  display: false
               }
            },
            scales: {
               y: {
                  beginAtZero: true,
                  ticks: {
                     callback: function (value) {
                        return '$' + value.toLocaleString();
                     }
                  }
               }
            }
         }
      });
   }

   updateCharts() {
      this.updateExpenseChart();
      this.updateOverviewChart();
   }

   updateExpenseChart() {
      const categoryTotals = {};
      this.expenses.forEach(expense => {
         categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
      });

      const labels = Object.keys(categoryTotals);
      const data = Object.values(categoryTotals);

      this.charts.expense.data.labels = labels;
      this.charts.expense.data.datasets[0].data = data;
      this.charts.expense.update();
   }

   updateOverviewChart() {
      const totalIncome = this.income.reduce((sum, item) => sum + item.amount, 0);
      const totalExpenses = this.expenses.reduce((sum, item) => sum + item.amount, 0);
      const balance = totalIncome - totalExpenses;

      this.charts.overview.data.datasets[0].data = [totalIncome, totalExpenses, balance];
      this.charts.overview.update();
   }

   // Utility Functions
   formatCurrency(amount) {
      return new Intl.NumberFormat('en-US', {
         style: 'currency',
         currency: 'USD'
      }).format(amount);
   }

   resetForm(formId) {
      document.getElementById(formId).reset();
   }

   showToast(message, type = 'success') {
      const toast = document.getElementById('successToast');
      const toastMessage = document.getElementById('toastMessage');

      toastMessage.textContent = message;

      // Update toast header icon and color
      const header = toast.querySelector('.toast-header');
      const icon = header.querySelector('i');

      if (type === 'success') {
         icon.className = 'fas fa-check-circle text-success me-2';
      } else if (type === 'error') {
         icon.className = 'fas fa-exclamation-circle text-danger me-2';
      } else {
         icon.className = 'fas fa-info-circle text-info me-2';
      }

      const bsToast = new bootstrap.Toast(toast);
      bsToast.show();
   }

   // Export Data
   exportData() {
      const data = {
         income: this.income,
         expenses: this.expenses,
         summary: {
            totalIncome: this.income.reduce((sum, item) => sum + item.amount, 0),
            totalExpenses: this.expenses.reduce((sum, item) => sum + item.amount, 0),
            balance: this.income.reduce((sum, item) => sum + item.amount, 0) -
               this.expenses.reduce((sum, item) => sum + item.amount, 0)
         },
         exportDate: new Date().toISOString()
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `budget-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.showToast('Data exported successfully!', 'success');
   }

   // Reset Budget
   resetBudget() {
      if (confirm('Are you sure you want to reset all budget data? This action cannot be undone.')) {
         this.income = [];
         this.expenses = [];
         this.saveData();
         this.updateSummary();
         this.renderTransactions();
         this.updateCharts();
         this.showToast('Budget reset successfully!', 'success');
      }
   }

   // Welcome Message
   showWelcomeMessage() {
      if (this.income.length === 0 && this.expenses.length === 0) {
         setTimeout(() => {
            this.showToast('Welcome to Smart Budget! Start by adding your income and expenses.', 'info');
         }, 1000);
      }
   }

   // Get Category Color
   getCategoryColor(category) {
      const colors = {
         'Housing': '#ef4444',
         'Transportation': '#f59e0b',
         'Food': '#10b981',
         'Utilities': '#3b82f6',
         'Entertainment': '#8b5cf6',
         'Healthcare': '#ec4899',
         'Education': '#06b6d4',
         'Shopping': '#f97316',
         'Salary': '#10b981',
         'Freelance': '#3b82f6',
         'Investment': '#8b5cf6',
         'Business': '#f59e0b',
         'Other': '#6b7280'
      };
      return colors[category] || '#6b7280';
   }
}

// Global functions for onclick handlers
function clearIncome() {
   budgetCalculator.clearIncome();
}

function clearExpenses() {
   budgetCalculator.clearExpenses();
}

function exportData() {
   budgetCalculator.exportData();
}

function resetBudget() {
   budgetCalculator.resetBudget();
}

// Initialize the budget calculator when the page loads
let budgetCalculator;
document.addEventListener('DOMContentLoaded', function () {
   budgetCalculator = new BudgetCalculator();
});

// Add some sample data for demonstration
function addSampleData() {
   const sampleIncome = [
      { id: Date.now() - 3000, description: 'Monthly Salary', amount: 5000, category: 'Salary', date: new Date().toISOString() },
      { id: Date.now() - 2000, description: 'Freelance Project', amount: 1200, category: 'Freelance', date: new Date().toISOString() }
   ];

   const sampleExpenses = [
      { id: Date.now() - 1000, description: 'Rent Payment', amount: 1500, category: 'Housing', date: new Date().toISOString() },
      { id: Date.now() - 500, description: 'Groceries', amount: 300, category: 'Food', date: new Date().toISOString() },
      { id: Date.now(), description: 'Gas Bill', amount: 80, category: 'Utilities', date: new Date().toISOString() }
   ];

   budgetCalculator.income = sampleIncome;
   budgetCalculator.expenses = sampleExpenses;
   budgetCalculator.saveData();
   budgetCalculator.updateSummary();
   budgetCalculator.renderTransactions();
   budgetCalculator.updateCharts();
   budgetCalculator.showToast('Sample data loaded!', 'success');
}

// Add sample data button (for demonstration)
document.addEventListener('DOMContentLoaded', function () {
   setTimeout(() => {
      if (budgetCalculator.income.length === 0 && budgetCalculator.expenses.length === 0) {
         const sampleButton = document.createElement('button');
         sampleButton.className = 'btn btn-outline-info position-fixed';
         sampleButton.style.cssText = 'bottom: 20px; left: 20px; z-index: 1000;';
         sampleButton.innerHTML = '<i class="fas fa-magic me-2"></i>Load Sample Data';
         sampleButton.onclick = addSampleData;
         document.body.appendChild(sampleButton);
      }
   }, 2000);
}); 