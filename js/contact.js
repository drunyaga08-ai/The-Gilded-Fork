const form = document.getElementById('contactForm');
const status = document.getElementById('contactStatus');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_name: document.getElementById('cName').value.trim(),
          sender_email: document.getElementById('cEmail').value.trim() || null,
          sender_phone: document.getElementById('cPhone').value.trim() || null,
          subject: document.getElementById('cSubject').value.trim() || null,
          body: document.getElementById('cBody').value.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      status.style.display = 'block';
      status.style.color = 'var(--accent-4)';
      status.textContent = 'Message sent to front desk. We will reply shortly.';
      form.reset();
    } catch (err) {
      status.style.display = 'block';
      status.style.color = 'var(--accent-2)';
      status.textContent = 'Error: ' + err.message;
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send to front desk';
    }
  });
}