const MENU = {
  starters: [
    { name:'Tomato Bruschetta', price:9, ingredients:'grilled sourdough, heirloom tomatoes, basil, garlic, olive oil', tag:'vegetarian' },
    { name:'Roasted Garlic Soup', price:11, ingredients:'roasted garlic, cream, thyme, croutons, chives', tag:'vegetarian' },
    { name:'Marinated Olives', price:7, ingredients:'mixed olives, rosemary, orange zest, chili flakes', tag:'vegan' },
    { name:'Warm Focaccia', price:8, ingredients:'rosemary focaccia, olive oil, balsamic, sea salt', tag:'vegetarian' }
  ],
  appetizers: [
    { name:'Seared Scallops', price:24, ingredients:'Hokkaido scallops, cauliflower puree, brown butter, crispy capers', tag:'signature' },
    { name:'Beef Tartare', price:19, ingredients:'hand-cut beef, capers, shallots, egg yolk, mustard, toast points', tag:'signature' },
    { name:'Beef Carpaccio', price:18, ingredients:'thin-sliced beef, arugula, parmigiano, lemon, truffle oil', tag:'gluten-free' },
    { name:'Crispy Calamari', price:15, ingredients:'calamari, lemon aioli, chili, parsley', tag:'' }
  ],
  entrees: [
    { name:'Dry-Aged Ribeye', price:42, ingredients:'45-day aged ribeye, bone marrow butter, roasted shallots, watercress', tag:"chef's pick" },
    { name:'Miso Cod', price:32, ingredients:'black cod, saikyo miso, pickled ginger, shiso', tag:'gluten-free' },
    { name:'Wild Mushroom Risotto', price:26, ingredients:'carnaroli rice, porcini, chanterelles, mascarpone, thyme', tag:'vegetarian' },
    { name:'Herb-Crusted Lamb', price:38, ingredients:'rack of lamb, herb crust, root vegetables, red wine reduction', tag:'' },
    { name:'Duck a l\'Orange', price:36, ingredients:'pan-seared duck breast, orange gastrique, parsnip puree', tag:'signature' },
    { name:'Truffle Tagliatelle', price:28, ingredients:'fresh egg pasta, black truffle, parmigiano reggiano, chives', tag:'vegetarian' }
  ],
  desserts: [
    { name:'Dark Chocolate Fondant', price:15, ingredients:'70% Valrhona chocolate, salted caramel core, vanilla ice cream', tag:'signature' },
    { name:'Classic Tiramisu', price:12, ingredients:'espresso-soaked ladyfingers, mascarpone, cocoa, marsala', tag:'vegetarian' },
    { name:'Vanilla Panna Cotta', price:11, ingredients:'vanilla bean cream, berry compote, mint', tag:'gluten-free' },
    { name:'Seasonal Sorbet', price:9, ingredients:'fresh fruit sorbet, seasonal garnish', tag:'vegan' }
  ]
};

const menuSection = document.getElementById('menuSection');
const catButtons = document.querySelectorAll('.cat-btn');

function renderCategory(cat) {
  const dishes = MENU[cat] || [];
  menuSection.innerHTML = dishes.map(d => `
    <div class="dish-card">
      <div class="dish-head">
        <h3>${d.name}</h3>
        <span class="dish-price">$${d.price}</span>
      </div>
      <p class="dish-ingredients">${d.ingredients}</p>
      ${d.tag ? `<span class="dish-tag">${d.tag}</span>` : '<div style="height:1.6rem;"></div>'}
      <button class="btn btn-sm" data-name="${d.name}" data-price="${d.price}">
        <i class="fas fa-plus"></i> Add to order
      </button>
    </div>
  `).join('');

  menuSection.querySelectorAll('button[data-name]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cart = getCart();
      const name = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      const existing = cart.find(i => i.name === name);
      if (existing) existing.quantity += 1;
      else cart.push({ name, price, quantity: 1 });
      saveCart(cart);
      const html = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-check"></i> Added';
      setTimeout(() => btn.innerHTML = html, 800);
    });
  });
}

catButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    catButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCategory(btn.dataset.cat);
  });
});

renderCategory('starters');