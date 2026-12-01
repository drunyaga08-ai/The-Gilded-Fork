const staffUser = JSON.parse(sessionStorage.getItem('staffUser') || '{}');
if (!staffUser.username || staffUser.role !== 'waiter') window.location.href = '/staff/login';
document.getElementById('staffName').textContent = staffUser.display_name || 'Waiter';
document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('staffUser');
  window.location.href = '/staff/login';
});

const MENU = [
  { name: 'Seared Scallops', price: 24 },
  { name: 'Truffle Tagliatelle', price: 28 },
  { name: 'Dry-Aged Ribeye', price: 42 },
  { name: 'Miso Cod', price: 32 },
  { name: 'Wild Mushroom Risotto', price: 26 },
  { name: 'Dark Chocolate Fondant', price: 15 }
];

let waiterCart = [];
const pickerEl = document.getElementById('menuPicker');
const cartEl = document.getElementById('waiterCart');
const totalEl = document.getElementById('waiterTotal');
const totalAmountEl = document.getElementById('waiterTotalAmount');
const submitBtn = document.getElementById('submitOrderBtn');
const successEl = document.getElementById('waiterSuccess');

MENU.forEach(item => {
  const btn = document.createElement('button');
  btn.className = 'btn btn-sm btn-outline';
  btn.style.cssText = 'width:100%;justify-content:space-between;text-align:left;';
  btn.innerHTML = `<span>${item.name}</span><span style="color:var(--accent-3);">$${item.price}</span>`;
  btn.addEventListener('click', () => {
    const existing = waiterCart.find(i => i.name === item.name);
    if (existing) existing.quantity += 1;
    else waiterCart.push({ name: item.name, price: item.price, quantity: 1 });
    renderCart();
  });
  pickerEl.appendChild(btn);
});

function renderCart() {
  if (waiterCart.length === 0) {
    cartEl.innerHTML = '<p style="color:var(--text-muted);font-size:.9rem;">No items yet. Tap dishes to add them.</p>';
    totalEl.style.display = 'none';
    submitBtn.disabled = true;
    return;
  }
  cartEl.innerHTML = '';
  waiterCart.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'cart-item-row';
    row.innerHTML = `
      <div style="flex:1;"><strong>${item.name}</strong></div>
      <div style="display:flex;align-items:center;gap:.5rem;">
        <button class="qty-btn" data-action="dec" data-i="${i}"><i class="fas fa-minus"></i></button>
        <span style="min-width:22px;text-align:center;">${item.quantity}</span>
        <button class="qty-btn" data-action="inc" data-i="${i}"><i class="fas fa-plus"></i></button>
        <button class="remove-btn" data-i="${i}"><i class="fas fa-trash"></i></button>
      </div>
      <strong style="color:var(--accent-3);">$${(item.price * item.quantity).toFixed(2)}</strong>
    `;
    cartEl.appendChild(row);
  });
  cartEl.querySelectorAll('.qty-btn').forEach(b => b.addEventListener('click', e => {
    const i = +e.currentTarget.dataset.i;
    if (e.currentTarget.dataset.action === 'inc') waiterCart[i].quantity += 1;
    else if (waiterCart[i].quantity > 1) waiterCart[i].quantity -= 1;
    else waiterCart.splice(i, 1);
    renderCart();
  }));
  cartEl.querySelectorAll('.remove-btn').forEach(b => b.addEventListener('click', e => {
    waiterCart.splice(+e.currentTarget.dataset.i, 1);
    renderCart();
  }));
  const total = waiterCart.reduce((s, i) => s + i.price * i.quantity, 0) * 1.08;
  totalEl.style.display = 'flex';
  totalAmountEl.textContent = '$' + total.toFixed(2);
  submitBtn.disabled = false;
}

submitBtn.addEventListener('click', async () => {
  const tableNumber = document.getElementById('tableNumber').value;
  const customerName = document.getElementById('customerName').value.trim();
  const allergies = document.getElementById('orderAllergies').value.trim();
  const occasion = document.getElementById('orderOccasion').value.trim();
  if (!tableNumber || !customerName) { alert('Please enter table number and customer name.'); return; }
  if (waiterCart.length === 0) { alert('Add at least one item.'); return; }
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: customerName,
        customer_email: null,
        allergies: allergies || null,
        special_occasion: occasion || null,
        source: 'waiter',
        table_number: parseInt(tableNumber, 10),
        items: waiterCart.map(i => ({ name: i.name, price: i.price, quantity: i.quantity }))
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed');
    document.getElementById('waiterSuccessId').textContent = '#' + data.orderId;
    successEl.style.display = 'block';
    setTimeout(() => successEl.style.display = 'none', 5000);
    waiterCart = [];
    renderCart();
    ['tableNumber','customerName','orderAllergies','orderOccasion'].forEach(id => document.getElementById(id).value = '');
  } catch (err) {
    alert('Error: ' + err.message);
  } finally {
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send to Kitchen';
    submitBtn.disabled = waiterCart.length === 0;
  }
});

renderCart();