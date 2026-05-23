/**
 * EcoTrack - Dashboard Core Orchestrator
 * Restricts unauthenticated access, fetches carbon totals, handles tracker submissions,
 * formats and populates tables, and invokes visual chart updates.
 */

import { API, showToast } from './api.js';
import { renderDashboardCharts } from './charts.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Guard route: redirect to login if no JWT token resides in localStorage
  if (!API.auth.isAuthenticated()) {
    window.location.href = '/login';
    return;
  }

  // 2. Personalize Header with User profile data
  const currentUser = API.auth.getUser();
  if (currentUser) {
    const welcomeTitle = document.getElementById('user-welcome-name');
    if (welcomeTitle) {
      welcomeTitle.textContent = currentUser.name;
    }
    const avatarIcon = document.getElementById('user-avatar-text');
    if (avatarIcon) {
      avatarIcon.textContent = currentUser.name.charAt(0).toUpperCase();
    }
    const userRoleText = document.getElementById('sidebar-user-role-email');
    if (userRoleText) {
      userRoleText.textContent = currentUser.email;
    }
  }

  // 3. Setup tabs to navigate form sections smoothly
  setupFormStepTabs();

  // 4. Initial load of Dashboard Analytics
  loadDashboardData();

  // 5. Submit Daily Emissions Form Handler
  const emissionForm = document.getElementById('emissions-multiplier-form');
  if (emissionForm) {
    emissionForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Gather input values from the individual tabs / sections
      const distance = parseFloat(document.getElementById('input-distance').value) || 0;
      const vehicleType = document.getElementById('select-vehicle').value;
      
      const electricity = parseFloat(document.getElementById('input-electricity').value) || 0;
      
      const fuel = parseFloat(document.getElementById('input-fuel').value) || 0;
      const fuelType = document.getElementById('select-fuel').value;
      
      const waste = parseFloat(document.getElementById('input-waste').value) || 0;

      // Prepare payload
      const activityPayload = {
        distance,
        vehicleType,
        electricity,
        fuel,
        fuelType,
        waste
      };

      const submitBtn = emissionForm.querySelector('button[type="submit"]');

      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Analyzing Footprint...';

        const result = await API.emissions.save(activityPayload);
        showToast(result.message || 'Carbon activity saved!');

        // Refresh calculations and tables
        await loadDashboardData();

        // Reset inputs to zero details
        emissionForm.reset();
        
        // Go back to the first tab (Transport) to keep UI focused
        switchActiveFormTab('transport');

      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save Daily Entry';
      }
    });
  }

  // 6. Sidebar logout button trigger
  const logoutBtn = document.getElementById('sidebar-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      API.auth.logout();
    });
  }

  // 7. Mobile responsive sidebar controls
  const mobileToggle = document.getElementById('btn-mobile-sidebar-toggle');
  const sidebar = document.getElementById('main-app-sidebar');
  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }
});

/**
 * Coordinate form tabs navigation
 */
function setupFormStepTabs() {
  const tabs = document.querySelectorAll('.form-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const selection = tab.dataset.category;
      switchActiveFormTab(selection);
    });
  });
}

function switchActiveFormTab(category) {
  // Update Tab Buttons classes
  document.querySelectorAll('.form-tab-btn').forEach(btn => {
    if (btn.dataset.category === category) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update visible step sections inside the calculator card
  document.querySelectorAll('.form-step-content').forEach(section => {
    if (section.id === `step-${category}`) {
      section.classList.remove('hidden');
    } else {
      section.classList.add('hidden');
    }
  });
}

/**
 * Calls backend API to update Stats Cards, Charts and History Table
 */
async function loadDashboardData() {
  try {
    // Show spinner markers or temporary values
    toggleLoaderStates(true);

    const summary = await API.emissions.getSummary();

    // 1. Populate Numeric Display widgets
    document.getElementById('val-total-co2').textContent = `${summary.total_emissions.toFixed(1)} kg`;
    
    const scoreVal = document.getElementById('val-eco-score');
    scoreVal.textContent = summary.average_eco_score;
    
    // Set appropriate color rating for eco score
    const ratingLabel = document.getElementById('label-eco-rating');
    if (summary.average_eco_score >= 80) {
      ratingLabel.textContent = 'Excellent 🌿';
      ratingLabel.className = 'val-eco-rating badge badge-green';
    } else if (summary.average_eco_score >= 55) {
      ratingLabel.textContent = 'Moderate ⚠️';
      ratingLabel.className = 'val-eco-rating badge badge-yellow';
    } else {
      ratingLabel.textContent = 'Needs Work 🚨';
      ratingLabel.className = 'val-eco-rating badge badge-red';
    }

    // 2. Load Personalized Eco-Suggestions
    const recommendationsContainer = document.getElementById('suggestions-feed');
    if (recommendationsContainer) {
      recommendationsContainer.innerHTML = '';
      summary.suggestions.forEach(tip => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.innerHTML = `
          <div class="suggestion-icon"><span class="text-primary font-bold">✓</span></div>
          <div class="text-xs text-slate-700 leading-normal font-medium">${tip}</div>
        `;
        recommendationsContainer.appendChild(item);
      });
    }

    // 3. Populate Recent History Log table rows
    const tableBody = document.getElementById('history-log-table-rows');
    if (tableBody) {
      tableBody.innerHTML = '';
      if (summary.recent_logs.length === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="6" class="text-center text-slate-400 py-8">
              No entries logged yet. Input your activities in the form above!
            </td>
          </tr>
        `;
      } else {
        summary.recent_logs.forEach(log => {
          const formattedDate = new Date(log.created_at).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });

          const row = document.createElement('tr');
          row.innerHTML = `
            <td class="font-semibold text-slate-800">${formattedDate}</td>
            <td>
              <span class="badge badge-green text-xs font-mono">${(parseFloat(log.transport_co2)||0).toFixed(1)} kg</span>
              <p class="text-[10px] text-slate-400 mt-1">${log.distance} km (${log.vehicle_type})</p>
            </td>
            <td>
              <span class="badge badge-yellow text-xs font-mono">${(parseFloat(log.electricity_co2)||0).toFixed(1)} kg</span>
              <p class="text-[10px] text-slate-400 mt-1">${log.electricity} kWh</p>
            </td>
            <td>
              <span class="badge badge-green text-xs font-mono">${(parseFloat(log.fuel_co2)||0).toFixed(1)} kg</span>
              <p class="text-[10px] text-slate-400 mt-1">${log.fuel} L (${log.fuel_type})</p>
            </td>
            <td>
              <span class="badge badge-red text-xs font-mono">${(parseFloat(log.waste_co2)||0).toFixed(1)} kg</span>
              <p class="text-[10px] text-slate-400 mt-1">${log.waste} kg</p>
            </td>
            <td>
              <div class="flex flex-col items-start">
                <span class="font-bold text-slate-800 text-sm font-sans">${(parseFloat(log.total_co2)||0).toFixed(1)} kg CO₂</span>
                <span class="badge ${log.eco_score >= 80 ? 'badge-green': log.eco_score >= 55 ? 'badge-yellow': 'badge-red'} text-[10px] mt-1 font-mono">Score: ${log.eco_score}</span>
              </div>
            </td>
          `;
          tableBody.appendChild(row);
        });
      }
    }

    // 4. Draw Chart.js graphs dynamically
    renderDashboardCharts(summary.weekly_emissions, summary.category_totals);

  } catch (err) {
    showToast(`Error syncing dashboard metrics: ${err.message}`, 'error');
  } finally {
    toggleLoaderStates(false);
  }
}

function toggleLoaderStates(loading) {
  // Let values display elegantly. Can add a minor spinner if preferred.
}
