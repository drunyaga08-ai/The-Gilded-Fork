const form = document.getElementById('loginForm');
const errEl = document.getElementById('loginError');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.style.display = 'none';
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';
    try {
      const res = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem('staffUser', JSON.stringify(data.user));
      if (data.user.role === 'kitchen') window.location.href = '/staff/kitchen';
      else if (data.user.role === 'waiter') window.location.href = '/staff/waiter';
      else if (data.user.role === 'manager') window.location.href = '/staff/admin';
    } catch (err) {
      errEl.textContent = err.message;
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign in';
    }
  });
}