const cartItemsEl = document.getElementById('cartItems');
const receiptLinesEl = document.getElementById('receiptLines');
const receiptTotalEl = document.getElementById('receiptTotal');
const totalAmountEl = document.getElementById('totalAmount');
const checkoutBtn = document.getElementById('checkoutBtn');
const orderSuccess = document.getElementById('orderSuccess');

function renderOrder() {
  const cart = getCart();
  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p style="color:var(--text-muted);padding:1rem 0;">Your cart is empty. <a href="/menu" style="color:var(--accent-3)">Go to menu</a>.</p>';
    receiptLinesEl.innerHTML = '<p style="color:var(--text-muted);font-size:.9rem;">No items yet.</p>';
    receiptTotalEl.style.display = 'none';
    checkoutBtn.disabled = true;
    return;
  }
  cartItemsEl.innerHTML = '';
  cart.forEach((item, i) => {
    const row = document.createElement('div');
    row.className = 'cart-item-row';
    row.innerHTML = `
      <div style="flex:1;">
        <strong>${item.name}</strong>
        <div style="font-size:.8rem;color:var(--text-muted);">${formatMoney(item.price)} each</div>
      </div>
      <div style="display:flex;align-items:center;gap:.5rem;">
        <button class="qty-btn" data-action="dec" data-i="${i}"><i class="fas fa-minus"></i></button>
        <span style="min-width:22px;text-align:center;">${item.quantity}</span>
        <button class="qty-btn" data-action="inc" data-i="${i}"><i class="fas fa-plus"></i></button>
        <button class="remove-btn" data-i="${i}"><i class="fas fa-trash"></i></button>
      </div>
      <strong style="color:var(--accent-3);">${formatMoney(item.price * item.quantity)}</strong>
    `;
    cartItemsEl.appendChild(row);
  });
  cartItemsEl.querySelectorAll('.qty-btn').forEach(b => b.addEventListener('click', e => {
    const i = +e.currentTarget.dataset.i;
    const c = getCart();
    if (e.currentTarget.dataset.action === 'inc') c[i].quantity += 1;
    else if (c[i].quantity > 1) c[i].quantity -= 1;
    else c.splice(i, 1);
    saveCart(c); renderOrder();
  }));
  cartItemsEl.querySelectorAll('.remove-btn').forEach(b => b.addEventListener('click', e => {
    const c = getCart();
    c.splice(+e.currentTarget.dataset.i, 1);
    saveCart(c); renderOrder();
  }));
  const { subtotal, tax, total } = getCartTotals(cart);
  receiptLinesEl.innerHTML = '';
  cart.forEach(item => {
    const line = document.createElement('div');
    line.className = 'receipt-line';
    line.innerHTML = `<span>${item.quantity} × ${item.name}</span><span>${formatMoney(item.price * item.quantity)}</span>`;
    receiptLinesEl.appendChild(line);
  });
  const sub = document.createElement('div');
  sub.className = 'receipt-line';
  sub.style.cssText = 'border-top:1px dashed var(--border-subtle);padding-top:.8rem;margin-top:.8rem;';
  sub.innerHTML = `<span>Subtotal</span><span>${formatMoney(subtotal)}</span>`;
  receiptLinesEl.appendChild(sub);
  const taxL = document.createElement('div');
  taxL.className = 'receipt-line';
  taxL.innerHTML = `<span>Tax (8%)</span><span>${formatMoney(tax)}</span>`;
  receiptLinesEl.appendChild(taxL);
  receiptTotalEl.style.display = 'flex';
  totalAmountEl.textContent = formatMoney(total);
  checkoutBtn.disabled = false;
}

checkoutBtn.addEventListener('click', async () => {
  const cart = getCart();
  const name = document.getElementById('custName').value.trim();
  const email = document.getElementById('custEmail').value.trim();
  const allergies = document.getElementById('custAllergies').value.trim();
  const occasion = document.getElementById('custOccasion').value.trim();
  if (!name) { alert('Please enter your name.'); return; }
  checkoutBtn.disabled = true;
  checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Placing...';
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: name,
        customer_email: email || null,
        allergies: allergies || null,
        special_occasion: occasion || null,
        source: 'customer',
        items: cart.map(i => ({ name: i.name, price: i.price, quantity: i.quantity }))
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed');
    localStorage.removeItem('gildedCart');
    renderOrder();
    document.getElementById('successOrderId').textContent = '#' + data.orderId;
    document.getElementById('successTotal').textContent = formatMoney(data.total);
    orderSuccess.style.display = 'block';
    checkoutBtn.innerHTML = '<i class="fas fa-check-circle"></i> Place order';
    checkoutBtn.disabled = true;
    ['custName','custEmail','custAllergies','custOccasion'].forEach(id => document.getElementById(id).value = '');
  } catch (err) {
    alert('Error: ' + err.message);
    checkoutBtn.disabled = false;
    checkoutBtn.innerHTML = '<i class="fas fa-check-circle"></i> Place order';
  }
});

renderOrder();