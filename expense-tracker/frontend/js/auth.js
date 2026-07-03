// frontend/js/auth.js

document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in
  const token = storage.getToken();
  if (token && window.location.pathname.includes('index.html')) {
    window.location.href = 'dashboard.html';
  }

  if (!token && window.location.pathname.includes('dashboard.html')) {
    window.location.href = 'index.html';
  }

  // Setup event listeners only on auth page
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const toggleRegister = document.getElementById('toggle-to-register');
  const toggleLogin = document.getElementById('toggle-to-login');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  if (toggleRegister) {
    toggleRegister.addEventListener('click', (e) => {
      e.preventDefault();
      toggleForms();
    });
  }

  if (toggleLogin) {
    toggleLogin.addEventListener('click', (e) => {
      e.preventDefault();
      toggleForms();
    });
  }

  // Setup logout button on dashboard
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }
});

function toggleForms() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const loginToggleText = document.getElementById('login-toggle-text');
  const registerToggleText = document.getElementById('register-toggle-text');

  if (loginForm.style.display === 'none') {
    loginForm.style.display = 'flex';
    registerForm.style.display = 'none';
    loginToggleText.style.display = 'block';
    registerToggleText.style.display = 'none';
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'flex';
    loginToggleText.style.display = 'none';
    registerToggleText.style.display = 'block';
  }

  // Clear errors
  document.getElementById('login-error').textContent = '';
  document.getElementById('register-error').textContent = '';
}

async function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errorElement = document.getElementById('login-error');

  try {
    uiUtils.clearError(errorElement);

    const response = await authAPI.login(email, password);

    if (response.success) {
      // Store token and user
      storage.setToken(response.token);
      storage.setUser(response.user);

      // Redirect to dashboard
      window.location.href = 'dashboard.html';
    }
  } catch (error) {
    uiUtils.showError(errorElement, error.message);
  }
}

async function handleRegister(e) {
  e.preventDefault();

  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const confirmPassword = document.getElementById('register-confirm').value;
  const errorElement = document.getElementById('register-error');

  try {
    uiUtils.clearError(errorElement);

    // Client-side validation
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    const response = await authAPI.register(name, email, password, confirmPassword);

    if (response.success) {
      // Store token and user
      storage.setToken(response.token);
      storage.setUser(response.user);

      // Redirect to dashboard
      window.location.href = 'dashboard.html';
    }
  } catch (error) {
    uiUtils.showError(errorElement, error.message);
  }
}

function handleLogout() {
  // Clear stored data
  storage.removeToken();
  storage.removeUser();

  // Redirect to login
  window.location.href = 'index.html';
}