const menuData = [
  { id: 1, name: "Margherita Pizza", price: 249, image: "images/pizza.jpg" },
  { id: 2, name: "Veggie Burger", price: 159, image: "images/burger.jpg" },
  { id: 3, name: "Paneer Butter Masala", price: 199, image: "images/paneer.jpg" },
  { id: 4, name: "Chicken Biryani", price: 289, image: "images/biryani.jpg" },
  { id: 5, name: "Caesar Salad", price: 129, image: "images/salad.jpg" },
  { id: 6, name: "Chocolate Brownie", price: 99, image: "images/brownie.jpg" },
  { id: 7, name: "Masala Dosa", price: 119, image: "images/dosa.jpg" }
];

let cart = [];

function saveCart() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem('cart', JSON.stringify(cart));
  } catch (e) {
    // ignore
  }
}

function loadCart() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem('cart');
      if (raw) cart = JSON.parse(raw);
    }
  } catch (e) {
    cart = [];
  }
}

function renderMenu() {
  const menuList = document.getElementById('menuList');
  menuList.innerHTML = '';
  menuData.forEach(item => {
    const card = document.createElement('div');
    card.className = 'col-md-4';
    card.innerHTML = `
      <div class="card h-100">
        <img src="${item.image}" class="card-img-top" alt="${item.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${item.name}</h5>
          <p class="mt-auto fw-bold text-success">₹${item.price}</p>
          <button class="btn btn-sm btn-primary mt-2" onclick="addToCart(${item.id})">Add to Cart</button>
        </div>
      </div>`;
    menuList.appendChild(card);
  });
}

function addToCart(id) {
  const item = menuData.find(m => m.id === id);
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...item, qty: 1 });
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  renderCart();
}

function updateQty(id, qty) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  const n = parseInt(qty, 10);
  item.qty = isNaN(n) || n < 1 ? 1 : n;
  saveCart();
  renderCart();
}

function incrementQty(id) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += 1;
  saveCart();
  renderCart();
}

function decrementQty(id) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty - 1);
  saveCart();
  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const total = document.getElementById('cartTotal');
  cartItems.innerHTML = '';
  let totalPrice = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="text-muted">Cart is empty</p>';
  } else {
    cart.forEach(item => {
      totalPrice += item.qty * item.price;
      const div = document.createElement('div');
      div.className = 'cart-item mb-2';
      div.innerHTML = `
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <strong>${item.name}</strong>
            <div class="small text-muted">₹${item.price} each</div>
          </div>
          <div class="d-flex align-items-center">
            <div class="input-group input-group-sm me-2" style="width:120px">
              <button class="btn btn-outline-secondary" type="button" onclick="decrementQty(${item.id})">-</button>
              <input type="number" min="1" value="${item.qty}" onchange="updateQty(${item.id}, this.value)" class="form-control text-center" style="max-width:60px">
              <button class="btn btn-outline-secondary" type="button" onclick="incrementQty(${item.id})">+</button>
            </div>
            <span class="fw-bold me-2">₹${item.qty * item.price}</span>
            <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${item.id})">x</button>
          </div>
        </div>
      `;
      cartItems.appendChild(div);
    });
  }

  total.textContent = '₹' + totalPrice;
}

// Guard DOM-specific code so the file can be loaded in Node without crashing.
if (typeof document !== 'undefined') {
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      const checkoutForm = document.getElementById('checkoutForm');
      if (checkoutForm) checkoutForm.classList.toggle('d-none');
    });
  }

  const placeOrderBtn = document.getElementById('placeOrderBtn');
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', () => {
      const nameEl = document.getElementById('custName');
      const phoneEl = document.getElementById('custPhone');
      const addressEl = document.getElementById('custAddress');
      const orderMsg = document.getElementById('orderMsg');

      const name = nameEl ? nameEl.value.trim() : '';
      const phone = phoneEl ? phoneEl.value.trim() : '';
      const address = addressEl ? addressEl.value.trim() : '';

      if (!name || !phone || !address || cart.length === 0) {
        alert("Please fill all details and add items to cart!");
        return;
      }

      // Simulate API call
      const orderData = {
        name, phone, address, cart, total: cart.reduce((t, i) => t + i.price * i.qty, 0)
      };

      console.log("Order placed:", orderData);
      if (orderMsg) orderMsg.textContent = "✅ Order placed successfully!";
      cart = [];
      renderCart();
      if (nameEl) nameEl.value = '';
      if (phoneEl) phoneEl.value = '';
      if (addressEl) addressEl.value = '';
    });
  }

  // Load persisted cart and render after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      loadCart();
      renderMenu();
      renderCart();
    });
  } else {
    loadCart();
    renderMenu();
    renderCart();
  }
} else {
  // Running in Node (no DOM) — export functions for tests or server-side use.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { menuData, addToCart, removeFromCart, renderMenu, renderCart };
  }
}
