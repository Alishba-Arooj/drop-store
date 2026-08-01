// --- STEP 7: Cart LocalStorage Logic ---
function getCart() {
  try { return JSON.parse(localStorage.getItem('cart')) || []; }
  catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product || product.stock <= 0) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === id);
  
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, qty: 1 });
  }

  product.stock--; // decrease live stock
  saveCart(cart);
  renderCart();
  applyFilters(); // re-render grid so stock updates immediately
}

function renderCart() {
  const cart = getCart();
  let total = 0;
  let totalCount = 0;
  const list = document.getElementById('cartItems');
  if (!list) return;

  list.innerHTML = '';

  cart.forEach(item => {
    const product = PRODUCTS.find(p => p.id === item.id);
    if (!product) return;

    total += product.price * item.qty;
    totalCount += item.qty;

    list.innerHTML += `
      <li class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom border-secondary">
        <div>
          <h6 class="mb-0 fs-6">${product.name}</h6>
          <small class="text-secondary">Rs ${(product.price * item.qty).toLocaleString()}</small>
        </div>
        <span class="badge bg-primary rounded-pill">x${item.qty}</span>
      </li>
    `;
  });

  const cartTotalEl = document.getElementById('cartTotal');
  if (cartTotalEl) cartTotalEl.textContent = 'Rs ' + total.toLocaleString();

  const cartCountEl = document.getElementById('cart-count');
  if (cartCountEl) cartCountEl.textContent = totalCount;
}

// --- STEP 3: Dynamic Grid Rendering ---
function renderProducts(list) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  grid.innerHTML = '';

  list.forEach(p => {
    const soldOut = p.stock === 0;

    const card = document.createElement('div');
    card.className = 'col-6 col-md-4 col-lg-3 mb-4';
    card.innerHTML = `
      <div class="card h-100 bg-black text-white border-secondary">
        <img src="${p.image}" class="card-img-top" alt="${p.name}" style="height: 180px; object-fit: cover; cursor: pointer;">
        <div class="card-body d-flex flex-column">
          <h6 class="card-title fw-bold">${p.name}</h6>
          <p class="text-secondary small mb-1">Rs ${p.price.toLocaleString()}</p>
          <p class="small ${p.stock < 3 && !soldOut ? 'text-danger fw-bold' : 'text-secondary'} mb-3">
            ${soldOut ? 'Sold Out' : `Only ${p.stock} left`}
          </p>
          <button class="btn btn-dark btn-sm w-100 mt-auto" 
                  data-id="${p.id}" 
                  onclick="addToCart(${p.id})" 
                  ${soldOut ? 'disabled' : ''}>
            ${soldOut ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// --- STEP 4: Countdown Timer ---
function startCountdown(targetDate) {
  const el = document.getElementById('countdown');
  if (!el) return;

  const timer = setInterval(() => {
    const diff = new Date(targetDate) - new Date();
    if (diff <= 0) {
      el.textContent = "DROP LIVE";
      clearInterval(timer);
      return;
    }
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    el.textContent = `${h}:${m}:${s}`;
  }, 1000);
}

// --- STEP 5: Search & Filter ---
function applyFilters() {
  const searchEl = document.getElementById('search');
  const catEl = document.getElementById('categoryFilter');
  const priceEl = document.getElementById('priceFilter');
  const priceValueEl = document.getElementById('priceValue');

  const query = searchEl ? searchEl.value.toLowerCase() : '';
  const category = catEl ? catEl.value : 'all';
  const maxPrice = priceEl ? Number(priceEl.value) : Infinity;

  if (priceValueEl && priceEl) {
    priceValueEl.textContent = `Rs ${Number(priceEl.value).toLocaleString()}`;
  }

  const filtered = PRODUCTS.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(query);
    const matchesCategory = category === 'all' || p.category === category;
    const matchesPrice = p.price <= maxPrice;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  renderProducts(filtered);
}

['search', 'categoryFilter', 'priceFilter'].forEach(id => {
  const element = document.getElementById(id);
  if (element) {
    element.addEventListener('input', applyFilters);
    element.addEventListener('change', applyFilters);
  }
});

// --- STEP 6: Modal Detail Click Event ---
const gridEl = document.getElementById('productGrid');
if (gridEl) {
  gridEl.addEventListener('click', (e) => {
    const img = e.target.closest('.card-img-top');
    if (!img) return;

    const btn = img.closest('.col-6').querySelector('button');
    const id = Number(btn.dataset.id);
    const product = PRODUCTS.find(p => p.id === id);

    if (product) {
      document.getElementById('modalTitle').textContent = product.name;
      document.getElementById('modalDesc').textContent = product.description;
      document.getElementById('modalPrice').textContent = 'Rs ' + product.price.toLocaleString();
      
      const modalElement = document.getElementById('productModal');
      const bsModal = new bootstrap.Modal(modalElement);
      bsModal.show();
    }
  });
}

// --- STEP 8: Checkout Validation ---
const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
  checkoutForm.addEventListener('submit', function (e) {
    e.preventDefault();
    e.stopPropagation();

    if (!checkoutForm.checkValidity()) {
      checkoutForm.classList.add('was-validated');
      return;
    }

    localStorage.removeItem('cart');
    alert('🎉 Order placed successfully!');
    
    checkoutForm.classList.remove('was-validated');
    checkoutForm.reset();
    
    const checkoutModalEl = document.getElementById('checkoutModal');
    const modalInstance = bootstrap.Modal.getInstance(checkoutModalEl);
    if (modalInstance) modalInstance.hide();

    renderCart();
  });
}

// Initial Loading
renderProducts(PRODUCTS);
renderCart();
startCountdown(new Date(Date.now() + 48 * 60 * 60 * 1000));