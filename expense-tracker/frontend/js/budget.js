// frontend/js/budget.js

async function loadBudgets() {
  try {
    uiUtils.showLoading(document.getElementById('budgets-loading'));

    const response = await budgetAPI.getBudgets();

    if (response.success) {
      renderBudgetsList(response.budgets);
      uiUtils.hideLoading(document.getElementById('budgets-loading'));
    }
  } catch (error) {
    console.error('Error loading budgets:', error);
    uiUtils.hideLoading(document.getElementById('budgets-loading'));
  }
}

function renderBudgetsList(budgets) {
  const budgetsList = document.getElementById('budgets-list');

  if (budgets.length === 0) {
    budgetsList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">💰</div>
        <p>No budgets set. Create one to get started!</p>
      </div>
    `;
    return;
  }

  budgetsList.innerHTML = budgets
    .map(budget => {
      const percentage = (budget.spent / budget.amount) * 100;
      const statusClass = percentage > 100 ? 'danger' : percentage > 80 ? 'warning' : 'primary';

      return `
        <div class="section" style="margin-bottom: 15px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <h3>${budget.category}</h3>
            <div>
              <span>${dateUtils.formatCurrency(budget.spent)} / ${dateUtils.formatCurrency(budget.amount)}</span>
              <button class="btn btn-danger btn-small" style="margin-left: 10px;" onclick="deleteBudget('${budget._id}')">Delete</button>
            </div>
          </div>

          <div class="progress-container">
            <div class="progress-label">
              <span>Progress</span>
              <span>${Math.min(percentage, 100).toFixed(0)}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill ${statusClass}" style="width: ${Math.min(percentage, 100)}%"></div>
            </div>
          </div>

          ${
            percentage > 100
              ? `<p style="color: var(--danger-color); font-size: 12px; margin-top: 8px;">⚠️ Budget exceeded by ${dateUtils.formatCurrency(budget.spent - budget.amount)}</p>`
              : percentage > 80
              ? `<p style="color: var(--warning-color); font-size: 12px; margin-top: 8px;">⚡ Only ${dateUtils.formatCurrency(budget.remaining)} remaining</p>`
              : ''
          }
        </div>
      `;
    })
    .join('');
}

async function deleteBudget(id) {
  if (confirm('Are you sure you want to delete this budget?')) {
    try {
      const response = await budgetAPI.deleteBudget(id);

      if (response.success) {
        loadBudgets();
      }
    } catch (error) {
      alert('Error deleting budget: ' + error.message);
    }
  }
}