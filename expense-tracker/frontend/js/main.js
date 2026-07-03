// frontend/js/main.js

document.addEventListener("DOMContentLoaded", () => {
  // Check authentication on dashboard
  const token = storage.getToken();
  if (!token) {
    window.location.href = "index.html";
    return;
  }

  // Initialize dashboard with proper timing
  setTimeout(() => {
    initializeDashboard();
  }, 300);

  loadUserInfo();
  setupEventListeners();
  applyTheme();
});

function initializeDashboard() {
  // Set today's date as default
  const today = dateUtils.today();
  const expenseDate = document.getElementById("expense-date");
  if (expenseDate) {
    expenseDate.value = today;
  }

  const reportMonth = document.getElementById("report-month");
  if (reportMonth) {
    reportMonth.value = dateUtils.getCurrentMonth();
  }

  // Load initial data with proper timing
  setTimeout(() => {
    loadDashboardStats();
    loadRecentExpenses();

    // Wait a bit more for canvas to be ready
    setTimeout(() => {
      renderCategoryChart();
    }, 200);
  }, 100);
}

async function loadUserInfo() {
  try {
    const response = await authAPI.getMe();
    if (response.success) {
      document.getElementById("user-name").textContent = response.user.name;
      document.getElementById("user-email").textContent = response.user.email;
    }
  } catch (error) {
    console.error("Error loading user info:", error);
  }
}

async function loadDashboardStats() {
  try {
    const response = await expenseAPI.getStats();
    if (response.success) {
      const stats = response.stats;
      document.getElementById("stat-total").textContent =
        dateUtils.formatCurrency(stats.totalSpent);
      document.getElementById("stat-month").textContent =
        dateUtils.formatCurrency(stats.monthTotal);
      document.getElementById("stat-count").textContent = stats.totalExpenses;
    }
  } catch (error) {
    console.error("Error loading stats:", error);
  }
}

async function loadRecentExpenses() {
  try {
    const response = await expenseAPI.getExpenses({ limit: 5 });
    if (response.success) {
      const tbody = document.getElementById("recent-expenses-table");

      if (response.expenses.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="5" class="empty-state">No expenses yet</td></tr>';
        return;
      }

      tbody.innerHTML = response.expenses
        .map(
          (expense) => `
          <tr>
            <td>${dateUtils.formatDate(expense.date)}</td>
            <td>${expense.description}</td>
            <td><span class="badge badge-primary">${expense.category}</span></td>
            <td>${dateUtils.formatCurrency(expense.amount)}</td>
            <td>
              <div class="table-actions">
                <button class="btn btn-secondary btn-small" onclick="editExpense('${expense._id}')">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteExpenseConfirm('${expense._id}')">Delete</button>
              </div>
            </td>
          </tr>
        `,
        )
        .join("");
    }
  } catch (error) {
    console.error("Error loading recent expenses:", error);
  }
}

function setupEventListeners() {
  // Theme toggle
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", handleThemeToggle);
  }

  // Page navigation
  const menuItems = document.querySelectorAll(".menu-item");
  menuItems.forEach((item) => {
    item.addEventListener("click", () => navigatePage(item.dataset.page));
  });

  // Expense form
  const expenseForm = document.getElementById("expense-form");
  if (expenseForm) {
    expenseForm.addEventListener("submit", handleAddExpense);
  }

  // AI suggest button
  const aiSuggestBtn = document.getElementById("ai-suggest-btn");
  if (aiSuggestBtn) {
    aiSuggestBtn.addEventListener("click", handleAISuggest);
  }

  // Filter
  const filterStart = document.getElementById("filter-start");
  const filterEnd = document.getElementById("filter-end");
  const filterCategory = document.getElementById("filter-category");
  const resetFilter = document.getElementById("reset-filter");

  if (filterStart) filterStart.addEventListener("change", loadExpenses);
  if (filterEnd) filterEnd.addEventListener("change", loadExpenses);
  if (filterCategory) filterCategory.addEventListener("change", loadExpenses);
  if (resetFilter) resetFilter.addEventListener("click", handleResetFilter);

  // Export
  const exportBtn = document.getElementById("export-csv");
  if (exportBtn) {
    exportBtn.addEventListener("click", handleExport);
  }

  // Budget form
  const budgetForm = document.getElementById("budget-form");
  if (budgetForm) {
    budgetForm.addEventListener("submit", handleAddBudget);
  }

  // Reports
  const generateReport = document.getElementById("generate-report");
  if (generateReport) {
    generateReport.addEventListener("click", handleGenerateReport);
  }

  // Edit modal
  const modalClose = document.querySelector(".modal-close");
  if (modalClose) {
    modalClose.addEventListener("click", closeEditModal);
  }

  const editForm = document.getElementById("edit-expense-form");
  if (editForm) {
    editForm.addEventListener("submit", handleUpdateExpense);
  }

  // Modal backdrop click
  const editModal = document.getElementById("edit-modal");
  if (editModal) {
    editModal.addEventListener("click", (e) => {
      if (e.target === editModal) {
        closeEditModal();
      }
    });
  }
}

function navigatePage(page) {
  // Update active menu item
  document.querySelectorAll(".menu-item").forEach((item) => {
    item.classList.remove("active");
  });
  document.querySelector(`[data-page="${page}"]`).classList.add("active");

  // Hide all pages
  document.querySelectorAll(".page-content").forEach((content) => {
    content.style.display = "none";
  });

  // Show selected page
  const selectedPage = document.getElementById(`${page}-page`);
  if (selectedPage) {
    selectedPage.style.display = "block";
  }

  // Update title
  const titles = {
    dashboard: "📊 Dashboard",
    expenses: "💸 Expenses",
    budget: "💰 Budget",
    reports: "📈 Reports",
    "ai-insights": "🤖 AI Insights",
  };
  document.getElementById("page-title").textContent = titles[page];

  // Load page-specific data with delay to ensure DOM is ready
  setTimeout(() => {
    if (page === "dashboard") {
      loadDashboardStats();
      loadRecentExpenses();
      renderCategoryChart();
    } else if (page === "expenses") {
      loadExpenses();
    } else if (page === "budget") {
      loadBudgets();
    } else if (page === "ai-insights") {
      loadAIInsights();
    }
  }, 100); // 100ms delay to ensure DOM is ready
}

function handleThemeToggle() {
  const isDark = document.body.classList.contains("dark-mode");
  const newTheme = isDark ? "light" : "dark";
  const themeToggle = document.getElementById("theme-toggle");

  uiUtils.setTheme(newTheme);

  // Update button text
  if (newTheme === "dark") {
    themeToggle.textContent = "☀️ Light Mode";
  } else {
    themeToggle.textContent = "🌙 Dark Mode";
  }
}

function applyTheme() {
  const theme = storage.getTheme();
  const themeToggle = document.getElementById("theme-toggle");

  if (theme === "dark") {
    uiUtils.setTheme("dark");
    themeToggle.textContent = "☀️ Light Mode";
  } else {
    uiUtils.setTheme("light");
    themeToggle.textContent = "🌙 Dark Mode";
  }
}

// Expense functions
async function handleAddExpense(e) {
  e.preventDefault();

  const date = document.getElementById("expense-date").value;
  const description = document.getElementById("expense-description").value;
  const amount = parseFloat(document.getElementById("expense-amount").value);
  const category = document.getElementById("expense-category").value;
  const notes = document.getElementById("expense-notes").value;

  try {
    uiUtils.clearError(document.getElementById("expense-error"));

    const response = await expenseAPI.createExpense({
      date,
      description,
      amount,
      category,
      notes,
    });

    if (response.success) {
      uiUtils.showSuccess(
        document.getElementById("expense-success"),
        "Expense added successfully!",
      );
      e.target.reset();
      document.getElementById("expense-date").value = dateUtils.today();
      loadExpenses();
      loadDashboardStats();
      renderCategoryChart();
    }
  } catch (error) {
    uiUtils.showError(document.getElementById("expense-error"), error.message);
  }
}

function handleResetFilter() {
  document.getElementById("filter-start").value = "";
  document.getElementById("filter-end").value = "";
  document.getElementById("filter-category").value = "";
  loadExpenses();
}

function handleExport() {
  const startDate = document.getElementById("filter-start").value;
  const endDate = document.getElementById("filter-end").value;
  const category = document.getElementById("filter-category").value;

  exportAPI.exportCSV({ startDate, endDate, category });
}

// Budget functions
async function handleAddBudget(e) {
  e.preventDefault();

  const category = document.getElementById("budget-category").value;
  const amount = parseFloat(document.getElementById("budget-amount").value);

  try {
    uiUtils.clearError(document.getElementById("budget-error"));

    const response = await budgetAPI.createBudget({ category, amount });

    if (response.success) {
      uiUtils.showSuccess(
        document.getElementById("budget-success"),
        "Budget set successfully!",
      );
      e.target.reset();
      loadBudgets();
    }
  } catch (error) {
    uiUtils.showError(document.getElementById("budget-error"), error.message);
  }
}

// Report functions
async function handleGenerateReport() {
  const month = document.getElementById("report-month").value;

  try {
    const response = await reportAPI.getMonthlyReport(month);

    if (response.success) {
      const report = response.report;
      document.getElementById("report-title").textContent =
        `Report for ${month}`;
      document.getElementById("report-total").textContent =
        dateUtils.formatCurrency(report.totalSpent);
      document.getElementById("report-count").textContent =
        report.totalExpenses;
      document.getElementById("report-change").textContent =
        `${report.percentageChange}%`;

      const changeElement =
        document.getElementById("report-change").parentElement.parentElement;
      if (report.percentageChange > 0) {
        changeElement.style.background =
          "linear-gradient(135deg, #ff9800 0%, #e68900 100%)";
      } else if (report.percentageChange < 0) {
        changeElement.style.background =
          "linear-gradient(135deg, #4CAF50 0%, #45a049 100%)";
      }

      renderReportChart(report.categoryBreakdown);
      document.getElementById("report-content").style.display = "block";
    }
  } catch (error) {
    console.error("Error generating report:", error);
  }
}

// Edit expense functions
async function editExpense(id) {
  try {
    const response = await expenseAPI.getExpense(id);

    if (response.success) {
      const expense = response.expense;
      document.getElementById("edit-date").value = expense.date.split("T")[0];
      document.getElementById("edit-description").value = expense.description;
      document.getElementById("edit-amount").value = expense.amount;
      document.getElementById("edit-category").value = expense.category;
      document.getElementById("edit-notes").value = expense.notes || "";
      document.getElementById("edit-expense-form").dataset.expenseId = id;

      document.getElementById("edit-modal").classList.add("show");
    }
  } catch (error) {
    console.error("Error loading expense:", error);
  }
}

function closeEditModal() {
  document.getElementById("edit-modal").classList.remove("show");
}

async function handleUpdateExpense(e) {
  e.preventDefault();

  const id = e.target.dataset.expenseId;
  const date = document.getElementById("edit-date").value;
  const description = document.getElementById("edit-description").value;
  const amount = parseFloat(document.getElementById("edit-amount").value);
  const category = document.getElementById("edit-category").value;
  const notes = document.getElementById("edit-notes").value;

  try {
    uiUtils.clearError(document.getElementById("edit-error"));

    const response = await expenseAPI.updateExpense(id, {
      date,
      description,
      amount,
      category,
      notes,
    });

    if (response.success) {
      closeEditModal();
      loadExpenses();
      loadDashboardStats();
      renderCategoryChart();
    }
  } catch (error) {
    uiUtils.showError(document.getElementById("edit-error"), error.message);
  }
}

async function deleteExpenseConfirm(id) {
  if (confirm("Are you sure you want to delete this expense?")) {
    try {
      const response = await expenseAPI.deleteExpense(id);

      if (response.success) {
        loadExpenses();
        loadDashboardStats();
        renderCategoryChart();
      }
    } catch (error) {
      alert("Error deleting expense: " + error.message);
    }
  }
}

// AI functions
async function handleAISuggest() {
  const description = document.getElementById("expense-description").value;

  if (!description) {
    alert("Please enter a description first");
    return;
  }

  try {
    const response = await aiAPI.suggestCategory(description);

    if (response.success) {
      document.getElementById("expense-category").value =
        response.suggestion.category;
    }
  } catch (error) {
    console.error("Error getting AI suggestion:", error);
  }
}

async function loadAIInsights() {
  try {
    uiUtils.showLoading(document.getElementById("ai-loading"));
    uiUtils.hideLoading(document.getElementById("ai-insights-content"));

    const response = await aiAPI.getInsights();

    if (response.success) {
      const insights = response.insights;
      document.getElementById("ai-insights-text").textContent =
        insights.message;

      if (insights.stats) {
        document.getElementById("ai-total").textContent =
          dateUtils.formatCurrency(insights.stats.totalSpent);
        document.getElementById("ai-month").textContent =
          dateUtils.formatCurrency(insights.stats.monthTotal);
        document.getElementById("ai-category").textContent =
          insights.stats.topCategory;
      }

      uiUtils.hideLoading(document.getElementById("ai-loading"));
      uiUtils.showLoading(document.getElementById("ai-insights-content"));
    }
  } catch (error) {
    console.error("Error loading AI insights:", error);
    document.getElementById("ai-insights-text").textContent =
      "Could not load insights at this time.";
    uiUtils.hideLoading(document.getElementById("ai-loading"));
  }
}
