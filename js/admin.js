const staffUser = JSON.parse(sessionStorage.getItem('staffUser') || '{}');
if (!staffUser.username || staffUser.role !== 'manager') window.location.href = '/staff/login';
document.getElementById('staffName').textContent = staffUser.display_name || 'Admin';
document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('staffUser');
  window.location.href = '/staff/login';
});

async function loadStats() {
  try {
    const res = await fetch('/api/admin/stats');
    const s = await res.json();
    document.getElementById('kpiRow').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Revenue · Week</div><div class="kpi-value">$${s.week.revenue.toFixed(2)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Revenue · Month</div><div class="kpi-value">$${s.month.revenue.toFixed(2)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Orders · Week</div><div class="kpi-value">${s.week.orders}</div></div>
      <div class="kpi-card"><div class="kpi-label">Reservations · Week</div><div class="kpi-value">${s.reservationsThisWeek}</div></div>
      <div class="kpi-card"><div class="kpi-label">Pending Orders</div><div class="kpi-value">${s.pendingOrders}</div></div>
      <div class="kpi-card"><div class="kpi-label">Staff</div><div class="kpi-value">${s.totalStaff}</div></div>
    `;
  } catch (err) { console.error(err); }
}

async function loadRecentOrders() {
  try {
    const res = await fetch('/api/admin/recent-orders');
    const rows = await res.json();
    if (!rows.length) return document.getElementById('recentOrders').innerHTML = '<p style="color:var(--text-muted);">No orders yet.</p>';
    document.getElementById('recentOrders').innerHTML = rows.map(o => `
      <div class="data-row"><span><strong>#${o.id}</strong> ${o.customer_name} <em style="font-size:.7rem;">(${o.source})</em></span><span>$${Number(o.total).toFixed(2)} · ${o.status}</span></div>
    `).join('');
  } catch (err) { console.error(err); }
}

async function loadRecentReservations() {
  try {
    const res = await fetch('/api/admin/recent-reservations');
    const rows = await res.json();
    if (!rows.length) return document.getElementById('recentReservations').innerHTML = '<p style="color:var(--text-muted);">No reservations yet.</p>';
    document.getElementById('recentReservations').innerHTML = rows.map(r => `
      <div class="data-row"><span><strong>${r.customer_name}</strong> · ${r.guests} guests</span><span>${r.reservation_date} ${r.reservation_time.slice(0,5)}</span></div>
    `).join('');
  } catch (err) { console.error(err); }
}

async function loadMessages() {
  try {
    const res = await fetch('/api/contact');
    const rows = await res.json();
    if (!rows.length) return document.getElementById('messagesList').innerHTML = '<p style="color:var(--text-muted);">No messages yet.</p>';
    document.getElementById('messagesList').innerHTML = rows.slice(0, 10).map(m => `
      <div class="data-row" style="flex-direction:column;align-items:flex-start;gap:.3rem;">
        <div><strong>${m.sender_name}</strong> ${m.sender_email ? '· ' + m.sender_email : ''} ${m.sender_phone ? '· ' + m.sender_phone : ''}</div>
        <div style="font-size:.85rem;">${m.subject ? '<em>' + m.subject + '</em> — ' : ''}${m.body}</div>
        <div style="font-size:.7rem;color:var(--accent-3);">${m.status} · ${new Date(m.created_at).toLocaleString()}</div>
      </div>
    `).join('');
  } catch (err) { console.error(err); }
}

let weekStart = new Date();
weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1);

async function loadStaffOptions() {
  try {
    const res = await fetch('/api/schedule/staff');
    const staff = await res.json();
    document.getElementById('shiftStaff').innerHTML = staff.map(s => `<option value="${s.id}">${s.display_name} (${s.role})</option>`).join('');
  } catch (err) { console.error(err); }
}

async function loadSchedule() {
  try {
    const start = weekStart.toISOString().split('T')[0];
    document.getElementById('weekLabel').textContent = 'Week of ' + start;
    const res = await fetch('/api/schedule/week?start=' + start);
    const shifts = await res.json();
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart); d.setDate(d.getDate() + i);
      days.push(d);
    }
    document.getElementById('scheduleTable').innerHTML = `<div class="schedule-grid">${days.map(d => {
      const iso = d.toISOString().split('T')[0];
      const dayShifts = shifts.filter(s => s.shift_date === iso);
      return `<div class="schedule-day">
        <div class="day-name">${d.toLocaleDateString('en', {weekday:'short'})} ${d.getDate()}</div>
        ${dayShifts.map(s => `<div class="shift-block"><strong>${s.display_name}</strong><span>${s.start_time.slice(0,5)}–${s.end_time.slice(0,5)}</span></div>`).join('') || '<div style="color:var(--text-muted);font-size:.7rem;">—</div>'}
      </div>`;
    }).join('')}</div>`;
  } catch (err) { console.error(err); }
}

document.getElementById('prevWeek').addEventListener('click', () => { weekStart.setDate(weekStart.getDate() - 7); loadSchedule(); });
document.getElementById('nextWeek').addEventListener('click', () => { weekStart.setDate(weekStart.getDate() + 7); loadSchedule(); });
document.getElementById('addShiftBtn').addEventListener('click', () => {
  const f = document.getElementById('addShiftForm');
  f.style.display = f.style.display === 'none' ? 'block' : 'none';
});
document.getElementById('saveShiftBtn').addEventListener('click', async () => {
  try {
    await fetch('/api/schedule/shift', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        staff_id: parseInt(document.getElementById('shiftStaff').value),
        shift_date: document.getElementById('shiftDate').value,
        start_time: document.getElementById('shiftStart').value + ':00',
        end_time: document.getElementById('shiftEnd').value + ':00',
        role: document.getElementById('shiftRole').value
      })
    });
    document.getElementById('addShiftForm').style.display = 'none';
    loadSchedule();
  } catch (err) { alert('Error: ' + err.message); }
});

loadStats();
loadRecentOrders();
loadRecentReservations();
loadMessages();
loadStaffOptions();
loadSchedule();
setInterval(loadStats, 30000);