const staffUser = JSON.parse(sessionStorage.getItem('staffUser') || '{}');
if (!staffUser.username || staffUser.role !== 'kitchen') window.location.href = '/staff/login';
const nameEl = document.getElementById('staffName');
if (nameEl) nameEl.textContent = staffUser.display_name || 'Kitchen';
document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('staffUser');
  window.location.href = '/staff/login';
});
const orderListEl = document.getElementById('orderList');
async function loadOrders() {
  try {
    const res = await fetch('/api/kitchen/orders');
    const orders = await res.json();
    if (!orders.length) {
      orderListEl.innerHTML = '<div class="empty-state"><i class="fas fa-utensils"></i><h3>No pending orders</h3><p>New orders will appear here automatically.</p></div>';
      return;
    }
    orderListEl.innerHTML = orders.map(o => {
      const isPreparing = o.status === 'preparing';
      const time = new Date(o.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
      const sourceBadge = o.source === 'waiter'
        ? `<span class="badge waiter">Waiter · Table ${o.table_number || '?'}</span>`
        : '<span class="badge customer">Customer</span>';
      const allergyBox = o.allergies ? `<div class="alert-box alert-allergy"><strong>ALLERGY:</strong> ${o.allergies}</div>` : '';
      const occasionBox = o.special_occasion ? `<div class="alert-box alert-occasion"><strong>SPECIAL:</strong> ${o.special_occasion}</div>` : '';
      const items = o.items.map(i => `<div class="item-line"><span>${i.quantity} × ${i.item_name}</span></div>`).join('');
      const actions = isPreparing
        ? `<button class="btn btn-sm" data-id="${o.id}" data-action="complete"><i class="fas fa-check"></i> Mark Served</button>`
        : `<button class="btn btn-sm" data-id="${o.id}" data-action="start"><i class="fas fa-fire"></i> Start Cooking</button>`;
      return `<div class="kitchen-card ${isPreparing ? 'preparing' : ''}">
        <div class="order-head"><div><span class="order-id">Order #${o.id}</span> <span class="badge ${o.status}">${o.status}</span></div><div>${sourceBadge}</div></div>
        <div class="order-meta"><strong>${o.customer_name}</strong> · ${time} · $${Number(o.total).toFixed(2)}</div>
        <div class="items-list">${items}</div>
        ${allergyBox}${occasionBox}
        <div class="action-row">${actions}</div>
      </div>`;
    }).join('');
    orderListEl.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const newStatus = btn.dataset.action === 'start' ? 'preparing' : 'completed';
        btn.disabled = true;
        try {
          await fetch(`/api/kitchen/orders/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
          });
          loadOrders();
        } catch (err) { alert('Error: ' + err.message); btn.disabled = false; }
      });
    });
  } catch (err) {
    orderListEl.innerHTML = '<p style="color:var(--accent-2);text-align:center;padding:2rem;">Failed to load orders: ' + err.message + '</p>';
  }
}
loadOrders();
setInterval(loadOrders, 5000);