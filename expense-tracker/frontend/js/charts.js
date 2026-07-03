// frontend/js/charts.js

let categoryChart = null;
let reportChart = null;

async function renderCategoryChart() {
  try {
    const response = await expenseAPI.getStats();

    if (response.success && response.stats.categoryBreakdown) {
      const breakdown = response.stats.categoryBreakdown;
      const labels = Object.keys(breakdown);
      const data = Object.values(breakdown);

      const ctx = document.getElementById('chart-category');
      if (!ctx) return;

      // Destroy existing chart
      if (categoryChart) {
        categoryChart.destroy();
      }

      categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            {
              data,
              backgroundColor: [
                '#FF6384',
                '#36A2EB',
                '#FFCE56',
                '#4BC0C0',
                '#9966FF',
                '#FF9F40',
                '#C9CBCF',
              ],
              borderColor: 'var(--bg-primary)',
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 15,
                font: { size: 13 },
                color: 'var(--text-primary)',
              },
            },
          },
        },
      });
    }
  } catch (error) {
    console.error('Error rendering category chart:', error);
  }
}

function renderReportChart(categoryBreakdown) {
  try {
    const labels = Object.keys(categoryBreakdown);
    const data = Object.values(categoryBreakdown);

    const ctx = document.getElementById('chart-category-report');
    if (!ctx) return;

    // Destroy existing chart
    if (reportChart) {
      reportChart.destroy();
    }

    reportChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Spending',
            data,
            backgroundColor: '#4CAF50',
            borderColor: '#45a049',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        indexAxis: 'y',
        plugins: {
          legend: {
            labels: {
              color: 'var(--text-primary)',
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: 'var(--text-primary)',
            },
            grid: {
              color: 'var(--border-color)',
            },
          },
          y: {
            ticks: {
              color: 'var(--text-primary)',
            },
            grid: {
              color: 'var(--border-color)',
            },
          },
        },
      },
    });
  } catch (error) {
    console.error('Error rendering report chart:', error);
  }
}