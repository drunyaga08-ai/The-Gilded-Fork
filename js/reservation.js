const form = document.getElementById('reservationForm');
const dateInput = document.getElementById('resDate');
if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

const savedEmail = localStorage.getItem('gildedEmail');
if (savedEmail) {
  document.getElementById('resEmail').value = savedEmail;
  loadMyReservations(savedEmail);
}

if (form) form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    customer_name: document.getElementById('resName').value.trim(),
    customer_email: document.getElementById('resEmail').value.trim(),
    reservation_date: document.getElementById('resDate').value,
    reservation_time: document.getElementById('resTime').value + ':00',
    guests: parseInt(document.getElementById('resGuests').value, 10),
    allergies: document.getElementById('resAllergies').value.trim() || null,
    special_occasion: document.getElementById('resOccasion').value.trim() || null,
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
    alert(`Reservation confirmed!\n${payload.customer_name}, table for ${payload.guests} on ${payload.reservation_date} at ${payload.reservation_time}.`);
    localStorage.setItem('gildedEmail', payload.customer_email);
    form.reset();
    document.getElementById('resEmail').value = payload.customer_email;
    loadMyReservations(payload.customer_email);
  } catch (err) {
    alert('Error: ' + err.message);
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
      <div class="data-row" style="flex-direction:column;align-items:flex-start;gap:.3rem;">
        <div style="color:var(--text-light);font-weight:500;">${new Date(r.reservation_date).toLocaleDateString()} · ${r.reservation_time.slice(0,5)} · ${r.guests} guests</div>
        ${r.allergies ? '<div style="color:#e08a7f;font-size:.8rem;"><i class="fas fa-exclamation-triangle"></i> ' + r.allergies + '</div>' : ''}
        ${r.special_occasion ? '<div style="color:var(--accent-3);font-size:.8rem;"><i class="fas fa-star"></i> ' + r.special_occasion + '</div>' : ''}
      </div>
    `).join('');
  } catch (err) { console.warn(err); }
}