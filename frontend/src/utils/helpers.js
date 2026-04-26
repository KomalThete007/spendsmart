// Format currency
export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format date for display
export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

// Get YYYY-MM string for current month
export const currentMonth = () => new Date().toISOString().slice(0, 7);

// Get month label e.g. "April 2025"
export const monthLabel = (monthStr) => {
  const [year, mon] = monthStr.split('-');
  return new Date(year, mon - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
};

// Generate last N months as { value: "2025-04", label: "April 2025" }
export const lastNMonths = (n = 6) => {
  const months = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = d.toISOString().slice(0, 7);
    const label = d.toLocaleString('default', { month: 'long', year: 'numeric' });
    months.push({ value, label });
  }
  return months;
};
