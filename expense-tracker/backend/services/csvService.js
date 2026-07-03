// backend/services/csvService.js
class CSVService {
  static generateCSV(expenses) {
    let csv = 'Date,Description,Amount,Category,Notes\n';

    expenses.forEach((expense) => {
      const date = expense.date.toISOString().split('T')[0];
      const description = `"${expense.description.replace(/"/g, '""')}"`;
      const notes = `"${(expense.notes || '').replace(/"/g, '""')}"`;
      csv += `${date},${description},${expense.amount},${expense.category},${notes}\n`;
    });

    return csv;
  }

  static downloadCSV(csv, filename = 'expenses.csv') {
    return {
      content: csv,
      filename,
      contentType: 'text/csv',
    };
  }
}

module.exports = CSVService;