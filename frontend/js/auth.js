/**
 * EcoTrack - Frontend Authentication Handler
 * Intercepts submission on Auth forms, manages token loading, and redirects authenticated users.
 */

import { API, showToast } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Guard page checks
  const isAuthPage = window.location.pathname.includes('login') || window.location.pathname.includes('signup') || window.location.pathname === '/';
  
  if (isAuthPage && API.auth.isAuthenticated()) {
    // If user is already logged in, skip the entrance pages and navigate straight to the controller
    window.location.href = '/dashboard';
    return;
  }

  // 2. Handle login form submission
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const emailInput = document.getElementById('email').value.trim();
      const passwordInput = document.getElementById('password').value;
      const submitBtn = loginForm.querySelector('button[type="submit"]');

      if (!emailInput || !passwordInput) {
        showToast('Please enter both email and password.', 'error');
        return;
      }

      try {
        // Disable button to prevent double-submit
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Connecting...';

        const result = await API.auth.login(emailInput, passwordInput);
        showToast(result.message || 'Logged in successfully!');
        
        // Wait briefly for the toast to be readable
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1000);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Sign In';
        showToast(err.message, 'error');
      }
    });
  }

  // 3. Handle signup form submission
  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('name').value.trim();
      const emailInput = document.getElementById('email').value.trim();
      const passwordInput = document.getElementById('password').value;
      const confirmPasswordInput = document.getElementById('confirm-password').value;
      const submitBtn = signupForm.querySelector('button[type="submit"]');

      // Validation
      if (!nameInput || !emailInput || !passwordInput || !confirmPasswordInput) {
        showToast('Please enter all required fields.', 'error');
        return;
      }

      if (passwordInput.length < 6) {
        showToast('Password must be at least 6 characters.', 'error');
        return;
      }

      if (passwordInput !== confirmPasswordInput) {
        showToast('Passwords do not match.', 'error');
        return;
      }

      try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Registering...';

        const result = await API.auth.signup(nameInput, emailInput, passwordInput);
        showToast(result.message || 'Account created successfully!');

        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1000);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Create Account';
        showToast(err.message, 'error');
      }
    });
  }
});
