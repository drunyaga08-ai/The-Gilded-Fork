// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('show'));
}

// Helpers shared across pages
const TAX_RATE = 0.08;

function formatMoney(n) { return '$' + Number(n).toFixed(2); }

// Load cart from localStorage
function getCart() {
  return JSON.parse(localStorage.getItem('gildedCart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('gildedCart', JSON.stringify(cart));
}

function getCartTotals(cart) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * TAX_RATE;
  return { subtotal, tax, total: subtotal + tax };
}