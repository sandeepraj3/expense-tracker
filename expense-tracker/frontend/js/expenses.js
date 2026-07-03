// frontend/js/expenses.js

let currentPage = 1;
const pageLimit = 10;

async function loadExpenses(page = 1) {
  try {
    uiUtils.showLoading(document.getElementById('expenses-loading'));

    const startDate = document.getElementById('filter-start').value;
    const endDate = document.getElementById('filter-end').value;
    const category = document.getElementById('filter-category').value;

    const response = await expenseAPI.getExpenses({
      startDate,
      endDate,
      category,
      page,
      limit: pageLimit,
    });

    if (response.success) {
      currentPage = page;
      renderExpensesTable(response.expenses);
      renderPagination(response.total, response.pages);
    }

    uiUtils.hideLoading(document.getElementById('expenses-loading'));
  } catch (error) {
    console.error('Error loading expenses:', error);
    uiUtils.hideLoading(document.getElementById('expenses-loading'));
  }
}

function renderExpensesTable(expenses) {
  const tbody = document.getElementById('expenses-table');

  if (expenses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No expenses found</td></tr>';
    return;
  }

  tbody.innerHTML = expenses
    .map(expense => `
      <tr>
        <td>${dateUtils.formatDate(expense.date)}</td>
        <td>${expense.description}</td>
        <td><span class="badge badge-primary">${expense.category}</span></td>
        <td><strong>${dateUtils.formatCurrency(expense.amount)}</strong></td>
        <td>${expense.notes ? expense.notes.substring(0, 30) + '...' : '-'}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-secondary btn-small" onclick="editExpense('${expense._id}')">Edit</button>
            <button class="btn btn-danger btn-small" onclick="deleteExpenseConfirm('${expense._id}')">Delete</button>
          </div>
        </td>
      </tr>
    `)
    .join('');
}

function renderPagination(total, pages) {
  const paginationDiv = document.getElementById('pagination');

  if (pages <= 1) {
    paginationDiv.innerHTML = '';
    return;
  }

  let html = '';

  // Previous button
  if (currentPage > 1) {
    html += `<button onclick="loadExpenses(${currentPage - 1})">← Previous</button>`;
  }

  // Page numbers
  for (let i = 1; i <= pages; i++) {
    if (i === currentPage) {
      html += `<button class="active">${i}</button>`;
    } else {
      html += `<button onclick="loadExpenses(${i})">${i}</button>`;
    }
  }

  // Next button
  if (currentPage < pages) {
    html += `<button onclick="loadExpenses(${currentPage + 1})">Next →</button>`;
  }

  paginationDiv.innerHTML = html;
}