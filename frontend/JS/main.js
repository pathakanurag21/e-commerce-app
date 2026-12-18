const API_BASE_URL = 'http://localhost:5000/api';

// Fallback Simulated Products (for when toggle is ON)
const SIMULATED_PRODUCTS = [
    {
        _id: 'sim_1',
        name: 'Wireless Noise-Canceling Headphones',
        description: 'High-quality over-ear headphones with active noise cancellation and 40h battery life.',
        price: 199.99,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
        stock: 15
    },
    {
        _id: 'sim_2',
        name: 'Ergonomic Mechanical Keyboard',
        description: 'Tactile mechanical switches with customizable RGB backlighting and wrist rest.',
        price: 89.99,
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500',
        stock: 8
    },
    {
        _id: 'sim_3',
        name: 'Ultra-Wide Curved Gaming Monitor',
        description: '34-inch 144Hz 1ms curved gaming monitor with HDR support.',
        price: 499.99,
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500',
        stock: 5
    }
];

// App State
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let discount = 0;

// DOM Elements
const productGrid = document.getElementById('productGrid');
const backendToggle = document.getElementById('backendToggle');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const cartBtn = document.getElementById('cartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartBody = document.getElementById('cartBody');
const cartCount = document.getElementById('cartCount');
const cartTotalPrice = document.getElementById('cartTotalPrice');
const applyCouponBtn = document.getElementById('applyCouponBtn');
const checkoutBtn = document.getElementById('checkoutBtn');
const orderModal = document.getElementById('orderModal');
const closeModalBtn = document.getElementById('closeModalBtn');

// Initialize Page
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCartUI();
});

// Load Products (Real Express API vs Simulated)
async function loadProducts() {
    productGrid.innerHTML = '<p>Loading products...</p>';

    if (backendToggle && backendToggle.checked) {
        // Use Simulated Data
        renderProducts(SIMULATED_PRODUCTS);
    } else {
        // Fetch from Express Backend API
        try {
            const res = await fetch(`${API_BASE_URL}/products`);
            if (!res.ok) throw new Error('API request failed');
            const products = await res.json();
            
            if (products.length === 0) {
                productGrid.innerHTML = '<p>No products found in database.</p>';
            } else {
                renderProducts(products);
            }
        } catch (error) {
            productGrid.innerHTML = `
                <div style="color: #ef4444; padding: 1rem;">
                    ⚠️ Failed to load products from backend server (<code>${API_BASE_URL}/products</code>).<br>
                    Make sure your Express backend server is running (<code>node server.js</code>) or switch the toggle above to <b>Simulated Data</b>.
                </div>
            `;
        }
    }
}

// Toggle Event Handler
if (backendToggle) {
    backendToggle.addEventListener('change', loadProducts);
}

// Render Products Grid
function renderProducts(products) {
    productGrid.innerHTML = products.map(product => `
        <div class="product-card" style="border: 1px solid var(--border); padding: 1rem; border-radius: 8px; background: var(--card-bg); display: flex; flex-direction: column; justify-content: space-between;">
            <div>
                <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 180px; object-fit: cover; border-radius: 6px; margin-bottom: 0.8rem;">
                <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem;">${product.name}</h3>
                <p style="font-size: 0.9rem; opacity: 0.8; margin-bottom: 0.8rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${product.description}</p>
            </div>
            <div>
                <p style="font-size: 1.3rem; font-weight: bold; color: var(--primary); margin-bottom: 0.8rem;">$${product.price.toFixed(2)}</p>
                <div style="display: flex; gap: 0.5rem;">
                    <a href="product-details.html?id=${product._id}" class="btn btn-secondary" style="text-decoration: none; font-size: 0.85rem; padding: 0.5rem 0.8rem; display: inline-block; text-align: center;">Details</a>
                    <button onclick="addToCart('${product._id}', '${escapeQuotes(product.name)}', ${product.price})" class="btn btn-primary" style="font-size: 0.85rem; padding: 0.5rem 0.8rem; flex: 1;">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');
}

function escapeQuotes(str) {
    return str.replace(/'/g, "\\'");
}

// Add Item to Cart
function addToCart(id, name, price) {
    const existingIndex = cart.findIndex(item => item.id === id);

    if (existingIndex > -1) {
        cart[existingIndex].qty += 1;
    } else {
        cart.push({ id, name, price, qty: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
    openCart();
}

// Cart UI Operations
function openCart() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
}

function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
}

if (cartBtn) cartBtn.addEventListener('click', openCart);
if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

// Dark Mode Toggle
if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        themeToggleBtn.textContent = document.body.classList.contains('dark-mode') ? '☀️ Light Mode' : '🌙 Dark Mode';
    });
}

// Coupon Calculation
if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', () => {
        const code = document.getElementById('couponCode').value.trim();
        if (code === 'SAVE10') {
            discount = 0.10;
            alert('🎉 10% Discount Applied!');
        } else {
            discount = 0;
            alert('Invalid Coupon Code');
        }
        updateCartUI();
    });
}

// Update Cart Display
function updateCartUI() {
    if (!cartBody) return;

    if (cart.length === 0) {
        cartBody.innerHTML = '<p class="empty-msg">Your cart is currently empty.</p>';
        cartCount.textContent = 0;
        cartTotalPrice.textContent = '$0.00';
        return;
    }

    let subtotal = 0;
    let totalItems = 0;

    cartBody.innerHTML = cart.map((item, index) => {
        subtotal += item.price * item.qty;
        totalItems += item.qty;
        return `
            <div class="cart-item" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <div>
                    <strong>${item.name}</strong><br>
                    <small>Qty: ${item.qty} × $${item.price.toFixed(2)}</small>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span>$${(item.price * item.qty).toFixed(2)}</span>
                    <button onclick="removeFromCart(${index})" style="background: none; border: none; color: #ef4444; cursor: pointer; font-weight: bold;">✕</button>
                </div>
            </div>
        `;
    }).join('');

    const finalTotal = subtotal * (1 - discount);
    cartCount.textContent = totalItems;
    cartTotalPrice.textContent = `$${finalTotal.toFixed(2)}`;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

// Checkout Execution
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return alert('Your cart is empty!');
        window.location.href = 'checkout.html';
    });
}

if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        orderModal.style.display = 'none';
    });
}