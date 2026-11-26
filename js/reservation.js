const form = document.getElementById('reservationForm');

// Set min date = today
const dateInput = document.getElementById('resDate');
dateInput.min = new Date().toISOString().split('T')[0];

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    customer_name: document.getElementById('resName').value.trim(),
    customer_email: document.getElementById('resEmail').value.trim(),
    reservation_date: document.getElementById('resDate').value,
    reservation_time: document.getElementById('resTime').value + ':00',
    guests: parseInt(document.getElementById('resGuests').value, 10),
    notes: document.getElementById('resNotes').value.trim() || null
  };

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Booking...';

  try {
    const res = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed');

    alert(`✨ Reservation confirmed!\n${payload.customer_name}, table for ${payload.guests} on ${payload.reservation_date} at ${payload.reservation_time}.`);
    form.reset();
    loadMyReservations(payload.customer_email);
  } catch (err) {
    alert('❌ ' + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-calendar-check"></i> Confirm reservation';
  }
});

async function loadMyReservations(email) {
  if (!email) return;
  try {
    const res = await fetch('/api/reservations?email=' + encodeURIComponent(email));
    const rows = await res.json();
    if (!rows.length) return;

    const wrap = document.getElementById('myReservations');
    const list = document.getElementById('myReservationsList');
    wrap.style.display = 'block';
    list.innerHTML = rows.slice(0, 5).map(r => `
      <div style="display:flex;justify-content:space-between;padding:.7rem 0;border-bottom:1px solid var(--border-subtle);font-size:.9rem;color:var(--text-muted);">
        <span><i class="fas fa-users" style="color:var(--accent-4);margin-right:.5rem;"></i>${r.guests} guests</span>
        <span style="color:var(--accent-3);">${new Date(r.reservation_date).toLocaleDateString()} · ${r.reservation_time.slice(0,5)}</span>
      </div>
    `).join('');
  } catch (err) { console.warn(err); }
}