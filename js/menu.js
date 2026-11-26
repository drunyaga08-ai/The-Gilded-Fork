const MENU = [
  { name: 'Seared scallops',       price: 24, desc: 'Hokkaido scallops, cauliflower purée, brown butter.', tag: 'signature' },
  { name: 'Truffle tagliatelle',   price: 28, desc: 'Fresh egg pasta, black truffle, parmigiano.',           tag: 'vegetarian' },
  { name: 'Dry-aged ribeye',       price: 42, desc: '45-day aged ribeye, bone marrow butter.',               tag: "chef's pick" },
  { name: 'Miso cod',              price: 32, desc: 'Black cod, saikyo miso, pickled ginger.',               tag: 'gluten-free' },
  { name: 'Wild mushroom risotto', price: 26, desc: 'Carnaroli rice, porcini, chanterelles, mascarpone.',    tag: 'vegetarian' },
  { name: 'Dark chocolate fondant',price: 15, desc: '70% Valrhona, salted caramel, vanilla ice cream.',      tag: 'dessert' }
];

const grid = document.getElementById('menuGrid');
MENU.forEach(item => {
  const div = document.createElement('div');
  div.className = 'card';
  div.innerHTML = `
    <div class="menu-item-header">
      <h3>${item.name}</h3>
      <span class="price">$${item.price}</span>
    </div>
    <p style="color:var(--text-muted);margin-bottom:1rem;">${item.desc}</p>
    <span class="tag">${item.tag}</span><br>
    <button class="btn btn-sm" style="margin-top:1rem;">
      <i class="fas fa-plus"></i> Add to order
    </button>
  `;
  div.querySelector('button').addEventListener('click', (e) => {
    const cart = getCart();
    const existing = cart.find(i => i.name === item.name);
    if (existing) existing.quantity += 1;
    else cart.push({ name: item.name, price: item.price, quantity: 1 });
    saveCart(cart);
    const btn = e.currentTarget;
    btn.innerHTML = '<i class="fas fa-check"></i> Added';
    setTimeout(() => (btn.innerHTML = '<i class="fas fa-plus"></i> Add to order'), 800);
  });
  grid.appendChild(div);
});