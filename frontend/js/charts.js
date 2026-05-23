/**
 * EcoTrack - Analytics Charts Controller
 * Renders and dynamically updates Chart.js graphs on the Dashboard.
 */

let weeklyChartInstance = null;
let categoryChartInstance = null;

// Initialize & Update Dashboard Visual Analytics
export function renderDashboardCharts(weeklyData = [], categoryTotals = {}) {
  // Chart.js requires rendering configurations to be clean and destroyed before re-rendering
  destroyExistingCharts();

  // 1. Prepare Category (Distribution) Doughnut / Pie Chart
  const categoryCtx = document.getElementById('categoryChart')?.getContext('2d');
  if (categoryCtx) {
    const hasValues = Object.values(categoryTotals).some(val => val > 0);
    const dataValues = hasValues 
      ? [categoryTotals.transport || 0, categoryTotals.electricity || 0, categoryTotals.fuel || 0, categoryTotals.waste || 0]
      : [0.1, 0.1, 0.1, 0.1]; // default dummy placeholder so chart displays nicely if no entries exist yet

    const displayColors = [
      '#10b981', // Emerald for Transport
      '#60a5fa', // Blue for Electricity
      '#fbbf24', // Amber for Heating/Fuel
      '#f87171'  // Red for Material Waste
    ];

    categoryChartInstance = new Chart(categoryCtx, {
      type: 'doughnut',
      data: {
        labels: ['Transport', 'Electricity', 'Fuel/Gas', 'Waste'],
        datasets: [{
          data: dataValues,
          backgroundColor: displayColors,
          borderWidth: 2,
          borderColor: '#ffffff',
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              padding: 15,
              font: {
                family: 'Inter',
                size: 12
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                if (!hasValues) {
                  return 'No carbon logged yet';
                }
                const label = context.label || '';
                const value = context.parsed;
                return `${label}: ${value.toFixed(2)} kg CO₂`;
              }
            }
          }
        },
        cutout: '70%' // makes it a modern elegant ring
      }
    });
  }

  // 2. Prepare Weekly Emissions Bar Chart
  const weeklyCtx = document.getElementById('weeklyChart')?.getContext('2d');
  if (weeklyCtx) {
    // Fill in last 7 days. If empty, fill with placeholder weekdays so it doesn't look blank
    const labels = weeklyData.length > 0 ? weeklyData.map(d => `${d.day} (${d.date})`) : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const barData = weeklyData.length > 0 ? weeklyData.map(d => d.total) : [0, 0, 0, 0, 0, 0, 0];

    weeklyChartInstance = new Chart(weeklyCtx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'CO₂ Emissions (kg)',
          data: barData,
          backgroundColor: 'rgba(16, 185, 129, 0.8)',
          hoverBackgroundColor: '#10b981',
          borderColor: '#10b981',
          borderWidth: 0,
          borderRadius: 8,
          barPercentage: 0.55
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // hide redundant legend
          },
          tooltip: {
            padding: 12,
            titleFont: { family: 'Space Grotesk', size: 14, weight: 'bold' },
            bodyFont: { family: 'Inter', size: 13 }
          }
        },
        scales: {
          y: {
            grid: {
              color: 'rgba(16, 185, 129, 0.05)',
              drawBorder: false
            },
            ticks: {
              font: { family: 'Inter', size: 11 },
              callback: function(value) {
                return value + ' kg';
              }
            },
            beginAtZero: true
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              font: { family: 'Inter', size: 11 }
            }
          }
        }
      }
    });
  }
}

// Memory Cleanup to prevent Chart.js overlapping canvas exceptions
export function destroyExistingCharts() {
  if (weeklyChartInstance) {
    weeklyChartInstance.destroy();
    weeklyChartInstance = null;
  }
  if (categoryChartInstance) {
    categoryChartInstance.destroy();
    categoryChartInstance = null;
  }
}
